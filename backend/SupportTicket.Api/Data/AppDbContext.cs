using Microsoft.EntityFrameworkCore;
using SupportTicket.Api.Entities;

namespace SupportTicket.Api.Data
{
    public class AppDbContext : DbContext
    {
        private readonly ICurrentTenantService _currentTenantService;

        public AppDbContext(DbContextOptions<AppDbContext> options, ICurrentTenantService currentTenantService) : base(options)
        {
            _currentTenantService = currentTenantService;
        }

        public DbSet<Tenant> Tenants => Set<Entities.Tenant>();
        public DbSet<Entities.Ticket> Tickets => Set<Entities.Ticket>();
        public DbSet<Entities.User> Users => Set<Entities.User>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            // Configure the relationships and constraints
            // 租户表配置
            modelBuilder.Entity<Tenant>(entity =>
            {
                entity.Property(e => e.Name).IsRequired().HasMaxLength(120);
            });

            // 用户表配置与唯一邮箱索引
            modelBuilder.Entity<User>(entity =>
            {
                entity.Property(e => e.Email).IsRequired().HasMaxLength(160);
                entity.HasIndex(e => e.Email).IsUnique();
                entity.Property(e => e.Role).IsRequired().HasMaxLength(32);

                entity.HasOne(e => e.Tenant)
                      .WithMany(t => t.Users)
                      .HasForeignKey(e => e.TenantId)
                      .OnDelete(DeleteBehavior.Restrict);
            });

            // 工单表配置与多租户全局查询过滤器
            modelBuilder.Entity<Ticket>(entity =>
            {
                entity.Property(e => e.Title).IsRequired().HasMaxLength(200);
                entity.Property(e => e.Description).IsRequired().HasMaxLength(2000);
                entity.HasIndex(e => new { e.TenantId, e.Status });

                entity.HasOne(e => e.Tenant)
                      .WithMany(t => t.Tickets)
                      .HasForeignKey(e => e.TenantId)
                      .OnDelete(DeleteBehavior.Restrict);

                // 当 CurrentTenantService.TenantId 有值时，自动过滤出本租户工单
                entity.HasQueryFilter(e =>
                    !_currentTenantService.TenantId.HasValue ||
                    e.TenantId == _currentTenantService.TenantId.Value);
            });
        }
    }
}
