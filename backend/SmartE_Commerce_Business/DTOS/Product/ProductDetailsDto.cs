namespace SmartE_Commerce_Business.DTOS.Product
{
    public class ProductDetailsDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = null!;
        public string? Brand { get; set; }
        public string? Description { get; set; }
        public int? Stock { get; set; } = 0;
        public decimal? Price { get; set; }
        public int? CategoryId { get; set; }
        public string? PrimaryImageUrl { get; set; }
        public List<string> ImageUrls { get; set; } = new();
    }
}
