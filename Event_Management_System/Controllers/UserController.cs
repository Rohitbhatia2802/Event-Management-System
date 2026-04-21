using Event_Management_System.DTO;
using Event_Management_System.Models;
using Event_Management_System.Services.Interface;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Event_Management_System.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UserController : ControllerBase
    {
        private readonly IUserService _userService;
        private readonly IUserEventAccessService _userEventAccessService;

        public UserController(IUserService userService, IUserEventAccessService userEventAccessService)
        {
            _userService = userService;
            _userEventAccessService = userEventAccessService;
        }

        [HttpPost("Register")]
        public async Task<IActionResult> RegisterUser( UserCreateDTO userDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            try
            {
                var registeredUser = await _userService.RegisterUserAsync(userDto);
                return Ok(registeredUser);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error registering user: {ex.Message}");
            }
        }

        [HttpPost("JoinEvent/{eventId}")]
        public async Task<IActionResult> JoinEvent( int userId, int eventId)
        {
            try
            {
                var result = await _userService.JoinedEventAsync(userId, eventId);
                return result ? Ok("Joined successfully") : BadRequest("Failed to join event");
            }
            catch (Exception ex)
            {
                return BadRequest($"Error joining event: {ex.Message}");
            }
        }

        [HttpGet("JoinedEvents")]
        public async Task<IActionResult> GetUserEvents(int userId)
        {
            try
            {
                var events = await _userService.GetUserEventAsync(userId);
                return Ok(events);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error fetching events: {ex.Message}");
            }
        }

        [HttpPost("AssignAccessOption")]
        public async Task<IActionResult> AssignAccessOptionToUserAsync(UserAccessOptionAssignDTO dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            try
            {
                // Add logging for debugging
                Console.WriteLine($"Attempting to assign access option: UserId={dto.UserId}, EventName={dto.EventName}, AccessOptionName={dto.AccessOptionName}");
                
                var success = await _userEventAccessService.AssignAccessOptionToUserAsync(dto.UserId, dto.EventName, dto.AccessOptionName);

                if (success)
                {
                    Console.WriteLine("Access option assigned successfully");
                    return Ok("Access option assigned and QR code emailed successfully.");
                }

                Console.WriteLine("Assignment failed - service returned false");
                return StatusCode(500, "Something went wrong during assignment.");
            }
            catch (ArgumentException ex)
            {
                Console.WriteLine($"ArgumentException: {ex.Message}");
                return NotFound(ex.Message);
            }
            catch (InvalidOperationException ex)
            {
                Console.WriteLine($"InvalidOperationException: {ex.Message}");
                return BadRequest(ex.Message);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Exception: {ex.Message}");
                Console.WriteLine($"Stack Trace: {ex.StackTrace}");
                return StatusCode(500, $"Internal error: {ex.Message}");
            }
        }





    }
}
