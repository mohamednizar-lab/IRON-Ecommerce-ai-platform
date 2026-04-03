using FinalProj.Data;
using FinalProj.Models;
using Microsoft.EntityFrameworkCore;
using SmartE_Commerce_Data.Contracts;

namespace SmartE_Commerce_Data.Repositories
{
    internal class OrderRepository : IOrderRepository
    {
        private readonly ECContext _context;

        public OrderRepository(ECContext context)
        {
            _context = context;
        }

        public async Task<OrderStatus> GetOrCreateStatusAsync(string statusName)
        {
            var normalizedStatus = statusName.Trim();
            var status = await _context.OrderStatuses.FirstOrDefaultAsync(s => s.OrderStatusName == normalizedStatus);
            if (status == null)
            {
                status = new OrderStatus { OrderStatusName = normalizedStatus };
                _context.OrderStatuses.Add(status);
                await _context.SaveChangesAsync();
            }

            return status;
        }

        public async Task<Order> CreateOrderAsync(int userId, int cartId, int statusId, decimal total, string paymentMethod, string? notes)
        {
            var order = new Order
            {
                UserId = userId,
                CartId = cartId,
                OrderDate = DateOnly.FromDateTime(DateTime.UtcNow),
                OrderAmount = total,
                OrderStatusId = statusId,
                Notes = string.IsNullOrWhiteSpace(notes) ? null : notes.Trim()
            };

            _context.Orders.Add(order);
            await _context.SaveChangesAsync();

            _context.Payments.Add(new Payment
            {
                OrderId = order.OrderId,
                UserId = userId,
                PaymentDate = DateOnly.FromDateTime(DateTime.UtcNow),
                PaymentMethod = paymentMethod
            });
            await _context.SaveChangesAsync();

            return order;
        }

        public async Task AddOrderItemsAsync(int orderId, IEnumerable<CartItem> cartItems)
        {
            foreach (var cartItem in cartItems)
            {
                _context.OrderItems.Add(new OrderItem
                {
                    OrderId = orderId,
                    ProductId = cartItem.ProductId!.Value,
                    Quantity = cartItem.Quantity,
                    Price = cartItem.Price
                });
            }

            await _context.SaveChangesAsync();
        }

        public async Task AddShippingAddressAsync(OrderShippingAddress shippingAddress)
        {
            _context.Set<OrderShippingAddress>().Add(shippingAddress);

            await _context.SaveChangesAsync();
        }

        public async Task<IEnumerable<Order>> GetOrdersByUserAsync(int userId)
        {
            return await _context.Orders
                .Where(order => order.UserId == userId)
                .Include(order => order.OrderStatus)
                .Include(order => order.Payments)
                .Include(order => order.OrderItems)
                .OrderByDescending(order => order.OrderDate)
                .ThenByDescending(order => order.OrderId)
                .ToListAsync();
        }

        public async Task<IEnumerable<Order>> GetAllOrdersAsync()
        {
            return await _context.Orders
                .Include(order => order.OrderStatus)
                .Include(order => order.Payments)
                .Include(order => order.OrderItems)
                .OrderByDescending(order => order.OrderDate)
                .ThenByDescending(order => order.OrderId)
                .ToListAsync();
        }

        public async Task<Order?> GetOrderDetailsAsync(int orderId)
        {
            return await _context.Orders
                .Include(order => order.OrderStatus)
                .Include(order => order.OrderItems)
                    .ThenInclude(item => item.Product)
                        .ThenInclude(product => product!.Images)
                .Include(order => order.Payments)
                .Include(order => order.ShippingAddress)
                .FirstOrDefaultAsync(order => order.OrderId == orderId);
        }

        public async Task<bool> UpdateOrderStatusAsync(int orderId, string newStatus)
        {
            var order = await _context.Orders.FirstOrDefaultAsync(existingOrder => existingOrder.OrderId == orderId);
            if (order == null)
            {
                return false;
            }

            var status = await GetOrCreateStatusAsync(newStatus);
            order.OrderStatusId = status.OrderStatusId;

            if (string.Equals(status.OrderStatusName, "Shipped", StringComparison.OrdinalIgnoreCase) ||
                string.Equals(status.OrderStatusName, "Delivered", StringComparison.OrdinalIgnoreCase))
            {
                order.ShippingDate ??= DateOnly.FromDateTime(DateTime.UtcNow);
            }

            await _context.SaveChangesAsync();
            return true;
        }
    }
}
