// IBoardService.cs
using TaskBoard.Application.Common;
using TaskBoard.Application.Models.Boards;
using TaskBoard.Application.Models.TaskItems;

namespace TaskBoard.Application.Services;

public interface IBoardService
{
    Task<List<BoardResponseModel>> GetMyBoardsAsync();
    Task<List<TaskItemResponseModel>> GetBoardTasksAsync(Guid boardId);
    Task<IdResponseModel> CreateAsync(CreateBoardModel model);
    Task UpdateAsync(Guid id, UpdateBoardModel model);
    Task DeleteAsync(Guid id);
}