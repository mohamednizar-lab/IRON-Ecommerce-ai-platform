using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartE_Commerce_Business.Contracts;
using SmartE_Commerce_Business.DTOS.Order;

namespace SmartE_Commerce.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class OrderController : ControllerBase
    {
        private readonly IOrderService _orderService;

        public OrderController(IOrderService orderService)
        {
            _orderService = orderService;
        }

        private int GetUserId()
        {
            var userIdClaim = User.FindFirst("userId")?.Value
                           ?? User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return int.TryParse(userIdClaim, out var id) ? id : 0;
        }

        private bool IsAdminUser() => User.IsInRole("Admin");

        private IActionResult AdminPurchaseForbidden()
        {
            return StatusCode(StatusCodes.Status403Forbidden, new
            {
                message = "Admin accounts cannot use customer checkout or order placement."
            });
        }

        [HttpPost("Checkout")]
        public async Task<IActionResult> Checkout([FromBody] CheckoutDto dto)
        {
            if (!ModelState.IsValid)
            {
                return ValidationProblem(ModelState);
            }

            var userId = GetUserId();
            if (userId == 0)
            {
                return Unauthorized();
            }

            if (IsAdminUser())
            {
                return AdminPurchaseForbidden();
            }

            try
            {
                var result = await _orderService.CheckoutAsync(userId, dto);
                return result == null
                    ? BadRequest(new { message = "Cart is empty or not found." })
                    : Ok(result);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPost("{id}/Cancel")]
        public async Task<IActionResult> CancelOrder(int id, [FromBody] CancelOrderDto dto)
        {
            if (!ModelState.IsValid)
            {
                return ValidationProblem(ModelState);
            }

            if (IsAdminUser())
            {
                return AdminPurchaseForbidden();
            }

            var userId = GetUserId();
            if (userId == 0)
            {
                return Unauthorized();
            }

            try
            {
                var order = await _orderService.CancelOrderAsync(id, userId, dto);
                return order == null
                    ? NotFound(new { message = "Order not found." })
                    : Ok(order);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("MyOrders")]
        public async Task<IActionResult> GetMyOrders()
        {
            if (IsAdminUser())
            {
                return AdminPurchaseForbidden();
            }

            var userId = GetUserId();
            return userId == 0 ? Unauthorized() : Ok(await _orderService.GetMyOrdersAsync(userId));
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetOrder(int id)
        {
            var userId = GetUserId();
            if (userId == 0)
            {
                return Unauthorized();
            }

            var order = await _orderService.GetOrderByIdAsync(id, userId, User.IsInRole("Admin"));
            return order == null ? NotFound(new { message = "Order not found or access denied." }) : Ok(order);
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("All")]
        public async Task<IActionResult> GetAllOrders()
        {
            return Ok(await _orderService.GetAllOrdersAsync());
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("UpdateStatus")]
        public async Task<IActionResult> UpdateStatus([FromBody] UpdateOrderStatusDto dto)
        {
            if (!ModelState.IsValid)
            {
                return ValidationProblem(ModelState);
            }

            try
            {
                var success = await _orderService.UpdateOrderStatusAsync(dto);
                return success ? Ok(new { message = "Order status updated." }) : NotFound(new { message = "Order not found." });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}
