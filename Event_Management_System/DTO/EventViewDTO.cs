namespace Event_Management_System.DTO
{
    public class EventViewDTO
    {
        public int Id { get; set; }
        public string? Title { get; set; }
        public string? Description { get; set; }
        public string? EventType { get; set; }
        public string? Location { get; set; }
        public DateTime EventDate { get; set; }
        public string? CreatedBy { get; set; } // Admin name or ID
    }

}
