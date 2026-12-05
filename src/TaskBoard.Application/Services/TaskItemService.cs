using Mapster;
using TaskBoard.Application.Common;
using TaskBoard.Application.Exceptions;
using TaskBoard.Application.Models.TaskItems;
using TaskBoard.DataAccess.Repositories;
using TaskBoard.Domain.Entities;
using TaskBoard.Domain.Interfaces;
using TaskStatus = TaskBoard.Domain.Enums.TaskStatus;

namespace TaskBoard.Application.Services;

public class TaskItemService : ITaskItemService
{
    private readonly ITaskItemRepository _taskRepository;
    private readonly IBoardRepository _boardRepository;
    private readonly ICurrentUserService _currentUserService;

    public TaskItemService(
        ITaskItemRepository taskRepository,
        IBoardRepository boardRepository,
        ICurrentUserService currentUserService)
    {
        _taskRepository = taskRepository;
        _boardRepository = boardRepository;
        _currentUserService = currentUserService;
    }

    private string GetRequiredUserId()
        => _currentUserService.GetUserId()
           ?? throw new UnauthorizedException("User is not authenticated.");

    public async Task<IdResponseModel> CreateAsync(CreateTaskItemModel model)
    {
        var userId = GetRequiredUserId();
        var board = await _boardRepository.GetByIdAsync(model.BoardId)
            ?? throw new NotFoundException($"Board '{model.BoardId}' was not found.");

        if (board.OwnerId != userId)
            throw new UnauthorizedException("You do not have access to this board.");

        var task = model.Adapt<TaskItem>();
        task.Status = TaskStatus.Todo;

        var created = await _taskRepository.AddAsync(task);
        return new IdResponseModel { Id = created.Id };
    }

    public async Task UpdateAsync(Guid id, UpdateTaskItemModel model)
    {
        var userId = GetRequiredUserId();
        var task = await _taskRepository.GetByIdWithBoardAsync(id)
            ?? throw new NotFoundException($"Task '{id}' was not found.");

        if (task.Board.OwnerId != userId)
            throw new UnauthorizedException("You do not have access to this task.");

        task.Title = model.Title;
        task.Description = model.Description;
        task.Status = model.Status;
        task.Priority = model.Priority;
        task.DueDate = model.DueDate;

        await _taskRepository.UpdateAsync(task);
    }

    public async Task UpdateStatusAsync(Guid id, UpdateTaskStatusModel model)
    {
        var userId = GetRequiredUserId();
        var task = await _taskRepository.GetByIdWithBoardAsync(id)
            ?? throw new NotFoundException($"Task '{id}' was not found.");

        if (task.Board.OwnerId != userId)
            throw new UnauthorizedException("You do not have access to this task.");

        task.Status = model.Status;
        await _taskRepository.UpdateAsync(task);
    }

    public async Task DeleteAsync(Guid id)
    {
        var userId = GetRequiredUserId();
        var task = await _taskRepository.GetByIdWithBoardAsync(id)
            ?? throw new NotFoundException($"Task '{id}' was not found.");

        if (task.Board.OwnerId != userId)
            throw new UnauthorizedException("You do not have access to this task.");

        await _taskRepository.DeleteAsync(task);
    }
}