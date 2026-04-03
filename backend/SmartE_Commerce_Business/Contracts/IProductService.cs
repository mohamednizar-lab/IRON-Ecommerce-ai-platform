using SmartE_Commerce_Business.DTOS.Common;
using SmartE_Commerce_Business.DTOS.Product;

namespace SmartE_Commerce_Business.Contracts
{
    public interface IProductService
    {
        IEnumerable<ListProductsDto> GetAllAsync();
        Task<PagedResult<ListProductsDto>> GetPagedAsync(int pageNumber, int pageSize);
        Task<ProductDetailsDto?> GetByIdAsync(int id);
        Task<ProductDetailsDto?> AddAsync(CreateProductDto dto);
        Task<ProductDetailsDto?> UpdateAsync(UpdateProductDto dto);
        Task DeleteAsync(int id);
        Task<PagedResult<ListProductsDto>> SearchAsync(string? name, int? categoryId, decimal? minPrice, decimal? maxPrice, int pageNumber, int pageSize);
    }
}
