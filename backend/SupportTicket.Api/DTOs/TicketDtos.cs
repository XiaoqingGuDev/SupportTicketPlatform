using SupportTicket.Api.Entities;

namespace SupportTicket.Api.DTOs
{
    public class TicketDto
    {
        public int Id { get; set; }
        public int TenantId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public TicketStatus Status { get; set; }
        public TicketPriority Priority { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? DueAt { get; set; }
    }

    public class CreateTicketRequestDto
    {
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public TicketPriority Priority { get; set; }
        public DateTime? DueAt { get; set; }
    }

    public class UpdateTicketRequestDto
    {
        public TicketStatus Status { get; set; }
    }

    public class PagedTicketResponseDto
    {
        public List<TicketDto> Items { get; set; } = new List<TicketDto>();
        public int TotalCount { get; set; }
        public int Page { get; set; }
        public int PageSize { get; set; }
    }
}
