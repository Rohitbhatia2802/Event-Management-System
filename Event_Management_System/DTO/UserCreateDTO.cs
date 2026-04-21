using System.ComponentModel.DataAnnotations;

namespace Event_Management_System.DTO
{
    public class UserCreateDTO
    {
        [Required]
        public string? Name { get; set; }

        [Required]
        [EmailAddress(ErrorMessage = "Please enter a valid email address.")]
        public string? Email { get; set; }
        //public string Role { get; set; } // "Admin" or "User"

        [Required]
        public bool IsAdmin { get; set; }
    }

}
