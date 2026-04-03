using FinalProj.Data;
using FinalProj.Models;
using Microsoft.EntityFrameworkCore;
using SmartE_Commerce_Data.Contracts;

namespace SmartE_Commerce_Data.Repositories
{
    internal class ProductRepository : Repository<Product>, IProductRepository
    {
        public ProductRepository(ECContext context) : base(context)
        {
        }

        public IEnumerable<Product> GetAllAsync()
        {
            return context.Products
                .Include(product => product.Category)
                .Include(product => product.Images)
                .AsEnumerable();
        }

        public async Task<(IEnumerable<Product> Items, int TotalCount)> GetPagedAsync(int pageNumber, int pageSize)
        {
            var query = context.Products
                .Include(product => product.Category)
                .Include(product => product.Images)
                .AsQueryable();

            var totalCount = await query.CountAsync();
            var items = await query
                .OrderByDescending(product => product.ProductId)
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return (items, totalCount);
        }

        public async Task<Product?> GetProductByIdAsync(int id)
        {
            return await context.Products
                .Include(product => product.Category)
                .Include(product => product.Images)
                .FirstOrDefaultAsync(product => product.ProductId == id);
        }

        public async Task<(IEnumerable<Product> Items, int TotalCount)> SearchAsync(
            string? name,
            int? categoryId,
            decimal? minPrice,
            decimal? maxPrice,
            int pageNumber,
            int pageSize)
        {
            var query = context.Products
                .Include(product => product.Category)
                .Include(product => product.Images)
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(name))
            {
                var normalizedName = name.Trim();
                query = query.Where(product =>
                    product.ProductName.Contains(normalizedName) ||
                    (product.Brand != null && product.Brand.Contains(normalizedName)));
            }

            if (categoryId.HasValue)
            {
                query = query.Where(product => product.CategoryId == categoryId.Value);
            }

            if (minPrice.HasValue)
            {
                query = query.Where(product => product.Price >= minPrice.Value);
            }

            if (maxPrice.HasValue)
            {
                query = query.Where(product => product.Price <= maxPrice.Value);
            }

            var totalCount = await query.CountAsync();
            var items = await query
                .OrderByDescending(product => product.ProductId)
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return (items, totalCount);
        }

        public async Task DeleteProductAsync(int id)
        {
            var product = await GetByIdAsync(id);
            if (product != null)
            {
                context.Products.Remove(product);
                await context.SaveChangesAsync();
            }
        }
    }
}
