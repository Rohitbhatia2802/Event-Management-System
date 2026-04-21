using NUnit.Framework.Internal.Execution;

namespace Event_Management_System.Models
{
    public class UserEventAccess : BaseEntity
    {
       
        public int UserId { get; set; }
        public User User { get; set; } = null!;


        public int AccessOptionId { get; set; }
        public EventAccessOption AccessOption { get; set; } = null!;



    }
}
