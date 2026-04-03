using FinalProj.Models;

namespace SmartE_Commerce_Data.Contracts
{
    public interface IProductRepository : IRepository<Product>
    {
        IEnumerable<Product> GetAllAsync();
        Task<(IEnumerable<Product> Items, int TotalCount)> GetPagedAsync(int pageNumber, int pageSize);
        Task<Product?> GetProductByIdAsync(int id);
        Task DeleteProductAsync(int id);
        Task<(IEnumerable<Product> Items, int TotalCount)> SearchAsync(string? name, int? categoryId, decimal? minPrice, decimal? maxPrice, int pageNumber, int pageSize);
    }
}
