// AuthService.cs
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using TaskBoard.Application.Exceptions;
using TaskBoard.Application.Helpers;
using TaskBoard.Application.Models.Auth;
using TaskBoard.DataAccess.Identity;
using TaskBoard.Domain.Interfaces;

namespace TaskBoard.Application.Services;

public class AuthService : IAuthService
{
    private readonly UserManager<AppUser> _userManager;
    private readonly SignInManager<AppUser> _signInManager;
    private readonly ICurrentUserService _currentUserService;
    private readonly IConfiguration _configuration;

    public AuthService(
        UserManager<AppUser> userManager,
        SignInManager<AppUser> signInManager,
        ICurrentUserService currentUserService,
        IConfiguration configuration)
    {
        _userManager = userManager;
        _signInManager = signInManager;
        _currentUserService = currentUserService;
        _configuration = configuration;
    }

    public async Task<string> RegisterAsync(RegisterUserModel model)
    {
        var user = new AppUser
        {
            FullName = model.FullName,
            UserName = model.UserName,
            Email = model.Email,
            EmailConfirmed = true
        };

        var result = await _userManager.CreateAsync(user, model.Password);
        if (!result.Succeeded)
        {
            var errors = string.Join("; ", result.Errors.Select(e => e.Description));
            throw new BadRequestException(errors);
        }

        return user.Id;
    }

    public async Task<LoginResponseModel> LoginAsync(LoginUserModel model)
    {
        var user = await _userManager.FindByNameAsync(model.UserName);
        if (user is null)
            throw new UnauthorizedException("Invalid username or password.");

        var result = await _signInManager.CheckPasswordSignInAsync(user, model.Password, false);
        if (!result.Succeeded)
            throw new UnauthorizedException("Invalid username or password.");

        var (token, expiresAt) = JwtHelper.GenerateToken(user, _configuration);

        return new LoginResponseModel
        {
            Token = token,
            UserName = user.UserName ?? string.Empty,
            Email = user.Email ?? string.Empty,
            FullName = user.FullName,
            ProfileImageUrl = user.ProfileImageUrl,
            ExpiresAt = expiresAt
        };
    }

    public async Task ChangePasswordAsync(ChangePasswordModel model)
    {
        var userId = _currentUserService.GetUserId()
            ?? throw new UnauthorizedException("User is not authenticated.");

        var user = await _userManager.FindByIdAsync(userId)
            ?? throw new NotFoundException("User not found.");

        var result = await _userManager.ChangePasswordAsync(
            user, model.CurrentPassword, model.NewPassword);

        if (!result.Succeeded)
        {
            var errors = string.Join("; ", result.Errors.Select(e => e.Description));
            throw new BadRequestException(errors);
        }
    }

    public async Task<string> UpdateProfileImageAsync(string imageUrl)
    {
        var userId = _currentUserService.GetUserId()
            ?? throw new UnauthorizedException("User is not authenticated.");

        var user = await _userManager.FindByIdAsync(userId)
            ?? throw new NotFoundException("User not found.");

        user.ProfileImageUrl = imageUrl;
        var result = await _userManager.UpdateAsync(user);

        if (!result.Succeeded)
        {
            var errors = string.Join("; ", result.Errors.Select(e => e.Description));
            throw new BadRequestException(errors);
        }

        return imageUrl;
    }
}