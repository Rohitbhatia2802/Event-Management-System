using Event_Management_System.DTO;
using Event_Management_System.Models;

namespace Event_Management_System.Services.Interface
{
    public interface IAuthService
    {
        Task<LoginResponseDTO> LoginAsync(LoginDTO loginDto);
        Task<string> GenerateJwtTokenAsync(User user);
    }
}
