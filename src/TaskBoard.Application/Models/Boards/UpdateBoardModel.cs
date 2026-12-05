namespace TaskBoard.Application.Models.Boards;

public class UpdateBoardModel
{
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
}