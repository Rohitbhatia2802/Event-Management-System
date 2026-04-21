using Event_Management_System.DTO;
using Event_Management_System.Models;

namespace Event_Management_System.Services.Interface
{
    public interface IEventService
    {
        Task<IEnumerable<EventViewDTO>> GetAllEventsAsync();
        Task<EventViewDTO> GetEventByIdAsync(int eventId);
        Task<IEnumerable<ViewEventAccessOptionDTO>> GetEventAccessOptionAsync(int eventId);
    }
}
