using FinalProj.Models;
using SmartE_Commerce_Business.Contracts;
using SmartE_Commerce_Business.DTOS.Category;
using SmartE_Commerce_Data.Contracts;

namespace SmartE_Commerce_Business.Services
{
    public class CategoryService : ICategoryService
    {
        private readonly ICategoryRepository _categoryRepository;

        public CategoryService(IRepository<Category> categoryRepo, ICategoryRepository categoryRepository)
        {
            _categoryRepository = categoryRepository;
        }

        public IEnumerable<ListCategoriesDto> GetAllAsync()
        {
            return _categoryRepository.GetAllAsync().Select(MapToListDto);
        }

        public async Task<CategoryDetailsDto?> GetByIdAsync(int id)
        {
            var category = await _categoryRepository.GetCategoryByIdAsync(id);
            if (category == null)
            {
                return null;
            }

            return new CategoryDetailsDto
            {
                Id = category.CategoryId,
                Name = category.CategoryName ?? string.Empty,
                Description = category.Description,
                Products = category.Products?.Select(product => new CategoryProductDto
                {
                    Id = product.ProductId,
                    Name = product.ProductName,
                    Price = product.Price,
                    ImageURL = product.Images?.OrderBy(image => image.ImageId).Select(image => image.ImageURL).FirstOrDefault()
                }).ToList() ?? new List<CategoryProductDto>()
            };
        }

        public async Task<ListCategoriesDto?> AddAsync(CreateCategoryDto dto)
        {
            if (dto == null || string.IsNullOrWhiteSpace(dto.Name))
            {
                return null;
            }

            var category = new Category
            {
                CategoryName = dto.Name.Trim(),
                Description = string.IsNullOrWhiteSpace(dto.Description) ? null : dto.Description.Trim()
            };

            await _categoryRepository.InsertAsync(category);
            var created = await _categoryRepository.GetCategoryByIdAsync(category.CategoryId);
            return created == null ? null : MapToListDto(created);
        }

        public async Task<ListCategoriesDto?> UpdateAsync(UpdateCategoryDto dto)
        {
            var category = await _categoryRepository.GetCategoryByIdAsync(dto.Id);
            if (category == null)
            {
                return null;
            }

            if (!string.IsNullOrWhiteSpace(dto.Name))
            {
                category.CategoryName = dto.Name.Trim();
            }

            if (dto.Description != null)
            {
                category.Description = string.IsNullOrWhiteSpace(dto.Description) ? null : dto.Description.Trim();
            }

            await _categoryRepository.UpdateAsync(category);
            var updated = await _categoryRepository.GetCategoryByIdAsync(category.CategoryId);
            return updated == null ? null : MapToListDto(updated);
        }

        public async Task DeleteAsync(int id)
        {
            await _categoryRepository.DeleteCategoryAsync(id);
        }

        private static ListCategoriesDto MapToListDto(Category category)
        {
            return new ListCategoriesDto
            {
                Id = category.CategoryId,
                Name = category.CategoryName ?? string.Empty,
                Description = category.Description,
                ProductCount = category.Products?.Count ?? 0
            };
        }
    }
}
