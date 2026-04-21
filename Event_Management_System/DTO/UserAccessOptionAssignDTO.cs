namespace Event_Management_System.DTO
{
    public class UserAccessOptionAssignDTO
    {
        public int UserId { get; set; } 
        public int AccessOptionId { get; set; }

        public string EventName { get; set; } = null!;
        public string AccessOptionName { get; set; } = null!;
    }

}
