using TaskBoard.Domain.Entities;

namespace TaskBoard.DataAccess.Repositories;

public interface ITaskItemRepository : IBaseRepository<TaskItem>
{
    Task<TaskItem?> GetByIdWithBoardAsync(Guid id);
}