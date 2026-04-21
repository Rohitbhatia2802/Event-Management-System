
using AutoMapper;
using Event_Management_System.DTO;
using Event_Management_System.Models;

namespace Event_Management_System.Mapping
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            CreateMap<User, UserCreateDTO>().ReverseMap();
            CreateMap<User, UserViewDTO>();
           

            CreateMap<Events, EventCreateDTO>().ReverseMap();
            CreateMap<Events, EventViewDTO>();
            CreateMap<Events, EventUpdateDTO>().ReverseMap();

            
            CreateMap<EventAccessOption, CreateEventAccessOptionDTO>().ReverseMap();
            CreateMap<EventAccessOption, ViewEventAccessOptionDTO>();

            CreateMap<Events, EventViewDTO>()
               .ForMember(dest => dest.EventType, opt => opt.MapFrom(src => src.EventType.ToString()));

        }
    }
}