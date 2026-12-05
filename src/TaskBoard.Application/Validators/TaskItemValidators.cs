using FluentValidation;
using TaskBoard.Application.Models.TaskItems;

namespace TaskBoard.Application.Validators;

public class CreateTaskItemValidator : AbstractValidator<CreateTaskItemModel>
{
    public CreateTaskItemValidator()
    {
        RuleFor(x => x.BoardId).NotEmpty();
        RuleFor(x => x.Title).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Description).MaximumLength(500);
        RuleFor(x => x.Priority).IsInEnum();
    }
}

public class UpdateTaskItemValidator : AbstractValidator<UpdateTaskItemModel>
{
    public UpdateTaskItemValidator()
    {
        RuleFor(x => x.Title).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Description).MaximumLength(500);
        RuleFor(x => x.Status).IsInEnum();
        RuleFor(x => x.Priority).IsInEnum();
    }
}