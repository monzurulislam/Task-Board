using TaskBoard.Domain.Entities;

namespace TaskBoard.DataAccess.Repositories;

public interface IBoardRepository : IBaseRepository<Board>
{
    Task<Board?> GetByIdWithTasksAsync(Guid id);
    Task<List<Board>> GetByOwnerIdAsync(string ownerId);
}