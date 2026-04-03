using FinalProj.Models;

namespace SmartE_Commerce_Data.Contracts
{
    public interface IOrderRepository
    {
        Task<OrderStatus> GetOrCreateStatusAsync(string statusName);
        Task<Order> CreateOrderAsync(int userId, int cartId, int statusId, decimal total, string paymentMethod, string? notes);
        Task AddOrderItemsAsync(int orderId, IEnumerable<CartItem> cartItems);
        Task AddShippingAddressAsync(OrderShippingAddress shippingAddress);
        Task<IEnumerable<Order>> GetOrdersByUserAsync(int userId);
        Task<IEnumerable<Order>> GetAllOrdersAsync();
        Task<Order?> GetOrderDetailsAsync(int orderId);
        Task<bool> UpdateOrderStatusAsync(int orderId, string newStatus);
    }
}
