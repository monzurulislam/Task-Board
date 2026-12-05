using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskBoard.Application.Common;
using TaskBoard.Application.Models.Boards;
using TaskBoard.Application.Models.TaskItems;
using TaskBoard.Application.Services;

namespace TaskBoard.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class BoardsController : ControllerBase
{
    private readonly IBoardService _boardService;

    public BoardsController(IBoardService boardService)
    {
        _boardService = boardService;
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<List<BoardResponseModel>>>> GetAll()
    {
        var boards = await _boardService.GetMyBoardsAsync();
        return Ok(ApiResponse<List<BoardResponseModel>>.Success(boards));
    }

    [HttpGet("{id:guid}/tasks")]
    public async Task<ActionResult<ApiResponse<List<TaskItemResponseModel>>>> GetTasks(Guid id)
    {
        var tasks = await _boardService.GetBoardTasksAsync(id);
        return Ok(ApiResponse<List<TaskItemResponseModel>>.Success(tasks));
    }

    [HttpPost]
    public async Task<ActionResult<ApiResponse<IdResponseModel>>> Create(CreateBoardModel model)
    {
        var result = await _boardService.CreateAsync(model);
        return Ok(ApiResponse<IdResponseModel>.Success(result));
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<string>>> Update(Guid id, UpdateBoardModel model)
    {
        await _boardService.UpdateAsync(id, model);
        return Ok(ApiResponse<string>.Success("Board updated."));
    }

    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<ApiResponse<string>>> Delete(Guid id)
    {
        await _boardService.DeleteAsync(id);
        return Ok(ApiResponse<string>.Success("Board deleted."));
    }
}