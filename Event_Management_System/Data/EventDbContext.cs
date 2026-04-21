using Event_Management_System.Models;
using Microsoft.EntityFrameworkCore;
using System.Data;

namespace Event_Management_System.Data
{
    public class EventDbContext : DbContext
    {
        public EventDbContext(DbContextOptions<EventDbContext> options) : base(options) { }

        public DbSet<User> Users { get; set; }
        public DbSet<Events> Events { get; set; }
        public DbSet<UserEventAccess> UserEventAccesses { get; set; }
        public DbSet<EventAccessOption> EventAccessOptions { get; set; }
        

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // === Events.CreatedByUser ===
            modelBuilder.Entity<Events>()
                .HasOne(e => e.CreatedByUser)
                .WithMany(u => u.CreatedEvents)
                .HasForeignKey(e => e.CreatedBy)
                .OnDelete(DeleteBehavior.Cascade);

            // === User ===
            modelBuilder.Entity<User>()
                .HasIndex(u => u.Email)
                .IsUnique();

            // === EventAccessOption ===
            modelBuilder.Entity<EventAccessOption>()
                .HasKey(ea => ea.Id);

            modelBuilder.Entity<EventAccessOption>()
                .HasOne(ea => ea.Event)
                .WithMany(e => e.AccessOptions)
                .HasForeignKey(ea => ea.EventId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<EventAccessOption>()
                .HasIndex(ea => new { ea.EventId, ea.Name }) // Unique per event
                .IsUnique();

            // === UserEventAccess ===
            modelBuilder.Entity<UserEventAccess>()
                .HasKey(ua => ua.Id); // Assuming Id is primary key

            modelBuilder.Entity<UserEventAccess>()
                .HasOne(ua => ua.User)
                .WithMany(u => u.UserEventAccesses)
                .HasForeignKey(ua => ua.UserId);

            modelBuilder.Entity<UserEventAccess>()
                .HasOne(ua => ua.AccessOption)
                .WithMany(ea => ea.UserEventAccesses)
                .HasForeignKey(ua => ua.AccessOptionId)
                .OnDelete(DeleteBehavior.Restrict);

           
        }
    }
}
