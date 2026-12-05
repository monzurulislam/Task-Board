using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskBoard.Application.Common;
using TaskBoard.Application.Models.TaskItems;
using TaskBoard.Application.Services;

namespace TaskBoard.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class TaskItemsController : ControllerBase
{
    private readonly ITaskItemService _taskService;

    public TaskItemsController(ITaskItemService taskService)
    {
        _taskService = taskService;
    }

    [HttpPost]
    public async Task<ActionResult<ApiResponse<IdResponseModel>>> Create(CreateTaskItemModel model)
    {
        var result = await _taskService.CreateAsync(model);
        return Ok(ApiResponse<IdResponseModel>.Success(result));
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<string>>> Update(Guid id, UpdateTaskItemModel model)
    {
        await _taskService.UpdateAsync(id, model);
        return Ok(ApiResponse<string>.Success("Task updated."));
    }

    [HttpPatch("{id:guid}/status")]
    public async Task<ActionResult<ApiResponse<string>>> UpdateStatus(Guid id, UpdateTaskStatusModel model)
    {
        await _taskService.UpdateStatusAsync(id, model);
        return Ok(ApiResponse<string>.Success("Task status updated."));
    }

    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<ApiResponse<string>>> Delete(Guid id)
    {
        await _taskService.DeleteAsync(id);
        return Ok(ApiResponse<string>.Success("Task deleted."));
    }
}