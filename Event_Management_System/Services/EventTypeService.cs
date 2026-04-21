using Event_Management_System.DTO;
using Event_Management_System.Models;
using Event_Management_System.Services.Interface;

namespace Event_Management_System.Services
{
    public class EventTypeService: IEventType
    {
        
        public IEnumerable<EventTypeDTO> GetAllEventTypes()
        {
         return Enum.GetValues(typeof(EventType))
                .Cast<EventType>()
                .Select(e => new EventTypeDTO
                {
                    Name = e.ToString(),
                    Id = (int)e
                });
        }
    }
}

