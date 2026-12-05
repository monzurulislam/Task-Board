using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using TaskBoard.DataAccess.Identity;

namespace TaskBoard.DataAccess.Persistence;

public static class DatabaseMigrator
{
    public static async Task MigrateAsync(IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        await context.Database.MigrateAsync();

        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<AppUser>>();
        if (await userManager.FindByNameAsync("admin") is null)
        {
            var admin = new AppUser
            {
                UserName = "admin",
                Email = "admin@taskboard.local",
                FullName = "Admin User",
                EmailConfirmed = true
            };
            await userManager.CreateAsync(admin, "Admin123!");
        }
    }
}