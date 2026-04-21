using Event_Management_System.Models;

namespace Event_Management_System.DTO
{
    public class CreateEventAccessOptionDTO
    {
        public string? Name { get; set; }
        public decimal? Price { get; set; } 
        public int EventId { get; set; }

        public EventAccessType AccessType { get; set; }
    }
}
