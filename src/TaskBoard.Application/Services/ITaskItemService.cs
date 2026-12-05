using TaskBoard.Application.Common;
using TaskBoard.Application.Models.TaskItems;

namespace TaskBoard.Application.Services;

public interface ITaskItemService
{
    Task<IdResponseModel> CreateAsync(CreateTaskItemModel model);
    Task UpdateAsync(Guid id, UpdateTaskItemModel model);
    Task UpdateStatusAsync(Guid id, UpdateTaskStatusModel model);
    Task DeleteAsync(Guid id);
}