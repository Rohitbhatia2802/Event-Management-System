namespace Event_Management_System.Services.Interface
{
    public interface IEmailService
    {
        Task SendEmailWithAttachmentAsync(string toEmail, string subject, string content, byte[] attachment, string filename);
    }
}
