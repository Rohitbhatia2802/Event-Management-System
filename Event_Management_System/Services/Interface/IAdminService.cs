using Event_Management_System.DTO;


namespace Event_Management_System.Services.Interface
{
    public interface IAdminService
    {
        Task<EventViewDTO> CreateEventAsync(EventCreateDTO eventDto);
        Task<EventViewDTO> UpdateEventAsync(int adminId, int eventId, EventCreateDTO updatedDto);
        Task<bool> DeleteEventAsync(int adminId, int eventId);

        Task<ViewEventAccessOptionDTO> AddAccessOptionAsync (int adminId, int eventId, CreateEventAccessOptionDTO dto);
        Task<bool> RemoveAccessOptionAsync(int adminId, int accessOptionId);
    }
}
