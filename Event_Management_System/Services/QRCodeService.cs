using QRCoder;
using SkiaSharp;
using Event_Management_System.Services.Interface;

public class QRCodeService : IQRCodeService
{
    public byte[] GenerateQRCode(string content)
    {
        var generator = new QRCodeGenerator();
        var data = generator.CreateQrCode(content, QRCodeGenerator.ECCLevel.Q);
        var qrCode = new PngByteQRCode(data); // Uses SkiaSharp internally
        return qrCode.GetGraphic(20);
    }
}
