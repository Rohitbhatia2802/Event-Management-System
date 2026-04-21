using Event_Management_System.DTO;
using Event_Management_System.Models;

namespace Event_Management_System.Services.Interface
{
    public interface IEventType
    {
        public IEnumerable<EventTypeDTO> GetAllEventTypes();
    }
}
