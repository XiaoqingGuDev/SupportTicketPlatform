using System.Security.Claims;

namespace SupportTicket.Api.Data
{
    public interface ICurrentTenantService
    {
        public int? TenantId { get; }        
    }

    public class HttpContextCurrentTenantService : ICurrentTenantService
    {
        private readonly IHttpContextAccessor _httpContextAccessor;

        public HttpContextCurrentTenantService(IHttpContextAccessor httpContextAccessor)
        {
            _httpContextAccessor = httpContextAccessor;
        }

        public int? TenantId
        {
            get
            {
                string? claimValue = _httpContextAccessor.HttpContext?.User?.FindFirstValue("tenant_id");
                if (int.TryParse(claimValue, out int tenantId))
                {
                    return tenantId;
                }
                return null;
            }
        }
    }
}
