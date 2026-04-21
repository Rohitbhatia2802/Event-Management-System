namespace Event_Management_System.Models
{
    public class EventAccessOption: BaseEntity
    {


        public string Name { get; set; } = null!;  // Gold, Rs.100 Coupon, etc.

        public decimal? Price { get; set; }

        public EventAccessType AccessType { get; set; }// Lounge or Coupon

        public int EventId { get; set; }

        public Events Event { get; set; } = null!;

        public ICollection<UserEventAccess>? UserEventAccesses { get; set; }

    }

    public enum EventAccessType
    {
        Coupon,
        Lounge
    }
}
