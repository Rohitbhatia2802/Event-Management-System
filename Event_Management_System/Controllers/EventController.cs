using Event_Management_System.DTO;
using Event_Management_System.Services.Interface;
using Microsoft.AspNetCore.Mvc;

namespace Event_Management_System.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class EventController : ControllerBase
    {
        private readonly IUserEventAccessService _userEventAccessService;
        private readonly IEventService _eventService;
        private readonly IEventType _eventType;

        public EventController(
            IUserEventAccessService userEventAccessService,
            IEventService eventService,
            IEventType eventType)
        {
            _userEventAccessService = userEventAccessService;
            _eventService = eventService;
            _eventType = eventType;
        }

        [HttpGet("EventTypes")]
        public IActionResult GetAllEventTypes()
        {
            var eventTypes = _eventType.GetAllEventTypes();
            return Ok(eventTypes);
        }

        [HttpGet("AllEvents")]
        public async Task<IActionResult> GetAllEventsAsync()
        {
            try
            {
                var events = await _eventService.GetAllEventsAsync();
                if (events == null || !events.Any())
                    return NotFound("No events found.");

                return Ok(events);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"An error occurred while fetching events: {ex.Message}");
            }
        }

        [HttpGet("EventById")]
        public async Task<IActionResult> GetEventByIdAsync(int eventId)
        {
            if (eventId <= 0)
                return BadRequest("Invalid event ID.");

            try
            {
                var evt = await _eventService.GetEventByIdAsync(eventId);
                if (evt == null)
                    return NotFound($"Event with ID {eventId} not found.");

                return Ok(evt);
            }
            catch (ArgumentException)
            {
                return NotFound($"Event with ID {eventId} does not exist.");
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"An error occurred while fetching the event: {ex.Message}");
            }
        }

        [HttpGet("AccessOptions")]
        public async Task<IActionResult> GetEventAccessOptionsAsync(int eventId)
        {
            if (eventId <= 0)
                return BadRequest("Invalid event ID.");

            try
            {
                var options = await _eventService.GetEventAccessOptionAsync(eventId);
                if (options == null || !options.Any())
                    return NotFound($"No access options found for event ID {eventId}.");

                return Ok(options);
            }
            catch (ArgumentException)
            {
                return NotFound($"Event with ID {eventId} does not exist.");
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"An error occurred while fetching access options: {ex.Message}");
            }
        }

       
    }
}
