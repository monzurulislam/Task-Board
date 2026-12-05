using Microsoft.EntityFrameworkCore;
using TaskBoard.DataAccess.Persistence;
using TaskBoard.Domain.Entities;

namespace TaskBoard.DataAccess.Repositories;

public class BoardRepository : BaseRepository<Board>, IBoardRepository
{
    public BoardRepository(AppDbContext context) : base(context) { }

    public async Task<Board?> GetByIdWithTasksAsync(Guid id)
        => await DbSet
            .Include(b => b.TaskItems)
            .FirstOrDefaultAsync(b => b.Id == id);

    public async Task<List<Board>> GetByOwnerIdAsync(string ownerId)
        => await DbSet
            .Where(b => b.OwnerId == ownerId)
            .OrderByDescending(b => b.CreatedOn)
            .ToListAsync();
}