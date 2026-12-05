using TaskStatus = TaskBoard.Domain.Enums.TaskStatus;

namespace TaskBoard.Application.Models.TaskItems;

public class UpdateTaskStatusModel
{
    public TaskStatus Status { get; set; }
}