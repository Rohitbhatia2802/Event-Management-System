using Event_Management_System.Models;

namespace Event_Management_System.DTO
{
    public class EventCreateDTO
    {
        public string? Title { get; set; }
        public string? Description { get; set; }
        public EventType EventType { get; set; }
        public string? Location { get; set; }
        public DateTime EventDate { get; set; }
        public int CreatedByAdminId { get; set; } // Admin user ID
    }

}
