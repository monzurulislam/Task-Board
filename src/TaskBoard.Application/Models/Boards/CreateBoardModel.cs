namespace TaskBoard.Application.Models.Boards;

public class CreateBoardModel
{
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
}