using FinalProj.Data;
using Microsoft.EntityFrameworkCore;
using SmartE_Commerce.Models.Ai;

namespace SmartE_Commerce.Services.Ai
{
    public sealed class AiRecommendationUserContextService
    {
        private static readonly HashSet<string> ExcludedOrderStatuses = new(StringComparer.OrdinalIgnoreCase)
        {
            "cancelled",
            "rejected",
            "refunded"
        };

        private readonly ECContext _dbContext;

        public AiRecommendationUserContextService(ECContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task<AiRecommendationUserContextDto> GetUserContextAsync(int userId, CancellationToken cancellationToken)
        {
            var purchasedSignals = await _dbContext.OrderItems
                .AsNoTracking()
                .Where(item => item.Order.UserId == userId)
                .Select(item => new BehaviorSignalRow
                {
                    ProductId = item.ProductId,
                    Name = item.Product.ProductName,
                    Brand = item.Product.Brand,
                    Description = item.Product.Description,
                    Price = item.Price ?? item.Product.Price,
                    CategoryId = item.Product.CategoryId,
                    Quantity = item.Quantity ?? 1,
                    Status = item.Order.OrderStatus != null ? item.Order.OrderStatus.OrderStatusName : null
                })
                .ToListAsync(cancellationToken);

            var cartSignals = await _dbContext.CartItems
                .AsNoTracking()
                .Where(item => item.Cart != null && item.Cart.UserId == userId && item.ProductId != null && item.Product != null)
                .Select(item => new BehaviorSignalRow
                {
                    ProductId = item.ProductId ?? 0,
                    Name = item.Product != null ? item.Product.ProductName : string.Empty,
                    Brand = item.Product != null ? item.Product.Brand : null,
                    Description = item.Product != null ? item.Product.Description : null,
                    Price = item.Price ?? (item.Product != null ? item.Product.Price : null),
                    CategoryId = item.Product != null ? item.Product.CategoryId : null,
                    Quantity = item.Quantity ?? 1
                })
                .ToListAsync(cancellationToken);

            return new AiRecommendationUserContextDto
            {
                UserId = userId,
                PurchasedProducts = AggregateSignals(purchasedSignals
                    .Where(signal => !ExcludedOrderStatuses.Contains(NormalizeStatus(signal.Status))))
                    .ToArray(),
                CartProducts = AggregateSignals(cartSignals).ToArray()
            };
        }

        private static IEnumerable<AiRecommendationBehaviorProductDto> AggregateSignals(IEnumerable<BehaviorSignalRow> signals)
        {
            return signals
                .Where(signal => signal.ProductId > 0 && !string.IsNullOrWhiteSpace(signal.Name))
                .GroupBy(signal => new
                {
                    signal.ProductId,
                    signal.Name,
                    signal.Brand,
                    signal.Description,
                    signal.Price,
                    signal.CategoryId
                })
                .Select(group => new AiRecommendationBehaviorProductDto
                {
                    ProductId = group.Key.ProductId,
                    Name = group.Key.Name,
                    Brand = group.Key.Brand,
                    Description = group.Key.Description,
                    Price = group.Key.Price,
                    CategoryId = group.Key.CategoryId,
                    Quantity = group.Sum(item => Math.Max(item.Quantity, 1))
                })
                .OrderBy(signal => signal.ProductId);
        }

        private static string NormalizeStatus(string? value)
        {
            return string.IsNullOrWhiteSpace(value)
                ? string.Empty
                : value.Trim().ToLowerInvariant().Replace(" ", "_").Replace("-", "_");
        }

        private sealed class BehaviorSignalRow
        {
            public int ProductId { get; init; }
            public string Name { get; init; } = string.Empty;
            public string? Brand { get; init; }
            public string? Description { get; init; }
            public decimal? Price { get; init; }
            public int? CategoryId { get; init; }
            public int Quantity { get; init; }
            public string? Status { get; init; }
        }
    }
}
