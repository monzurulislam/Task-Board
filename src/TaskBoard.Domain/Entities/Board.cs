using TaskBoard.Domain.Common;

namespace TaskBoard.Domain.Entities
{
    public class Board : BaseEntity, IAuditedEntity
    {
        public string Title { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string OwnerId { get; set; }=string.Empty;

        public string? CreatedBy { get; set; }
        public DateTime CreatedOn { get; set; }
        public string? UpdatedBy { get; set; }
        public DateTime? UpdatedOn { get; set; }

        public ICollection<TaskItem> TaskItems { get; set; } = new List<TaskItem>();
    }
}
