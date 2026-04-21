using Event_Management_System.Data;
using Event_Management_System.Models;
using Event_Management_System.Services.Interface;
using Microsoft.EntityFrameworkCore;

namespace Event_Management_System.Services
{
    public class UserEventAccessService : IUserEventAccessService
    {
        private readonly EventDbContext _context;
        private readonly IQRCodeService _qrCodeService;
        private readonly IEmailService _emailService;

        public UserEventAccessService(EventDbContext context, IQRCodeService qrCodeService, IEmailService emailService)
        {
            _context = context;
            _qrCodeService = qrCodeService;
            _emailService = emailService;
        }

        public async Task<bool> AssignAccessOptionToUserAsync(int userId, string eventName, string accessOptionName)
        {
            Console.WriteLine($"AssignAccessOptionToUserAsync called with UserId: {userId}, EventName: '{eventName}', AccessOptionName: '{accessOptionName}'");
            
            var user = await _context.Users
                .Include(u => u.JoinedEvent) // Include joined events
                .FirstOrDefaultAsync(u => u.Id == userId);
            
            if (user == null)
            {
                Console.WriteLine($"User with ID {userId} not found");
                throw new ArgumentException("User not found");
            }
            Console.WriteLine($"User found: {user.Name} ({user.Email})");

            var eventObj = await _context.Events.FirstOrDefaultAsync(e => e.Title == eventName);
            if (eventObj == null)
            {
                Console.WriteLine($"Event with title '{eventName}' not found");
                // Let's also check what events exist
                var allEvents = await _context.Events.Select(e => e.Title).ToListAsync();
                Console.WriteLine($"Available events: {string.Join(", ", allEvents)}");
                throw new ArgumentException("Event not found");
            }
            Console.WriteLine($"Event found: {eventObj.Title} (ID: {eventObj.Id})");

            // Check if user has joined this event
            var hasJoinedEvent = user.JoinedEvent?.Any(e => e.Id == eventObj.Id) ?? false;
            if (!hasJoinedEvent)
            {
                Console.WriteLine($"User {userId} has not joined event '{eventName}'. User must join the event first.");
                throw new InvalidOperationException("You must join this event before you can assign access options. Please join the event first.");
            }
            Console.WriteLine($"User has joined the event: {eventObj.Title}");

            var accessOption = await _context.EventAccessOptions
                .Include(a => a.Event)
                .FirstOrDefaultAsync(a => a.Name == accessOptionName && a.Event.Title == eventName);

            if (accessOption == null)
            {
                Console.WriteLine($"Access option '{accessOptionName}' not found for event '{eventName}'");
                // Let's check what access options exist for this event
                var eventAccessOptions = await _context.EventAccessOptions
                    .Where(a => a.Event.Title == eventName)
                    .Select(a => a.Name)
                    .ToListAsync();
                Console.WriteLine($"Available access options for event '{eventName}': {string.Join(", ", eventAccessOptions)}");
                throw new ArgumentException("Access option not found for this event");
            }
            Console.WriteLine($"Access option found: {accessOption.Name} (Price: {accessOption.Price})");

            var alreadyAssigned = await _context.UserEventAccesses
                .AnyAsync(x => x.UserId == userId && x.AccessOptionId == accessOption.Id);
            if (alreadyAssigned)
            {
                Console.WriteLine($"Access option already assigned to user {userId} for this event");
                throw new InvalidOperationException("Access option already assigned to this user for this event");
            }

            var userAccess = new UserEventAccess
            {
                UserId = userId,
                AccessOptionId = accessOption.Id
            };

            Console.WriteLine("Adding user access to database...");
            await _context.UserEventAccesses.AddAsync(userAccess);
            await _context.SaveChangesAsync();
            Console.WriteLine("User access saved to database");

            //  Generate QR Code for assignment
            string qrContent = $"UserId:{userId}; Event:{eventObj.Title}; AccessOption:{accessOption.Name}";
            Console.WriteLine($"Generating QR code with content: {qrContent}");
            var qrImageBytes = _qrCodeService.GenerateQRCode(qrContent);
            Console.WriteLine($"QR code generated, size: {qrImageBytes.Length} bytes");

            // ==== Save QR to File ====
            string folderPath = Path.Combine(Directory.GetCurrentDirectory(), "GeneratedQRs");
            if (!Directory.Exists(folderPath))
                Directory.CreateDirectory(folderPath);

            string filePath = Path.Combine(folderPath, $"QR_User{userId}_Event{eventObj.Id}.png");
            await File.WriteAllBytesAsync(filePath, qrImageBytes);
            Console.WriteLine($"QR code saved to: {filePath}");

            // ==== Send Email with QR ====
            if (string.IsNullOrEmpty(user.Email))
            {
                Console.WriteLine($"User {userId} does not have a valid email address");
                throw new InvalidOperationException($"User {userId} does not have a valid email address");
            }

            Console.WriteLine($"Sending email to: {user.Email}");
            try
            {
                await _emailService.SendEmailWithAttachmentAsync(
                    toEmail: user.Email,
                    subject: $"Access QR for {eventObj.Title}",
                    content: $"Hello {user.Name ?? "User"},\n\nHere is your QR code to access \"{accessOption.Name}\" for the event \"{eventObj.Title}\".",
                    attachment: qrImageBytes,
                    filename: $"QR_User{userId}_Event{eventObj.Id}.png"
                );
                Console.WriteLine("Email sent successfully");
            }
            catch (Exception emailEx)
            {
                Console.WriteLine($"Failed to send email: {emailEx.Message}");
                // Don't throw here - the access option was assigned successfully
                // The user can still be notified via UI that the assignment was successful
                // but email failed
            }

            Console.WriteLine("AssignAccessOptionToUserAsync completed successfully");
            return true;
        }

    }
}
