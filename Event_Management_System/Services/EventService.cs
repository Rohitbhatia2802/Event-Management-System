using AutoMapper;
using Event_Management_System.Data;
using Event_Management_System.DTO;
using Event_Management_System.Services.Interface;
using Microsoft.EntityFrameworkCore;

namespace Event_Management_System.Services
{
    public class EventService : IEventService
    {
        private readonly EventDbContext _context;
        private readonly IMapper _mapper;

        public EventService(EventDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<IEnumerable<EventViewDTO>> GetAllEventsAsync()
        {
            var events = await _context.Events
                .Include(e => e.CreatedByUser)
                .Include(e => e.AccessOptions)
                .ToListAsync();

            var eventDtos =  _mapper.Map<IEnumerable<EventViewDTO>>(events);

            foreach (var dto in eventDtos)
            {
                var matchingEvent = events.FirstOrDefault(e => e.Id == dto.Id) 
                    ?? throw new InvalidOperationException($"Event with ID {dto.Id} not found");
                
                dto.CreatedBy = matchingEvent.CreatedByUser?.Name 
                    ?? throw new InvalidOperationException($"Created by user name is null for event {dto.Id}");
            }

            return eventDtos;

        }

        public async Task<EventViewDTO> GetEventByIdAsync(int eventId)
        {
            var evnt = await _context.Events
                .Include(e => e.CreatedByUser)
                .Include(e => e.AccessOptions)
                .FirstOrDefaultAsync(e => e.Id == eventId);

            if (evnt == null)
                throw new ArgumentException($"Event with ID {eventId} does not exist.");

            var dto = _mapper.Map<EventViewDTO>(evnt);
            dto.CreatedBy = evnt.CreatedByUser.Name;

            return dto;
        }

        public async Task<IEnumerable<ViewEventAccessOptionDTO>> GetEventAccessOptionAsync(int eventId)
        {
            var evnt = await _context.Events
                .Include(e => e.AccessOptions)
                .FirstOrDefaultAsync(e => e.Id == eventId);

            if (evnt == null)
                throw new ArgumentException("Event not found.");

            return _mapper.Map<IEnumerable<ViewEventAccessOptionDTO>>(evnt.AccessOptions);
        }
    }
}
