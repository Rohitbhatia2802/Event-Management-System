namespace Event_Management_System.Services.Interface
{
    public interface IQRCodeService
    {
        byte[] GenerateQRCode(string content);
    }

}
