using Event_Management_System.Models;

namespace Event_Management_System.DTO
{
    public class EventUpdateDTO
    {
        public string? Title { get; set; }
        public string? Description { get; set; }
        public EventType EventType { get; set; } //enum
        public string? Location { get; set; }
        public DateTime EventDate { get; set; }
    }

}
