using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using TaskBoard.DataAccess.Identity;

namespace TaskBoard.Application.Helpers;

public static class JwtHelper
{
    public static (string Token, DateTime ExpiresAt) GenerateToken(
        AppUser user,
        IConfiguration configuration)
    {
        var secretKey = configuration["JwtConfiguration:SecretKey"]
            ?? throw new InvalidOperationException("JwtConfiguration:SecretKey is missing.");

        var expiryDays = int.TryParse(configuration["JwtConfiguration:ExpiryDays"], out var days)
            ? days
            : 7;

        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, user.Id),
            new(ClaimTypes.Name, user.UserName ?? string.Empty),
            new(ClaimTypes.Email, user.Email ?? string.Empty)
        };

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var expiresAt = DateTime.UtcNow.AddDays(expiryDays);

        var token = new JwtSecurityToken(
            claims: claims,
            expires: expiresAt,
            signingCredentials: credentials);

        return (new JwtSecurityTokenHandler().WriteToken(token), expiresAt);
    }
}