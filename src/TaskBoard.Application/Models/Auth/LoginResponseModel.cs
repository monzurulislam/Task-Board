namespace TaskBoard.Application.Models.Auth;

public class LoginResponseModel
{
    public string Token { get; set; } = string.Empty;
    public string UserName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? FullName { get; set; }
    public string? ProfileImageUrl { get; set; }
    public DateTime ExpiresAt { get; set; }
}