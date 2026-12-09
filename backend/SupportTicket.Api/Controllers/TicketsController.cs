using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SupportTicket.Api.Data;
using SupportTicket.Api.DTOs;
using SupportTicket.Api.Entities;

namespace SupportTicket.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class TicketsController : ControllerBase
    {
        private readonly AppDbContext _dbContext;
        private readonly ICurrentTenantService _currentTenantService;

        public TicketsController(AppDbContext dbContext, ICurrentTenantService currentTenantService)
        {
            _dbContext = dbContext;
            _currentTenantService = currentTenantService;
        }

        [HttpGet]
        public async Task<ActionResult<PagedTicketResponseDto>> GetTickets(
            [FromBody] TicketStatus? status,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10)
        {
            var tenantId = _currentTenantService.TenantId;
            if (!tenantId.HasValue)
            {
                return Forbid();
            }

            page = page < 1 ? 1 : page;
            pageSize = pageSize < 1 ? 10 : Math.Min(pageSize, 50);

            IQueryable<Ticket> query = _dbContext.Tickets.AsNoTracking();

            if (status.HasValue)
            {
                query = query.Where(t => t.Status == status.Value);
            }

            int totalCount = await query.CountAsync();

            var tickets = await query
                .OrderByDescending(t => t.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(t => new TicketDto
                {
                    Id = t.Id,
                    TenantId = t.TenantId,
                    Title = t.Title,
                    Description = t.Description,
                    Status = t.Status,
                    Priority = t.Priority,
                    CreatedAt = t.CreatedAt,
                    DueAt = t.DueAt
                })                
                .ToListAsync();

            return Ok(new PagedTicketResponseDto
            {
                Items = tickets,
                TotalCount = totalCount,
                Page = page,
                PageSize = pageSize
            });
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<TicketDto>> GetTicketById(int id)
        {
            var tenantId = _currentTenantService.TenantId;
            if (!tenantId.HasValue)
            {
                return Forbid();
            }

            var ticket = await _dbContext.Tickets
                .AsNoTracking()
                .Where(t => t.Id == id && t.TenantId == tenantId.Value)
                .Select(t => new TicketDto
                {
                    Id = t.Id,
                    TenantId = t.TenantId,
                    Title = t.Title,
                    Description = t.Description,
                    Status = t.Status,
                    Priority = t.Priority,
                    CreatedAt = t.CreatedAt,
                    DueAt = t.DueAt
                })
                .FirstOrDefaultAsync();

            if (ticket == null)
            {
                return NotFound();
            }

            return Ok(ticket);
        }

        [HttpPost]
        public async Task<ActionResult<TicketDto>> CreateTicket([FromBody] CreateTicketRequestDto request)
        {
            var tenantId = _currentTenantService.TenantId;
            if (!tenantId.HasValue)
            {
                return Forbid();
            }

            if (string.IsNullOrWhiteSpace(request.Title))
            {
                return BadRequest("Title is required.");
            }

            var ticket = new Ticket
            {
                TenantId = tenantId.Value,
                Title = request.Title,
                Description = request.Description,
                Status = TicketStatus.Open,
                Priority = request.Priority,
                CreatedAt = DateTime.UtcNow
            };

            _dbContext.Tickets.Add(ticket);
            await _dbContext.SaveChangesAsync();

            return CreatedAtAction(nameof(GetTickets), new { id = ticket.Id }, new TicketDto
            {
                Id = ticket.Id,
                TenantId = ticket.TenantId,
                Title = ticket.Title,
                Description = ticket.Description,
                Status = ticket.Status,
                Priority = ticket.Priority,
                CreatedAt = ticket.CreatedAt,
                DueAt = ticket.DueAt
            });
        }

        [HttpPatch("{id:int}/status")]
        public async Task<ActionResult<TicketDto>> UpdateTicketStatus(int id, [FromBody] UpdateTicketRequestDto request)
        {
            var tenantId = _currentTenantService.TenantId;
            if (!tenantId.HasValue)
            {
                return Forbid();
            }

            // 枚举绑定不会拒绝未定义的数值（如 99），需显式校验
            if (!Enum.IsDefined(typeof(TicketStatus), request.Status))
            {
                return BadRequest($"Invalid status value: {(int)request.Status}.");
            }

            // 与 GetTicketById 保持一致：除全局查询过滤器外，再显式限定 TenantId
            var ticket = await _dbContext.Tickets
                .FirstOrDefaultAsync(t => t.Id == id && t.TenantId == tenantId.Value);
            if (ticket == null)
            {
                return NotFound();
            }

            if (!IsValidStatusTransition(ticket.Status, request.Status))
            {
                return BadRequest($"Invalid status transition from {ticket.Status} to {request.Status}.");
            }

            ticket.Status = request.Status;
            await _dbContext.SaveChangesAsync();

            return Ok(new TicketDto
            {
                Id = ticket.Id,
                TenantId = ticket.TenantId,
                Title = ticket.Title,
                Description = ticket.Description,
                Status = ticket.Status,
                Priority = ticket.Priority,
                CreatedAt = ticket.CreatedAt,
                DueAt = ticket.DueAt
            });
        }

        // 合法状态流转表（前端 ticket.models.ts 中的 ALLOWED_STATUS_TRANSITIONS 需与此保持一致）
        private static readonly Dictionary<TicketStatus, TicketStatus[]> AllowedTransitions = new()
        {
            [TicketStatus.Open]       = new[] { TicketStatus.InProgress, TicketStatus.Resolved, TicketStatus.Closed },
            [TicketStatus.InProgress] = new[] { TicketStatus.Open, TicketStatus.Resolved, TicketStatus.Closed },
            [TicketStatus.Resolved]   = new[] { TicketStatus.InProgress, TicketStatus.Closed },
            [TicketStatus.Closed]     = new[] { TicketStatus.Open }
        };

        private static bool IsValidStatusTransition(TicketStatus currentStatus, TicketStatus nextStatus)
        {
            // 同状态视为幂等的空操作
            if (currentStatus == nextStatus)
            {
                return true;
            }

            return AllowedTransitions.TryGetValue(currentStatus, out TicketStatus[]? allowed)
                && allowed.Contains(nextStatus);
        }
    }
}
