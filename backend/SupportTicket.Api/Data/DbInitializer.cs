using SupportTicket.Api.Entities;
using System.Security.Cryptography;
using System.Text;

namespace SupportTicket.Api.Data
{

    public static class PasswordHelper
    {
        public static string HashPassword(string password)
        {
            // Implement a secure password hashing algorithm here (e.g., BCrypt, PBKDF2, Argon2)
            // For demonstration purposes, we'll use a simple hash (not recommended for production)
            using (var sha256 = System.Security.Cryptography.SHA256.Create())
            {
                var hashedBytes = SHA256.HashData(Encoding.UTF8.GetBytes(password));
                return Convert.ToHexString(hashedBytes);
            }
        }

        public static bool VerifyPassword(string password, string hashedPassword)
        {
            // Implement password verification logic here
            // For demonstration purposes, we'll use a simple comparison (not recommended for production)
            return string.Equals(HashPassword(password), hashedPassword, StringComparison.OrdinalIgnoreCase);
        }
    }

    public static class DbInitializer
    {
        public static void Initialize(AppDbContext context)
        {
            context.Database.EnsureCreated();
            // 如果已有租户数据，说明已初始化过，直接返回
            if (context.Tenants.Any())
            {
                return;
            }

            var tenantA = new Tenant { Name = "NordWerk GmbH" };
            var tenantB = new Tenant { Name = "HanseTech AG" };
            context.Tenants.AddRange(tenantA, tenantB);
            context.SaveChanges();

            context.Users.AddRange(
                new User
                {
                    TenantId = tenantA.Id,
                    Email = "admin@nordwerk.local",
                    Password = PasswordHelper.HashPassword("Admin123!"),
                    Role = "Admin"
                },
                new User
                {
                    TenantId = tenantB.Id,
                    Email = "agent@hansetech.local",
                    Password = PasswordHelper.HashPassword("Agent123!"),
                    Role = "Agent"
                }
            );
            context.SaveChanges();

            context.Tickets.AddRange(
                new Ticket
                {
                    TenantId = tenantA.Id,
                    Title = "Remote office user connection issues",
                    Description = "Remote office users experience 1-2 minute delays when reconnecting during peak hours.",
                    Status = TicketStatus.Open,
                    Priority = TicketPriority.High,
                    DueAt = DateTime.UtcNow.AddDays(2)
                },
                new Ticket
                {
                    TenantId = tenantA.Id,
                    Title = "New hire email account request",
                    Description = "Two new employees start next Monday and need basic office accounts provisioned.",
                    Status = TicketStatus.InProgress,
                    Priority = TicketPriority.Medium,
                    DueAt = DateTime.UtcNow.AddDays(5)
                },
                new Ticket
                {
                    TenantId = tenantB.Id,
                    Title = "Test environment database backup alert",
                    Description = "Nightly scheduled backup script returned a non-zero exit code.",
                    Status = TicketStatus.Open,
                    Priority = TicketPriority.High,
                    DueAt = DateTime.UtcNow.AddDays(1)
                }
            );
            context.SaveChanges();
        }
    }
}
