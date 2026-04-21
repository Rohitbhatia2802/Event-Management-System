using Event_Management_System.Services.Interface;
using SendGrid;
using SendGrid.Helpers.Mail;

public class EmailService : IEmailService
{
    private readonly string _sendGridApiKey;
    private readonly string _senderEmail;
    private readonly string _senderName;

    public EmailService(IConfiguration configuration)
    {
        _sendGridApiKey = configuration["SendGrid:ApiKey"] ?? throw new ArgumentNullException(nameof(configuration), "SendGrid:ApiKey is not configured");
        _senderEmail = configuration["SendGrid:SenderEmail"] ?? throw new ArgumentNullException(nameof(configuration), "SendGrid:SenderEmail is not configured");
        _senderName = configuration["SendGrid:SenderName"] ?? throw new ArgumentNullException(nameof(configuration), "SendGrid:SenderName is not configured");
    }

    public async Task SendEmailWithAttachmentAsync(string toEmail, string subject, string content, byte[] attachment, string filename)
    {
        var client = new SendGridClient(_sendGridApiKey);
        var from = new EmailAddress(_senderEmail, _senderName);
        var to = new EmailAddress(toEmail);
        var msg = MailHelper.CreateSingleEmail(from, to, subject, content, content);

        msg.AddAttachment(filename, Convert.ToBase64String(attachment));

        var response = await client.SendEmailAsync(msg);
        if (!response.IsSuccessStatusCode)
        {
            throw new Exception("Failed to send email: " + response.StatusCode);
        }
    }   //Retry policy
}
