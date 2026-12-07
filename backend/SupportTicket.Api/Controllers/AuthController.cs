using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using SupportTicket.Api.Data;
using SupportTicket.Api.DTOs;
using SupportTicket.Api.Entities;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace SupportTicket.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _dbContext;
        private readonly IConfiguration _configuration;

        public AuthController(AppDbContext dbContext, IConfiguration configuration)
        {
            _dbContext = dbContext;
            _configuration = configuration;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequestDto request)
        {
            if (string.IsNullOrEmpty(request.Email) || string.IsNullOrEmpty(request.Password))
            {
                return BadRequest("Email and password are required.");
            }

            string normalizedEmail = request.Email.ToLower();

            var user = await _dbContext.Users
                .IgnoreQueryFilters()
                .Include(u => u.Tenant)
                .FirstOrDefaultAsync(u => u.Email.ToLower() == normalizedEmail);

            if(user == null || !PasswordHelper.VerifyPassword(request.Password, user.Password))
            {
                return Unauthorized("Invalid email or password.");
            }

            string token = GenerateJwtToken(user.Id,user.Email,user.Role, user.TenantId);
            return Ok(new LoginResponseDto
            {
                Token = token,
                Email = user.Email,
                Role = user.Role,
                TenantId = user.TenantId,
                TenantName = user.Tenant?.Name ?? string.Empty
            });
        }

        private string GenerateJwtToken(int userId, string email, string role, int tenantId)
        {
            string key = _configuration["Jwt:Key"] ?? throw new InvalidOperationException("JWT Key is missing.");
            string issuer = _configuration["Jwt:Issuer"] ?? "SupportTicket.Api";
            string audience = _configuration["Jwt:Audience"] ?? "SupportTicket.Client";

            var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key));
            var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

            var claims = new List<Claim>
            {
                new Claim(JwtRegisteredClaimNames.Sub, userId.ToString()),
                new Claim(JwtRegisteredClaimNames.Email, email),
                new Claim(ClaimTypes.Role, role),
                new Claim("tenant_id", tenantId.ToString())
            };

            var tokenDescriptor = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claims,
                expires: DateTime.UtcNow.AddHours(8),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(tokenDescriptor);
        }
    }
}
