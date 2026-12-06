using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskBoard.Application.Common;
using TaskBoard.Application.Exceptions;
using TaskBoard.Application.Models.Auth;
using TaskBoard.Application.Services;
using TaskBoard.Domain.Interfaces;

namespace TaskBoard.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;
    private readonly ICurrentUserService _currentUserService;
    private readonly IWebHostEnvironment _env;

    public AuthController(
        IAuthService authService,
        ICurrentUserService currentUserService,
        IWebHostEnvironment env)
    {
        _authService = authService;
        _currentUserService = currentUserService;
        _env = env;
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

    [Authorize]
    [HttpPost("upload-photo")]
    public async Task<ActionResult<ApiResponse<string>>> UploadPhoto(IFormFile file)
    {
        if (file is null || file.Length == 0)
            throw new BadRequestException("Please select an image file.");

        if (file.Length > 2 * 1024 * 1024)
            throw new BadRequestException("Image size must be 2 MB or less.");

        var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".webp" };
        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!allowedExtensions.Contains(extension))
            throw new BadRequestException("Only .jpg, .jpeg, .png, and .webp files are allowed.");

        var userId = _currentUserService.GetUserId()
            ?? throw new UnauthorizedException("User is not authenticated.");

        var avatarsFolder = Path.Combine(_env.ContentRootPath, "Uploads", "avatars");
        Directory.CreateDirectory(avatarsFolder);

        var fileName = $"{userId}_{Guid.NewGuid():N}{extension}";
        var filePath = Path.Combine(avatarsFolder, fileName);

        await using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        var imageUrl = $"/uploads/avatars/{fileName}";
        await _authService.UpdateProfileImageAsync(imageUrl);

        return Ok(ApiResponse<string>.Success(imageUrl));
    }
}