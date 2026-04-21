using Event_Management_System.DTO;
using Event_Management_System.Services.Interface;
using Microsoft.AspNetCore.Mvc;

namespace Event_Management_System.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AdminController : ControllerBase
    {
        private readonly IAdminService _adminService;

        public AdminController(IAdminService adminService)
        {
            _adminService = adminService;
        }

        [HttpPost("CreateEvent")]
        public async Task<IActionResult> CreateEvent(EventCreateDTO eventDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            try
            {
                var createdEvent = await _adminService.CreateEventAsync(eventDto);
                return Ok(createdEvent);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error creating event: {ex.Message}");
            }
        }

        [HttpPut("UpdateEvent/{eventId}")]
        public async Task<IActionResult> UpdateEvent(int adminId, int eventId, EventCreateDTO updatedDto)
        {
            try
            {
                var updated = await _adminService.UpdateEventAsync(adminId, eventId, updatedDto);
                return Ok(updated);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error updating event: {ex.Message}");
            }
        }

        [HttpDelete("DeleteEvent/{eventId}")]
        public async Task<IActionResult> DeleteEvent(int adminId, int eventId)
        {
            try
            {
                var deleted = await _adminService.DeleteEventAsync(adminId, eventId);
                if (deleted)
                    return Ok("Event Deleted Successfully");
                else
                    return NotFound("Event not found or unauthorized.");
            }
            catch (Exception ex)
            {
                return BadRequest($"Error deleting event: {ex.Message}");
            }
        }

        [HttpPost("AddAccessOption/{eventId}")]
        public async Task<IActionResult> AddAccessOption(int adminId, int eventId, CreateEventAccessOptionDTO accessDto)
        {
            try
            {
                var result = await _adminService.AddAccessOptionAsync(adminId, eventId, accessDto);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error adding event access option: {ex.Message}");
            }
        }

        [HttpDelete("RemoveAccessOption/{accessOptionId}")]
        public async Task<IActionResult> RemoveAccessOption(int adminId, int accessOptionId)
        {
            try
            {
                var result = await _adminService.RemoveAccessOptionAsync(adminId, accessOptionId);
                if (result)
                    return Ok("Event Access Option Removed Successfully");
                else
                    return NotFound("Access Option not found or unauthorized.");
            }
            catch (Exception ex)
            {
                return BadRequest($"Error removing access option: {ex.Message}");
            }
        }
    }
}
