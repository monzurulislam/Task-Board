using FluentValidation;
using TaskBoard.Application.Models.Boards;

namespace TaskBoard.Application.Validators;

public class CreateBoardValidator : AbstractValidator<CreateBoardModel>
{
    public CreateBoardValidator()
    {
        RuleFor(x => x.Title).NotEmpty().MaximumLength(80);
        RuleFor(x => x.Description).MaximumLength(500);
    }
}

public class UpdateBoardValidator : AbstractValidator<UpdateBoardModel>
{
    public UpdateBoardValidator()
    {
        RuleFor(x => x.Title).NotEmpty().MaximumLength(80);
        RuleFor(x => x.Description).MaximumLength(500);
    }
}