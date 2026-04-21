using AutoMapper;
using Event_Management_System.Data;
using Event_Management_System.DTO;
using Event_Management_System.Models;
using Event_Management_System.Repository.Interface;
using Event_Management_System.Services.Interface;
using Microsoft.EntityFrameworkCore;

namespace Event_Management_System.Services
{
    public class AdminService : IAdminService
    {
        private readonly IGenericRepository<Events> _eventRepo;
        private readonly IGenericRepository<EventAccessOption> _optionRepo;
        private readonly IGenericRepository<User> _userRepo;
        private readonly EventDbContext _context;
        private readonly IMapper _mapper;

        public AdminService(
            IGenericRepository<Events> eventRepo,
            IGenericRepository<EventAccessOption> optionRepo,
            IGenericRepository<User> userRepo,
            EventDbContext context,
            IMapper mapper)
        {
            _eventRepo = eventRepo;
            _optionRepo = optionRepo;
            _userRepo = userRepo;
            _context = context;
            _mapper = mapper;
        }

        public async Task<EventViewDTO> CreateEventAsync(EventCreateDTO eventDto)
        {
            var adminId = eventDto.CreatedByAdminId;

            var admin = await _userRepo.GetByIdAsync(adminId);
            if (admin == null || admin.Role != "Admin")
                throw new UnauthorizedAccessException("Only admins can create events.");

            var newEvent = _mapper.Map<Events>(eventDto);
            newEvent.CreatedBy = adminId;
            newEvent.CreatedDate = DateTime.Now;

            await _eventRepo.AddAsync(newEvent);
            await _eventRepo.SaveChangesAsync();

            var reloadedEvent = await _context.Events
                .Include(e => e.CreatedByUser)
                .FirstOrDefaultAsync(e => e.Id == newEvent.Id);

            var savedEvent = _mapper.Map<EventViewDTO>(reloadedEvent);
            savedEvent.CreatedBy = reloadedEvent?.CreatedByUser?.Name;
            return savedEvent;
        }

        public async Task<EventViewDTO> UpdateEventAsync(int adminId, int eventId, EventCreateDTO updatedDto)
        {
            var admin = await _userRepo.GetByIdAsync(adminId);
            if (admin == null || admin.Role != "Admin")
                throw new UnauthorizedAccessException("Only admins can update events.");

            var existingEvent = await _eventRepo.GetByIdAsync(eventId);
            if (existingEvent == null || existingEvent.CreatedBy != adminId)
                throw new InvalidOperationException("Event not found or you are not the creator.");

            existingEvent.Title = updatedDto.Title;
            existingEvent.Description = updatedDto.Description;
            existingEvent.EventDate = updatedDto.EventDate;
            existingEvent.EventType = updatedDto.EventType;
            existingEvent.Location = updatedDto.Location;

            _eventRepo.Update(existingEvent);
            await _eventRepo.SaveChangesAsync();

            return _mapper.Map<EventViewDTO>(existingEvent);
        }

        public async Task<bool> DeleteEventAsync(int adminId, int eventId)
        {
            var admin = await _userRepo.GetByIdAsync(adminId);
            if (admin == null || admin.Role != "Admin")
                throw new UnauthorizedAccessException("Only admins can delete events.");

            var ev = await _eventRepo.GetByIdAsync(eventId);
            if (ev == null || ev.CreatedBy != adminId)
                return false;

            _eventRepo.Delete(ev);
            await _eventRepo.SaveChangesAsync();
            return true;
        }

        public async Task<ViewEventAccessOptionDTO> AddAccessOptionAsync(int adminId, int eventId, CreateEventAccessOptionDTO dto)
        {
            var admin = await _userRepo.GetByIdAsync(adminId);
            if (admin == null || admin.Role != "Admin")
                throw new UnauthorizedAccessException("Only admins can add event access options.");

            var ev = await _eventRepo.GetByIdAsync(eventId);
            if (ev == null || ev.CreatedBy != adminId)
                throw new InvalidOperationException("Event not found or you are not the creator.");

            // AccessOption validation based on EventType
            if (ev.EventType == EventType.StandUp)
                throw new InvalidOperationException("StandUp events do not allow access options.");


            var exists = await _context.EventAccessOptions
                .AnyAsync(x => x.Name.ToLower() == dto.Name.ToLower());

            if (exists)
                throw new ArgumentException($"An access option with name '{dto.Name}' already exists.");

            var accessOption = _mapper.Map<EventAccessOption>(dto);
            accessOption.EventId = eventId;
            accessOption.CreatedDate = DateTime.Now;

            await _optionRepo.AddAsync(accessOption);
            await _optionRepo.SaveChangesAsync();

            return _mapper.Map<ViewEventAccessOptionDTO>(accessOption);
        }

        public async Task<bool> RemoveAccessOptionAsync(int adminId, int accessOptionId)
        {
            var admin = await _userRepo.GetByIdAsync(adminId);
            if (admin == null || admin.Role != "Admin")
                throw new UnauthorizedAccessException("Only admins can remove access options.");

            var option = await _optionRepo.GetByIdAsync(accessOptionId);
            if (option == null)
                return false;

            var ev = await _eventRepo.GetByIdAsync(option.EventId);
            if (ev == null || ev.CreatedBy != adminId)
                return false;

            _optionRepo.Delete(option);
            await _optionRepo.SaveChangesAsync();
            return true;
        }
    }
}
