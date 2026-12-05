using TaskBoard.Domain.Enums;

namespace TaskBoard.Application.Models.TaskItems;

public class CreateTaskItemModel
{
    public Guid BoardId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public TaskPriority Priority { get; set; } = TaskPriority.Medium;
    public DateTime? DueDate { get; set; }
}