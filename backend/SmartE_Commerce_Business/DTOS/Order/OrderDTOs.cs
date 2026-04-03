using System.ComponentModel.DataAnnotations;

namespace SmartE_Commerce_Business.DTOS.Order
{
    public class CheckoutDto
    {
        [Required]
        public string PaymentMethod { get; set; } = "Cash";

        [StringLength(500)]
        public string? Notes { get; set; }

        [Required]
        public CheckoutShippingAddressDto ShippingAddress { get; set; } = new();
    }

    public class CheckoutShippingAddressDto
    {
        [Required]
        [StringLength(100)]
        public string FullName { get; set; } = null!;

        [Required]
        [EmailAddress]
        [StringLength(100)]
        public string Email { get; set; } = null!;

        [Required]
        [StringLength(20, MinimumLength = 7)]
        public string Phone { get; set; } = null!;

        [Required]
        [StringLength(150)]
        public string Street { get; set; } = null!;

        [Required]
        [StringLength(80)]
        public string City { get; set; } = null!;

        [Required]
        [StringLength(80)]
        public string State { get; set; } = null!;

        [Required]
        [StringLength(20)]
        public string ZipCode { get; set; } = null!;

        [Required]
        [StringLength(80)]
        public string Country { get; set; } = null!;
    }

    public class UpdateOrderStatusDto
    {
        public int OrderId { get; set; }

        [Required]
        public string Status { get; set; } = null!;
    }

    public class CancelOrderDto
    {
        [Required]
        [StringLength(100)]
        public string Reason { get; set; } = null!;

        [StringLength(500)]
        public string? Note { get; set; }
    }

    public class OrderItemDto
    {
        public int ProductId { get; set; }
        public string ProductName { get; set; } = null!;
        public string? ImageUrl { get; set; }
        public int Quantity { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal Subtotal => UnitPrice * Quantity;
    }

    public class OrderSummaryDto
    {
        public int OrderId { get; set; }
        public int UserId { get; set; }
        public DateTime OrderDate { get; set; }
        public string Status { get; set; } = null!;
        public decimal TotalAmount { get; set; }
        public decimal RecognizedRevenue { get; set; }
        public string PaymentMethod { get; set; } = null!;
        public int ItemCount { get; set; }
        public string? CancellationReason { get; set; }
        public string? CancellationNote { get; set; }
        public string? CancelledBy { get; set; }
        public DateTime? CancelledAt { get; set; }
    }

    public class OrderDetailsDto
    {
        public int OrderId { get; set; }
        public DateTime OrderDate { get; set; }
        public string Status { get; set; } = null!;
        public decimal TotalAmount { get; set; }
        public string PaymentMethod { get; set; } = null!;
        public string? Notes { get; set; }
        public DateTime? ShippingDate { get; set; }
        public string? CancellationReason { get; set; }
        public string? CancellationNote { get; set; }
        public string? CancelledBy { get; set; }
        public DateTime? CancelledAt { get; set; }
        public OrderShippingAddressDto? ShippingAddress { get; set; }
        public List<OrderItemDto> Items { get; set; } = new();
    }

    public class OrderShippingAddressDto
    {
        public string FullName { get; set; } = null!;
        public string Email { get; set; } = null!;
        public string Phone { get; set; } = null!;
        public string Street { get; set; } = null!;
        public string City { get; set; } = null!;
        public string State { get; set; } = null!;
        public string ZipCode { get; set; } = null!;
        public string Country { get; set; } = null!;
    }
}
