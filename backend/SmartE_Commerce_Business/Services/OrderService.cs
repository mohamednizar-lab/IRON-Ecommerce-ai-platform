using System.Data;
using FinalProj.Data;
using FinalProj.Models;
using Microsoft.EntityFrameworkCore;
using SmartE_Commerce_Business.Contracts;
using SmartE_Commerce_Business.DTOS.Order;
using SmartE_Commerce_Data.Contracts;

namespace SmartE_Commerce_Business.Services
{
    public class OrderService : IOrderService
    {
        private static readonly HashSet<string> CustomerCancellableStatuses = new(StringComparer.OrdinalIgnoreCase)
        {
            "pending",
            "payment_pending",
            "payment_confirmed",
            "confirmed",
            "processing"
        };

        private static readonly HashSet<string> AllowedCancellationReasons = new(StringComparer.OrdinalIgnoreCase)
        {
            "changed_my_mind",
            "price_too_high",
            "ordered_by_mistake",
            "want_to_modify_order",
            "delivery_taking_too_long",
            "found_better_alternative",
            "other",
            "cancelled_by_admin"
        };

        private readonly ECContext _dbContext;
        private readonly ICartRepository _cartRepo;
        private readonly IOrderRepository _orderRepo;

        public OrderService(ECContext dbContext, ICartRepository cartRepo, IOrderRepository orderRepo)
        {
            _dbContext = dbContext;
            _cartRepo = cartRepo;
            _orderRepo = orderRepo;
        }

