namespace TaskBoard.Application.Models.Boards;

public class BoardResponseModel
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public DateTime CreatedOn { get; set; }
}