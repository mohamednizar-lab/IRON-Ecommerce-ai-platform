using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using SmartE_Commerce_Business.Contracts;
using SmartE_Commerce_Business.DTOS.Product;

namespace SmartE_Commerce.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class Product : ControllerBase
    {
        private static readonly HashSet<string> AllowedContentTypes = new(StringComparer.OrdinalIgnoreCase)
        {
            "image/jpeg",
            "image/png",
            "image/webp"
        };

        private const long MaxImageSizeBytes = 5 * 1024 * 1024;

        private readonly IProductService _productService;
        private readonly ICloudinaryService _cloudinaryService;

        public Product(IProductService productService, ICloudinaryService cloudinaryService)
        {
            _productService = productService;
            _cloudinaryService = cloudinaryService;
        }

        [HttpGet("GetProducts")]
        public IActionResult GetAll()
        {
            return Ok(_productService.GetAllAsync());
        }

        [HttpGet("GetProductsPaged")]
        public async Task<IActionResult> GetPaged([FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 10)
        {
            var result = await _productService.GetPagedAsync(Math.Max(pageNumber, 1), Math.Clamp(pageSize, 1, 50));
            return Ok(result);
        }

        [HttpGet("GetProduct/{id}")]
        public async Task<IActionResult> Get(int id)
        {
            var product = await _productService.GetByIdAsync(id);
            return product == null ? NotFound(new { message = "Product not found" }) : Ok(product);
        }

        [HttpGet("SearchProducts")]
        public async Task<IActionResult> Search(
            [FromQuery] string? name,
            [FromQuery] int? categoryId,
            [FromQuery] decimal? minPrice,
            [FromQuery] decimal? maxPrice,
            [FromQuery] int pageNumber = 1,
            [FromQuery] int pageSize = 10)
        {
            var result = await _productService.SearchAsync(name, categoryId, minPrice, maxPrice, Math.Max(pageNumber, 1), Math.Clamp(pageSize, 1, 50));
            return Ok(result);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("AddProduct")]
        public async Task<IActionResult> Create([FromBody] CreateProductDto dto)
        {
            if (!ModelState.IsValid)
            {
                return ValidationProblem(ModelState);
            }

            var result = await _productService.AddAsync(dto);
            return result == null
                ? BadRequest(new { message = "Failed to create product. Check required fields." })
                : CreatedAtAction(nameof(Get), new { id = result.Id }, result);
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("UpdateProduct")]
        public async Task<IActionResult> Update([FromBody] UpdateProductDto dto)
        {
            if (!ModelState.IsValid)
            {
                return ValidationProblem(ModelState);
            }

            var updated = await _productService.UpdateAsync(dto);
            return updated == null ? NotFound(new { message = "Product not found." }) : Ok(updated);
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("DeleteProduct/{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _productService.DeleteAsync(id);
            return NoContent();
        }

        [Authorize(Roles = "Admin")]
        [EnableRateLimiting("upload")]
        [HttpPost("UploadProductImage")]
        public async Task<IActionResult> UploadImage(IFormFile image)
        {
            if (image == null || image.Length == 0)
            {
                return BadRequest(new { message = "No image provided" });
            }

            if (image.Length > MaxImageSizeBytes)
            {
                return BadRequest(new { message = "Image exceeds the 5 MB size limit." });
            }

            if (!AllowedContentTypes.Contains(image.ContentType))
            {
                return BadRequest(new { message = "Unsupported image type. Use JPG, PNG, or WEBP." });
            }

            using var stream = image.OpenReadStream();
            var imageUrl = await _cloudinaryService.UploadImageFromStreamAsync(stream, image.FileName);
            return string.IsNullOrWhiteSpace(imageUrl)
                ? StatusCode(StatusCodes.Status502BadGateway, new { message = "Image upload failed" })
                : Ok(new { imageUrl });
        }
    }
}
