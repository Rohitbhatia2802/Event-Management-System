namespace Event_Management_System.DTO
{
    public class ViewEventAccessOptionDTO
    {
        public int Id { get; set; }
        public string? Name { get; set; } 
        public decimal? Price { get; set; } 
        
        public int EventId { get; set; }
       
    }
}
