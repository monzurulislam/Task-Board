Tech stack (.NET 9, EF Core + SQL Server, Angular 19)
How to run backend (Update-Database or dotnet run — auto-migrates and seeds admin / Admin123!)
How to build frontend (cd frontend && npm install && npx ng build)
1. Generate the Migration (First Time)
powershell
Add-Migration InitialCreate -Project TaskBoard.DataAccess -StartupProject TaskBoard.API -OutputDir Persistence\Migrations

(Creates Persistence\Migrations\ and generates the C# blueprint from your Entities + Configurations.)

2. Create / Update the Tables in SQL Server
powershell
Update-Database -Project TaskBoard.DataAccess -StartupProject TaskBoard.API

(Runs the pending migration against SQL Server so TaskBoardDb and its tables appear in SSMS.)

3. Later, When You Add/Edit a Column in Any Entity

Change the name InitialCreate to describe what you changed:

powershell
Add-Migration AddIssuePriority -Project TaskBoard.DataAccess -StartupProject TaskBoard.API -OutputDir Persistence\Migrations

Then apply it:

powershell
Update-Database -Project TaskBoard.DataAccess -StartupProject TaskBoard.API

Bonus Handy Commands (for mistakes during your interview)
Undo the last Add-Migration (if you haven't run Update-Database yet):
powershell
Remove-Migration -Project TaskBoard.DataAccess -StartupProject TaskBoard.API
Roll back SQL Server to an earlier migration (or 0 to wipe all migration tables):
powershell
Update-Database -Migration 0 -Project TaskBoard.DataAccess -StartupProject TaskBoard.API





Step 2: Create All Empty Folders First (No Code Yet!)

Create this exact skeleton in Solution Explorer so you can see the whole map before writing a single line of code:

text
src/
├── AppName.Domain/
│   ├── Common/               (BaseEntity, IAuditedEntity)
│   ├── Entities/             (Your tables: e.g. Product, Order)
│   ├── Enums/                (Status, Priority, Role, etc.)
│   ├── Exceptions/           (EntityNotFoundException)
│   └── Interfaces/           (ICurrentUserService)
│
├── AppName.DataAccess/
│   ├── Identity/             (AppUser : IdentityUser)
│   ├── Persistence/
│   │   ├── Configurations/   (Fluent API: table names, max lengths, FKs)
│   │   └── Migrations/       (Auto-created by EF Core)
│   └── Repositories/         (IBaseRepository, BaseRepository, Entity repos)
│
├── AppName.Application/
│   ├── Common/               (ApiResponse<T>, IdResponseModel)
│   ├── Exceptions/           (BadRequest, NotFound, Unauthorized)
│   ├── Helpers/              (JwtHelper)
│   ├── Models/               (DTOs grouped by feature: Auth/, Orders/, etc.)
│   ├── Services/             (Business logic + ownership checks)
│   └── Validators/           (FluentValidation rules for Create/Update DTOs)
│
└── AppName.API/
    ├── Controllers/          (AuthController, FeatureControllers)
    ├── Filters/              (ValidateModelAttribute)
    ├── Middleware/           (ExceptionHandlingMiddleware, PerformanceMiddleware)
    └── Services/             (CurrentUserService)
	
Step 3: Connect SQL Server & Create Database
NuGet Packages:
DataAccess: Microsoft.EntityFrameworkCore.SqlServer, Microsoft.EntityFrameworkCore.Tools, 
Microsoft.AspNetCore.Identity.EntityFrameworkCore (+ <FrameworkReference Include="Microsoft.AspNetCore.App" /> in .csproj)

API: Microsoft.EntityFrameworkCore.Design
Domain: Create BaseEntity, IAuditedEntity, your Entities/, and ICurrentUserService.
DataAccess: Create:
Identity/AppUser.cs
Persistence/AppDbContext.cs
Persistence/Configurations/*.cs
DataAccessDependencyInjection.cs (UseSqlServer + AddIdentity)
Connection String (AppName.API/appsettings.Development.json):
json
"ConnectionStrings": {
  "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=AppNameDb;Trusted_Connection=True;TrustServerCertificate=True;"
}
Create DB in SSMS (Package Manager Console → Default project: AppName.DataAccess):
powershell
Add-Migration InitialCreate -OutputDir Persistence\Migrations
Update-Database
(Check SSMS → Databases → AppNameDb → Tables exist!)

Step 4: Write the APIs (Application → API) & Test in Swagger
NuGet Packages:
Application: FluentValidation, FluentValidation.AspNetCore, Mapster, System.IdentityModel.Tokens.Jwt
API: Microsoft.AspNetCore.Authentication.JwtBearer, Swashbuckle.AspNetCore (v8.x for .NET 9)
In Application:
Common/ApiResponse.cs
Models/<Feature>/ (Create...Model, Update...Model, ...ResponseModel)
Validators/<Feature>Validators.cs
Services/I<Feature>Service.cs & <Feature>Service.cs
ApplicationDependencyInjection.cs
In API:
Services/CurrentUserService.cs
Middleware/ExceptionHandlingMiddleware.cs
Filters/ValidateModelAttribute.cs
ApiDependencyInjection.cs (JWT + Swagger Bearer + CORS)
Controllers/<Feature>Controller.cs
Program.cs (wire AddDataAccess().AddApplication().AddApi() + middleware pipeline)
Press F5 → open /swagger and verify every endpoint returns { "succeeded": true, "data": ..., "errors": [] }!


1. First-Time Setup (once per laptop)
powershell
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
2. Initialize Repo & .gitignore (do this BEFORE your first git add!)
powershell
git init
dotnet new gitignore 
# .NET / Visual Studio
bin/
obj/
.vs/
*.user

# Frontend (Angular / Node)
node_modules/
dist/
.angular/

# Compiled Angular output inside API
src/TaskBoard.API/wwwroot/

(Why dotnet new gitignore? It hides bin/, obj/, and .vs/ folders so you don't push thousands of build files to GitHub.)

3. Save a Checkpoint (after every phase)
powershell
git status
git add .
git commit -m "Phase 3: Add DataAccess and initial migration"
4. Push to GitHub (first time)
powershell
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main

(After the first push, next time you just run git push.)

5. Branches & Syncing (common in team/interview tasks)
powershell
git checkout -b feature/login    # Create & switch to a new branch
git checkout main                # Switch back to main
git pull origin main             # Download latest changes from GitHub