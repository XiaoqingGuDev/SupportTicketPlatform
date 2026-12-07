namespace SupportTicket.Api.Entities
{
    public class User
    {
        public int Id { get; set; }
        public int TenantId { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public string Password { get; set; } = string.Empty;
        public string Role { get; set; } = "Agent"; // Default role is "Agent
                                                    
        public Tenant? Tenant { get; set; } = null!;
    }
}
