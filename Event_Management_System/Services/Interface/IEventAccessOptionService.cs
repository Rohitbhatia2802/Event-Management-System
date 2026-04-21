using Event_Management_System.DTO;

namespace Event_Management_System.Services.Interface
{
    public interface IEventAccessOptionService
    {
     Task<ViewEventAccessOptionDTO> CreateAccessOptionAsync(CreateEventAccessOptionDTO dto);
     Task<IEnumerable<ViewEventAccessOptionDTO>> GetOptionsByEventIdAsync(int eventId);
     Task<bool> RemoveAccessOptionAsync(int id);

    }

    
}
