using FinalProj.Models;

namespace SmartE_Commerce_Data.Contracts
{
    public interface IUserRepository : IRepository<User>
    {
        Task<User?> GetByEmailAsync(string email);
        Task<bool> EmailExistsAsync(string email);
        Task<User?> GetUserByIdAsync(int userId);
    }
}
