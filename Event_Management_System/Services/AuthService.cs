using Event_Management_System.Data;
using Event_Management_System.DTO;
using Event_Management_System.Models;
using Event_Management_System.Services.Interface;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace Event_Management_System.Services
{
    public class AuthService : IAuthService
    {
        private readonly EventDbContext _context;
        private readonly IConfiguration _configuration;

        public AuthService(EventDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        public async Task<LoginResponseDTO> LoginAsync(LoginDTO loginDto)
        {
            ArgumentNullException.ThrowIfNull(loginDto?.Email, nameof(loginDto.Email));

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Email.ToLower() == loginDto.Email.ToLower())
                ?? throw new ArgumentException("User not found");

            var token = await GenerateJwtTokenAsync(user);

            return new LoginResponseDTO
            {
                Id = user.Id,
                Name = user.Name ?? throw new InvalidOperationException("User name is not set"),
                Email = user.Email ?? throw new InvalidOperationException("User email is not set"),
                Role = user.Role ?? throw new InvalidOperationException("User role is not set"),
                Token = token ?? throw new InvalidOperationException("Token generation failed")
            };
        }

        public async Task<string> GenerateJwtTokenAsync(User user)
        {
            if (user.Name == null || user.Email == null || user.Role == null)
            {
                throw new InvalidOperationException("User data is incomplete");
            }

            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Name, user.Name),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Role, user.Role)
            };

            var secret = _configuration["JWT:Secret"] ?? throw new InvalidOperationException("JWT:Secret is not configured");
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));
            var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
            
            var expirationDays = _configuration["JWT:ExpirationInDays"] ?? throw new InvalidOperationException("JWT:ExpirationInDays is not configured");
            var expires = DateTime.Now.AddDays(Convert.ToDouble(expirationDays));

            var token = new JwtSecurityToken(
                issuer: _configuration["JWT:ValidIssuer"],
                audience: _configuration["JWT:ValidAudience"],
                claims: claims,
                expires: expires,
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
