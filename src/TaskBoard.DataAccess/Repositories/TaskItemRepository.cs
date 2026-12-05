using Microsoft.EntityFrameworkCore;
using TaskBoard.DataAccess.Persistence;
using TaskBoard.Domain.Entities;

namespace TaskBoard.DataAccess.Repositories;

public class TaskItemRepository : BaseRepository<TaskItem>, ITaskItemRepository
{
    public TaskItemRepository(AppDbContext context) : base(context) { }

    public async Task<TaskItem?> GetByIdWithBoardAsync(Guid id)
        => await DbSet
            .Include(t => t.Board)
            .FirstOrDefaultAsync(t => t.Id == id);
}