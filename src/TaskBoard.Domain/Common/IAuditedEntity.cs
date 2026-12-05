namespace TaskBoard.Domain.Common
{
    public interface IAuditedEntity
    {
        string? CreatedBy {  get; set; }
        DateTime CreatedOn {  get; set; }
        string? UpdatedBy {  get; set; }
        DateTime? UpdatedOn { get; set; }
    }
}
