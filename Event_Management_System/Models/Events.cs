using System.ComponentModel.DataAnnotations;

namespace Event_Management_System.Models
{
    public class Events: BaseEntity
    {
        public String? Title { get; set; }
        public String? Description { get; set; }
        public String? Location { get; set; }
        public DateTime EventDate { get; set; }

        public int CreatedBy { get; set; }
        public User? CreatedByUser { get; set; }   // Admin who created the event

        public EventType EventType { get; set; }// Type of the event 


        public ICollection<EventAccessOption>? AccessOptions { get; set; }



    }
}
