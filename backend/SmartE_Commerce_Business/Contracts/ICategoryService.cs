using SmartE_Commerce_Business.DTOS.Category;

namespace SmartE_Commerce_Business.Contracts
{
    public interface ICategoryService
    {
        IEnumerable<ListCategoriesDto> GetAllAsync();
        Task<CategoryDetailsDto?> GetByIdAsync(int id);
        Task<ListCategoriesDto?> AddAsync(CreateCategoryDto dto);
        Task<ListCategoriesDto?> UpdateAsync(UpdateCategoryDto dto);
        Task DeleteAsync(int id);
    }
}
