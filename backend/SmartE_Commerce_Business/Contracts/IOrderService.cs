using SmartE_Commerce_Business.DTOS.Order;

namespace SmartE_Commerce_Business.Contracts
{
    public interface IOrderService
    {
        Task<OrderDetailsDto?> CheckoutAsync(int userId, CheckoutDto dto);
        Task<OrderDetailsDto?> CancelOrderAsync(int orderId, int userId, CancelOrderDto dto);
        Task<IEnumerable<OrderSummaryDto>> GetMyOrdersAsync(int userId);
        Task<OrderDetailsDto?> GetOrderByIdAsync(int orderId, int userId, bool isAdmin);
        Task<IEnumerable<OrderSummaryDto>> GetAllOrdersAsync();
        Task<bool> UpdateOrderStatusAsync(UpdateOrderStatusDto dto);
    }
}
