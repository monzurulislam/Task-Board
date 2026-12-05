using Mapster;
using TaskBoard.Application.Common;
using TaskBoard.Application.Exceptions;
using TaskBoard.Application.Models.Boards;
using TaskBoard.Application.Models.TaskItems;
using TaskBoard.DataAccess.Repositories;
using TaskBoard.Domain.Entities;
using TaskBoard.Domain.Interfaces;

namespace TaskBoard.Application.Services;

public class BoardService : IBoardService
{
    private readonly IBoardRepository _boardRepository;
    private readonly ICurrentUserService _currentUserService;

    public BoardService(
        IBoardRepository boardRepository,
        ICurrentUserService currentUserService)
    {
        _boardRepository = boardRepository;
        _currentUserService = currentUserService;
    }

    private string GetRequiredUserId()
        => _currentUserService.GetUserId()
           ?? throw new UnauthorizedException("User is not authenticated.");

    public async Task<List<BoardResponseModel>> GetMyBoardsAsync()
    {
        var userId = GetRequiredUserId();
        var boards = await _boardRepository.GetByOwnerIdAsync(userId);
        return boards.Adapt<List<BoardResponseModel>>();
    }

    public async Task<List<TaskItemResponseModel>> GetBoardTasksAsync(Guid boardId)
    {
        var userId = GetRequiredUserId();
        var board = await _boardRepository.GetByIdWithTasksAsync(boardId)
            ?? throw new NotFoundException($"Board '{boardId}' was not found.");

        if (board.OwnerId != userId)
            throw new UnauthorizedException("You do not have access to this board.");

        return board.TaskItems
            .OrderByDescending(t => t.CreatedOn)
            .Adapt<List<TaskItemResponseModel>>();
    }

    public async Task<IdResponseModel> CreateAsync(CreateBoardModel model)
    {
        var userId = GetRequiredUserId();
        var board = model.Adapt<Board>();
        board.OwnerId = userId;

        var created = await _boardRepository.AddAsync(board);
        return new IdResponseModel { Id = created.Id };
    }

    public async Task UpdateAsync(Guid id, UpdateBoardModel model)
    {
        var userId = GetRequiredUserId();
        var board = await _boardRepository.GetByIdAsync(id)
            ?? throw new NotFoundException($"Board '{id}' was not found.");

        if (board.OwnerId != userId)
            throw new UnauthorizedException("You do not have access to this board.");

        board.Title = model.Title;
        board.Description = model.Description;

        await _boardRepository.UpdateAsync(board);
    }

    public async Task DeleteAsync(Guid id)
    {
        var userId = GetRequiredUserId();
        var board = await _boardRepository.GetByIdAsync(id)
            ?? throw new NotFoundException($"Board '{id}' was not found.");

        if (board.OwnerId != userId)
            throw new UnauthorizedException("You do not have access to this board.");

        await _boardRepository.DeleteAsync(board);
    }
}