        public async Task<OrderDetailsDto?> CheckoutAsync(int userId, CheckoutDto dto)
        {
            await using var transaction = await _dbContext.Database.BeginTransactionAsync(IsolationLevel.Serializable);

            try
            {
                var cartWithItems = await _cartRepo.GetCartByUserIdAsync(userId);
                if (cartWithItems == null || !cartWithItems.CartItems.Any())
                {
                    return null;
                }

                ValidateCheckoutItems(cartWithItems.CartItems);

                var total = cartWithItems.CartItems.Sum(item => (item.Price ?? 0) * (item.Quantity ?? 1));
                var initialStatus = IsCardPaymentMethod(dto.PaymentMethod) ? "payment_pending" : "Pending";
                var status = await _orderRepo.GetOrCreateStatusAsync(initialStatus);

                var order = await _orderRepo.CreateOrderAsync(
                    userId,
                    cartWithItems.CartId,
                    status.OrderStatusId,
                    total,
                    dto.PaymentMethod,
                    dto.Notes);

                await _orderRepo.AddOrderItemsAsync(order.OrderId, cartWithItems.CartItems);
                await _orderRepo.AddShippingAddressAsync(new OrderShippingAddress
                {
                    OrderId = order.OrderId,
                    FullName = dto.ShippingAddress.FullName.Trim(),
                    Email = dto.ShippingAddress.Email.Trim(),
                    Phone = dto.ShippingAddress.Phone.Trim(),
                    Street = dto.ShippingAddress.Street.Trim(),
                    City = dto.ShippingAddress.City.Trim(),
                    State = dto.ShippingAddress.State.Trim(),
                    ZipCode = dto.ShippingAddress.ZipCode.Trim(),
                    Country = dto.ShippingAddress.Country.Trim()
                });

                AdjustProductStock(cartWithItems.CartItems, restoreStock: false);
                await _dbContext.SaveChangesAsync();
                await _cartRepo.ClearCartAsync(cartWithItems.CartId);
                await transaction.CommitAsync();

                var orderDetails = await _orderRepo.GetOrderDetailsAsync(order.OrderId);
                return orderDetails == null ? null : MapToDetails(orderDetails);
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        public async Task<OrderDetailsDto?> CancelOrderAsync(int orderId, int userId, CancelOrderDto dto)
        {
            await using var transaction = await _dbContext.Database.BeginTransactionAsync(IsolationLevel.Serializable);

            try
            {
                var order = await _dbContext.Orders
                    .Include(existingOrder => existingOrder.OrderStatus)
                    .Include(existingOrder => existingOrder.OrderItems)
                        .ThenInclude(item => item.Product)
                    .FirstOrDefaultAsync(existingOrder => existingOrder.OrderId == orderId && existingOrder.UserId == userId);

                if (order == null)
                {
                    return null;
                }

                var statusKey = NormalizeStatusKey(order.OrderStatus?.OrderStatusName);
                if (statusKey == "cancelled")
                {
                    throw new InvalidOperationException("This order has already been cancelled.");
                }

                if (!CustomerCancellableStatuses.Contains(statusKey))
                {
                    throw new InvalidOperationException("This order can no longer be cancelled.");
                }

                await ApplyCancellationAsync(order, NormalizeCancellationReason(dto.Reason), dto.Note, "Customer");
                await _dbContext.SaveChangesAsync();
                await transaction.CommitAsync();

                var updatedOrder = await _orderRepo.GetOrderDetailsAsync(order.OrderId);
                return updatedOrder == null ? null : MapToDetails(updatedOrder);
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        public async Task<IEnumerable<OrderSummaryDto>> GetMyOrdersAsync(int userId)
        {
            var orders = await _orderRepo.GetOrdersByUserAsync(userId);
            return orders.Select(MapToSummary);
        }

        public async Task<OrderDetailsDto?> GetOrderByIdAsync(int orderId, int userId, bool isAdmin)
        {
            var order = await _orderRepo.GetOrderDetailsAsync(orderId);
            if (order == null || (!isAdmin && order.UserId != userId))
            {
                return null;
            }

            return MapToDetails(order);
        }

        public async Task<IEnumerable<OrderSummaryDto>> GetAllOrdersAsync()
        {
            var orders = await _orderRepo.GetAllOrdersAsync();
            return orders.Select(MapToSummary);
        }

        public async Task<bool> UpdateOrderStatusAsync(UpdateOrderStatusDto dto)
        {
            var normalizedStatus = NormalizeStatusKey(dto.Status);
            if (normalizedStatus != "cancelled")
            {
                return await _orderRepo.UpdateOrderStatusAsync(dto.OrderId, dto.Status);
            }

            await using var transaction = await _dbContext.Database.BeginTransactionAsync(IsolationLevel.Serializable);

            try
            {
                var order = await _dbContext.Orders
                    .Include(existingOrder => existingOrder.OrderStatus)
                    .Include(existingOrder => existingOrder.OrderItems)
                        .ThenInclude(item => item.Product)
                    .FirstOrDefaultAsync(existingOrder => existingOrder.OrderId == dto.OrderId);

                if (order == null)
                {
                    return false;
                }

                await ApplyCancellationAsync(order, "cancelled_by_admin", null, "Admin");
                await _dbContext.SaveChangesAsync();
                await transaction.CommitAsync();
                return true;
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        private static OrderSummaryDto MapToSummary(Order order)
        {
            var paymentMethod = GetPaymentMethod(order);

            return new OrderSummaryDto
            {
                OrderId = order.OrderId,
                UserId = order.UserId ?? 0,
                OrderDate = order.OrderDate?.ToDateTime(TimeOnly.MinValue) ?? DateTime.MinValue,
                Status = order.OrderStatus?.OrderStatusName ?? "Unknown",
                TotalAmount = order.OrderAmount ?? 0,
                RecognizedRevenue = CalculateRecognizedRevenue(order, paymentMethod),
                PaymentMethod = paymentMethod,
                ItemCount = order.OrderItems.Count,
                CancellationReason = order.CancellationReason,
                CancellationNote = order.CancellationNote,
                CancelledBy = order.CancelledBy,
                CancelledAt = order.CancelledAt
            };
        }

        private static OrderDetailsDto MapToDetails(Order order)
        {
            var paymentMethod = GetPaymentMethod(order);

            return new OrderDetailsDto
            {
                OrderId = order.OrderId,
                OrderDate = order.OrderDate?.ToDateTime(TimeOnly.MinValue) ?? DateTime.MinValue,
                Status = order.OrderStatus?.OrderStatusName ?? "Unknown",
                TotalAmount = order.OrderAmount ?? 0,
                PaymentMethod = paymentMethod,
                Notes = order.Notes,
                ShippingDate = order.ShippingDate?.ToDateTime(TimeOnly.MinValue),
                CancellationReason = order.CancellationReason,
                CancellationNote = order.CancellationNote,
                CancelledBy = order.CancelledBy,
                CancelledAt = order.CancelledAt,
                ShippingAddress = order.ShippingAddress == null
                    ? null
                    : new OrderShippingAddressDto
                    {
                        FullName = order.ShippingAddress.FullName,
                        Email = order.ShippingAddress.Email,
                        Phone = order.ShippingAddress.Phone,
                        Street = order.ShippingAddress.Street,
                        City = order.ShippingAddress.City,
                        State = order.ShippingAddress.State,
                        ZipCode = order.ShippingAddress.ZipCode,
                        Country = order.ShippingAddress.Country
                    },
                Items = order.OrderItems.Select(item => new OrderItemDto
                {
                    ProductId = item.ProductId,
                    ProductName = item.Product?.ProductName ?? "Unknown",
                    ImageUrl = item.Product?.Images?.OrderBy(image => image.ImageId).Select(image => image.ImageURL).FirstOrDefault(),
                    Quantity = item.Quantity ?? 1,
                    UnitPrice = item.Price ?? 0
                }).ToList()
            };
        }

        private void ValidateCheckoutItems(IEnumerable<CartItem> cartItems)
        {
            foreach (var cartItem in cartItems)
            {
                if (cartItem.ProductId == null || cartItem.Product == null)
                {
                    throw new InvalidOperationException("One or more items in your cart are no longer available.");
                }

                var quantity = cartItem.Quantity ?? 0;
                if (quantity <= 0)
                {
                    throw new InvalidOperationException("Cart quantities must be at least 1 before checkout.");
                }

                var availableStock = cartItem.Product.Stock ?? 0;
                if (availableStock < quantity)
                {
                    throw new InvalidOperationException(
                        $"Insufficient stock for {cartItem.Product.ProductName}. Only {availableStock} left in stock.");
                }
            }
        }

        private void AdjustProductStock(IEnumerable<CartItem> cartItems, bool restoreStock)
        {
            foreach (var cartItem in cartItems)
            {
                if (cartItem.Product == null)
                {
                    throw new InvalidOperationException("Unable to update inventory because a product record is missing.");
                }

                var quantity = cartItem.Quantity ?? 0;
                var currentStock = cartItem.Product.Stock ?? 0;
                var nextStock = restoreStock ? currentStock + quantity : currentStock - quantity;

                if (!restoreStock && nextStock < 0)
                {
                    throw new InvalidOperationException(
                        $"Insufficient stock for {cartItem.Product.ProductName}. Please review your cart and try again.");
                }

                cartItem.Product.Stock = nextStock;
            }
        }

        private async Task ApplyCancellationAsync(Order order, string reason, string? note, string cancelledBy)
        {
            var cancelledStatus = await _orderRepo.GetOrCreateStatusAsync("Cancelled");
            order.OrderStatusId = cancelledStatus.OrderStatusId;

            if (order.CancelledAt == null)
            {
                AdjustProductStock(
                    order.OrderItems.Select(item => new CartItem
                    {
                        Product = item.Product,
                        ProductId = item.ProductId,
                        Quantity = item.Quantity
                    }),
                    restoreStock: true);
                order.CancelledAt = DateTime.UtcNow;
                order.CancelledBy = cancelledBy;
                order.CancellationReason = reason;
                order.CancellationNote = string.IsNullOrWhiteSpace(note) ? null : note.Trim();
                return;
            }

            order.CancelledBy ??= cancelledBy;
            order.CancellationReason ??= reason;
            order.CancellationNote ??= string.IsNullOrWhiteSpace(note) ? null : note.Trim();
        }

        private static string NormalizeCancellationReason(string reason)
        {
            var normalized = NormalizeStatusKey(reason);
            if (!AllowedCancellationReasons.Contains(normalized))
            {
                throw new InvalidOperationException("Please choose a valid cancellation reason.");
            }

            return normalized;
        }

        private static string GetPaymentMethod(Order order)
        {
            return order.Payments
                .OrderByDescending(payment => payment.PaymentDate)
                .Select(payment => payment.PaymentMethod)
                .FirstOrDefault(method => !string.IsNullOrWhiteSpace(method))
                ?? "Unknown";
        }

        private static decimal CalculateRecognizedRevenue(Order order, string paymentMethod)
        {
            var statusKey = NormalizeStatusKey(order.OrderStatus?.OrderStatusName);
            if (IsAlwaysExcludedFromRevenue(statusKey))
            {
                return 0;
            }

            var orderAmount = order.OrderAmount ?? 0;
            if (orderAmount <= 0)
            {
                return 0;
            }

            return GetPaymentMethodKind(paymentMethod) switch
            {
                PaymentMethodKind.CashOnDelivery => statusKey == "delivered" ? orderAmount : 0,
                PaymentMethodKind.Card => IsCardRevenueRecognized(statusKey) ? orderAmount : 0,
                _ => 0
            };
        }

        private static bool IsCardPaymentMethod(string? paymentMethod)
        {
            return GetPaymentMethodKind(paymentMethod) == PaymentMethodKind.Card;
        }

        private static bool IsCardRevenueRecognized(string statusKey)
        {
            return statusKey is "payment_confirmed" or "processing" or "shipped" or "delivered";
        }

        private static bool IsAlwaysExcludedFromRevenue(string statusKey)
        {
            return statusKey is "cancelled" or "rejected" or "refunded";
        }

        private static string NormalizeStatusKey(string? status)
        {
            if (string.IsNullOrWhiteSpace(status))
            {
                return string.Empty;
            }

            return status.Trim().ToLowerInvariant().Replace(" ", "_").Replace("-", "_");
        }

        private static PaymentMethodKind GetPaymentMethodKind(string? paymentMethod)
        {
            var normalized = paymentMethod?.Trim().ToLowerInvariant() ?? string.Empty;
            if (normalized.Contains("cash") || normalized.Contains("cod"))
            {
                return PaymentMethodKind.CashOnDelivery;
            }

            if (normalized.Contains("visa") ||
                normalized.Contains("card") ||
                normalized.Contains("prepaid") ||
                normalized.Contains("mastercard"))
            {
                return PaymentMethodKind.Card;
            }

            return PaymentMethodKind.Unknown;
        }

        private enum PaymentMethodKind
        {
            Unknown,
            CashOnDelivery,
            Card
        }
    }
}
