using AutoMapper;
using Event_Management_System.Data;
using Event_Management_System.DTO;
using Event_Management_System.Models;
using Event_Management_System.Services.Interface;
using Microsoft.EntityFrameworkCore;

namespace Event_Management_System.Services
{
    public class UserService : IUserService
    {
        private readonly EventDbContext _context;
        private readonly IMapper _mapper;

        public UserService(EventDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper; 
        }

        public async Task<UserViewDTO> RegisterUserAsync(UserCreateDTO userDto)
        {
            if (string.IsNullOrWhiteSpace(userDto.Name) || string.IsNullOrWhiteSpace(userDto.Email))
                throw new ArgumentException("Name and Email are required.");

            ArgumentNullException.ThrowIfNull(userDto.Email, nameof(userDto.Email));
            
            var existingUser = await _context.Users
                .FirstOrDefaultAsync(u => u.Email.ToLower() == userDto.Email.ToLower());

            if (existingUser != null)
                throw new ArgumentException("A user with this email already exists.");

            var user = _mapper.Map<User>(userDto);
            user.CreatedDate = DateTime.Now;
            user.Role = userDto.IsAdmin ? "Admin" : "User";

            await _context.Users.AddAsync(user);
            await _context.SaveChangesAsync();

            return _mapper.Map<UserViewDTO>(user);
        }

        public async Task<IEnumerable<EventViewDTO>> GetUserEventAsync(int userId)
        {
            var user = await _context.Users
                .Include(u => u.JoinedEvent)
                .ThenInclude(e => e.AccessOptions)
                .FirstOrDefaultAsync(u => u.Id == userId);

            if (user == null)
                throw new ArgumentException($"User with ID {userId} not found.");

            return _mapper.Map<IEnumerable<EventViewDTO>>(user.JoinedEvent);
        }

        public async Task<bool> JoinedEventAsync(int userId, int eventId)
        {
            var user = await _context.Users
                .Include(u => u.JoinedEvent)
                .FirstOrDefaultAsync(u => u.Id == userId);

            var ev = await _context.Events.FindAsync(eventId);

            if (user == null || ev == null)
                throw new ArgumentException("User or Event not found.");

            if (!user.JoinedEvent.Contains(ev))
            {
                user.JoinedEvent.Add(ev);
                await _context.SaveChangesAsync();
            }

            return true;
        }

       
    }
}
