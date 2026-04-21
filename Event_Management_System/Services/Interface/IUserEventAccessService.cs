using Event_Management_System.Models;

namespace Event_Management_System.Services.Interface
{
    public interface IUserEventAccessService
    {
        Task<bool> AssignAccessOptionToUserAsync(int userId, string eventName, string accessOptionName);


    }
}
