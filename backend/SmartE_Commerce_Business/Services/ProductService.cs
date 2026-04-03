using FinalProj.Models;
using SmartE_Commerce_Business.Contracts;
using SmartE_Commerce_Business.DTOS.Common;
using SmartE_Commerce_Business.DTOS.Product;
using SmartE_Commerce_Data.Contracts;
using SmartE_Commerce_Data.Models;

namespace SmartE_Commerce_Business.Services
{
    public class ProductService : IProductService
    {
        private readonly IProductRepository _productRepo;

        public ProductService(IRepository<Product> productsRepository, IProductRepository productRepos, ICloudinaryService cloudinaryService)
        {
            _productRepo = productRepos;
        }

        public IEnumerable<ListProductsDto> GetAllAsync()
        {
            return _productRepo.GetAllAsync().Select(MapToListDto);
        }

        public async Task<PagedResult<ListProductsDto>> GetPagedAsync(int pageNumber, int pageSize)
        {
            var (products, totalCount) = await _productRepo.GetPagedAsync(pageNumber, pageSize);
            return new PagedResult<ListProductsDto>
            {
                Items = products.Select(MapToListDto),
                PageNumber = pageNumber,
                PageSize = pageSize,
                TotalCount = totalCount
            };
        }

        public async Task<PagedResult<ListProductsDto>> SearchAsync(
            string? name,
            int? categoryId,
            decimal? minPrice,
            decimal? maxPrice,
            int pageNumber,
            int pageSize)
        {
            var (products, totalCount) = await _productRepo.SearchAsync(name, categoryId, minPrice, maxPrice, pageNumber, pageSize);
            return new PagedResult<ListProductsDto>
            {
                Items = products.Select(MapToListDto),
                PageNumber = pageNumber,
                PageSize = pageSize,
                TotalCount = totalCount
            };
        }

        public async Task<ProductDetailsDto?> GetByIdAsync(int id)
        {
            var product = await _productRepo.GetProductByIdAsync(id);
            return product == null ? null : MapToDetailsDto(product);
        }

        public async Task<ProductDetailsDto?> AddAsync(CreateProductDto dto)
        {
            if (dto == null || string.IsNullOrWhiteSpace(dto.Name) || dto.CategoryId < 1)
            {
                return null;
            }

            var product = new Product
            {
                ProductName = dto.Name.Trim(),
                Brand = NormalizeOptional(dto.Brand),
                Description = NormalizeOptional(dto.Description),
                Price = dto.Price,
                CategoryId = dto.CategoryId,
                Stock = dto.Stock
            };

            foreach (var imageUrl in NormalizeImageUrls(dto.ImageUrls))
            {
                product.Images!.Add(new Images { ImageURL = imageUrl });
            }

            await _productRepo.InsertAsync(product);
            var created = await _productRepo.GetProductByIdAsync(product.ProductId);
            return created == null ? null : MapToDetailsDto(created);
        }

        public async Task<ProductDetailsDto?> UpdateAsync(UpdateProductDto dto)
        {
            var product = await _productRepo.GetProductByIdAsync(dto.Id);
            if (product == null)
            {
                return null;
            }

            if (!string.IsNullOrWhiteSpace(dto.Name))
            {
                product.ProductName = dto.Name.Trim();
            }

            if (dto.Brand != null)
            {
                product.Brand = NormalizeOptional(dto.Brand);
            }

            if (dto.Description != null)
            {
                product.Description = NormalizeOptional(dto.Description);
            }

            if (dto.Price.HasValue)
            {
                product.Price = dto.Price.Value;
            }

            if (dto.Stock.HasValue)
            {
                product.Stock = dto.Stock.Value;
            }

            product.CategoryId = dto.CategoryId;

            if (dto.ImageUrls != null)
            {
                product.Images!.Clear();
                foreach (var imageUrl in NormalizeImageUrls(dto.ImageUrls))
                {
                    product.Images.Add(new Images { ImageURL = imageUrl });
                }
            }

            await _productRepo.UpdateAsync(product);
            var updated = await _productRepo.GetProductByIdAsync(product.ProductId);
            return updated == null ? null : MapToDetailsDto(updated);
        }

        public async Task DeleteAsync(int id)
        {
            await _productRepo.DeleteProductAsync(id);
        }

        private static IEnumerable<string> NormalizeImageUrls(IEnumerable<string>? imageUrls)
        {
            return imageUrls?
                .Where(url => !string.IsNullOrWhiteSpace(url))
                .Select(url => url.Trim())
                .Distinct(StringComparer.OrdinalIgnoreCase) ?? Enumerable.Empty<string>();
        }

        private static string? NormalizeOptional(string? value)
        {
            return string.IsNullOrWhiteSpace(value) ? null : value.Trim();
        }

        private static ListProductsDto MapToListDto(Product product)
        {
            var imageUrls = product.Images?
                .OrderBy(image => image.ImageId)
                .Select(image => image.ImageURL)
                .Where(url => !string.IsNullOrWhiteSpace(url))
                .ToList() ?? new List<string>();

            return new ListProductsDto
            {
                Id = product.ProductId,
                Name = product.ProductName,
                Brand = product.Brand,
                Description = product.Description,
                Price = product.Price,
                Stock = product.Stock,
                CategoryId = product.Category?.CategoryId ?? product.CategoryId,
                PrimaryImageUrl = imageUrls.FirstOrDefault(),
                ImageUrls = imageUrls
            };
        }

        private static ProductDetailsDto MapToDetailsDto(Product product)
        {
            var imageUrls = product.Images?
                .OrderBy(image => image.ImageId)
                .Select(image => image.ImageURL)
                .Where(url => !string.IsNullOrWhiteSpace(url))
                .ToList() ?? new List<string>();

            return new ProductDetailsDto
            {
                Id = product.ProductId,
                Name = product.ProductName,
                Brand = product.Brand,
                Description = product.Description,
                Price = product.Price,
                Stock = product.Stock,
                CategoryId = product.CategoryId,
                PrimaryImageUrl = imageUrls.FirstOrDefault(),
                ImageUrls = imageUrls
            };
        }
    }
}
