using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskBoard.Application.Common;
using TaskBoard.Application.Models.Auth;
using TaskBoard.Application.Services;

namespace TaskBoard.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("register")]
    public async Task<ActionResult<ApiResponse<string>>> Register(RegisterUserModel model)
    {
        var userId = await _authService.RegisterAsync(model);
        return Ok(ApiResponse<string>.Success(userId));
    }

    [HttpPost("login")]
    public async Task<ActionResult<ApiResponse<LoginResponseModel>>> Login(LoginUserModel model)
    {
        var result = await _authService.LoginAsync(model);
        return Ok(ApiResponse<LoginResponseModel>.Success(result));
    }

    [Authorize]
    [HttpPut("change-password")]
    public async Task<ActionResult<ApiResponse<string>>> ChangePassword(ChangePasswordModel model)
    {
        await _authService.ChangePasswordAsync(model);
        return Ok(ApiResponse<string>.Success("Password changed successfully."));
    }
}