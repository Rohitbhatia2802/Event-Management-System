using AutoMapper;
using Event_Management_System.Data;
using Event_Management_System.DTO;
using Event_Management_System.Models;
using Event_Management_System.Services.Interface;
using Microsoft.EntityFrameworkCore;
using System;



namespace Event_Management_System.Services
{
        public class EventAccessOptionService : IEventAccessOptionService
        {
            private readonly EventDbContext _context;
            private readonly IMapper _mapper;

            public EventAccessOptionService(EventDbContext context, IMapper mapper)
            {
                _context = context;
                _mapper = mapper;
            }

            public async Task<ViewEventAccessOptionDTO> CreateAccessOptionAsync(CreateEventAccessOptionDTO dto)
            {
                ArgumentNullException.ThrowIfNull(dto.Name, nameof(dto.Name));
                
                var exists = await _context.EventAccessOptions
                    .AnyAsync(x => x.Name.ToLower() == dto.Name.ToLower());

                if (exists)
                    throw new ArgumentException($"An access option with name '{dto.Name}' already exists.");

                var entity = _mapper.Map<EventAccessOption>(dto);
                _context.EventAccessOptions.Add(entity);
                await _context.SaveChangesAsync();

                return _mapper.Map<ViewEventAccessOptionDTO>(entity);
            }

            public async Task<IEnumerable<ViewEventAccessOptionDTO>> GetOptionsByEventIdAsync(int eventId)
            {
                var options = await _context.EventAccessOptions
                    .Where(o => o.EventId == eventId)
                    .ToListAsync();

                return _mapper.Map<IEnumerable<ViewEventAccessOptionDTO>>(options);
            }

            public async Task<bool> RemoveAccessOptionAsync(int id)
            {
                var option = await _context.EventAccessOptions.FindAsync(id);
                if (option == null)
                    throw new ArgumentException($"No access option found with ID {id}");

                _context.EventAccessOptions.Remove(option);
                await _context.SaveChangesAsync();
                return true;
            }
        }

    
}
