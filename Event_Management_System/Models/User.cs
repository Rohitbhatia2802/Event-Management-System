
using System.ComponentModel.DataAnnotations;



namespace Event_Management_System.Models
{
    public class User : BaseEntity
    {
        [Required]
        public string? Name { get; set; }

        [Required]
        public string? Email { get; set; }

        [Required]
        public string Role { get; set; } = "User"; // "User" or "Admin"

        // Events that user has joined
        public ICollection<Events>? JoinedEvent { get; set; } 

        // If user is admin, they can create events (Admin role only)
        public ICollection<Events>? CreatedEvents { get; set; } 

        // UserEventAccesses is a join table that connects users to event access options
        public ICollection<UserEventAccess>? UserEventAccesses { get; set; } 



    }
}
