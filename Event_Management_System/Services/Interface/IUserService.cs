using Event_Management_System.DTO;
using Event_Management_System.Models;

namespace Event_Management_System.Services.Interface
{
    public interface IUserService
    {
        Task <UserViewDTO> RegisterUserAsync(UserCreateDTO userDto);
        Task <IEnumerable<EventViewDTO>> GetUserEventAsync(int userId);
        Task<bool> JoinedEventAsync(int userId, int eventId);
       

    }
}
