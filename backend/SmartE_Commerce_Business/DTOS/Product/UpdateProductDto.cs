using System.ComponentModel.DataAnnotations;

namespace SmartE_Commerce_Business.DTOS.Product
{
    public class UpdateProductDto
    {
        public int Id { get; set; }

        [StringLength(100, MinimumLength = 2)]
        public string? Name { get; set; }

        [StringLength(100)]
        public string? Brand { get; set; }

        public string? Description { get; set; }

        [Range(0, double.MaxValue)]
        public decimal? Price { get; set; }

        [Range(0, int.MaxValue)]
        public int? Stock { get; set; } = 0;

        [Range(1, int.MaxValue)]
        public int CategoryId { get; set; }

        public List<string>? ImageUrls { get; set; }
    }
}
