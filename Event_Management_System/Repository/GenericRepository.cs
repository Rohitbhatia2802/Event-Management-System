using Event_Management_System.Data;
using Event_Management_System.Models;
using Event_Management_System.Repository.Interface;
using Microsoft.EntityFrameworkCore;
using System.Reflection;

namespace Event_Management_System.Repository
{
    public class GenericRepository <T>: IGenericRepository<T> where T : BaseEntity
    {
        private readonly EventDbContext _context;
        private readonly DbSet<T> _dbSet;

        public GenericRepository(EventDbContext context)
        {
            _context = context;
            _dbSet = _context.Set<T>();
        }

        public async Task<IEnumerable<T>> GetAllAsync()
        {
            return await _dbSet.ToListAsync();
        }
        public async Task<T> GetByIdAsync(int id)
        {
            var entity = await _dbSet.FirstOrDefaultAsync(x => x.Id == id);

            //var entity = await _dbSet.FindAsync(id);
            if (entity == null)
                throw new KeyNotFoundException($"Entity with Id {id} not found.");
            return entity;
        }

        public async Task AddAsync(T entity)
        {
            await _dbSet.AddAsync(entity);
        }

        public void Update(T entity)
        {
            _dbSet.Update(entity);
        }

        public void Delete(T entity)
        {
            _dbSet.Remove(entity);
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}
