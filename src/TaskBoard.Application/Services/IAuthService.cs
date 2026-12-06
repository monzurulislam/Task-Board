using TaskBoard.Application.Models.Auth;

namespace TaskBoard.Application.Services;

public interface IAuthService
{
    Task<string> RegisterAsync(RegisterUserModel model);
    Task<LoginResponseModel> LoginAsync(LoginUserModel model);
    Task ChangePasswordAsync(ChangePasswordModel model);
    Task<string> UpdateProfileImageAsync(string imageUrl);
}