using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using SmartE_Commerce_Business.Contracts;
using SmartE_Commerce_Business.DTOS.Auth;

namespace SmartE_Commerce.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;
        private readonly IConfiguration _configuration;

        public AuthController(IAuthService authService, IConfiguration configuration)
        {
            _authService = authService;
            _configuration = configuration;
        }

        [AllowAnonymous]
        [EnableRateLimiting("auth")]
        [HttpPost("register")]
        public async Task<ActionResult<AuthSessionDto>> Register([FromBody] RegisterDTO dto)
        {
            if (!ModelState.IsValid)
            {
                return ValidationProblem(ModelState);
            }

            var result = await _authService.RegisterAsync(dto);
            if (result == null)
            {
                return BadRequest(new { message = "Email already registered" });
            }

            AppendAuthCookie(result.Token, result.ExpiresAt);
            return Ok(ToSessionDto(result));
        }

        [AllowAnonymous]
        [EnableRateLimiting("auth")]
        [HttpPost("login")]
        public async Task<ActionResult<AuthSessionDto>> Login([FromBody] LoginDTO dto)
        {
            if (!ModelState.IsValid)
            {
                return ValidationProblem(ModelState);
            }

            var result = await _authService.LoginAsync(dto);
            if (result == null)
            {
                return Unauthorized(new { message = "Invalid email or password" });
            }

            AppendAuthCookie(result.Token, result.ExpiresAt);
            return Ok(ToSessionDto(result));
        }

        [Authorize]
        [HttpGet("session")]
        public ActionResult<AuthSessionDto> Session()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? User.FindFirst("userId")?.Value;
            if (!int.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized();
            }

            var expiresAt = DateTime.UtcNow;
            var expClaim = User.FindFirst(JwtRegisteredClaimNames.Exp)?.Value ?? User.FindFirst("exp")?.Value;
            if (long.TryParse(expClaim, out var expUnix))
            {
                expiresAt = DateTimeOffset.FromUnixTimeSeconds(expUnix).UtcDateTime;
            }

            return Ok(new AuthSessionDto
            {
                UserId = userId,
                Email = User.FindFirst(ClaimTypes.Email)?.Value ?? string.Empty,
                FullName = User.FindFirst(ClaimTypes.Name)?.Value ?? string.Empty,
                Role = User.FindFirst(ClaimTypes.Role)?.Value ?? "Customer",
                ExpiresAt = expiresAt
            });
        }

        [HttpPost("logout")]
        public IActionResult Logout()
        {
            Response.Cookies.Delete(GetCookieName(), BuildCookieOptions(DateTime.UtcNow.AddDays(-1)));
            return NoContent();
        }

        private AuthSessionDto ToSessionDto(AuthResponseDTO response)
        {
            return new AuthSessionDto
            {
                UserId = response.UserId,
                Email = response.Email,
                FullName = response.FullName,
                Role = response.Role,
                ExpiresAt = response.ExpiresAt
            };
        }

        private void AppendAuthCookie(string token, DateTime expiresAt)
        {
            Response.Cookies.Append(GetCookieName(), token, BuildCookieOptions(expiresAt));
        }

        private CookieOptions BuildCookieOptions(DateTime expiresAt)
        {
            return new CookieOptions
            {
                HttpOnly = true,
                Secure = _configuration.GetValue("JWT:RequireSecureCookie", true),
                SameSite = SameSiteMode.Lax,
                Expires = expiresAt,
                IsEssential = true,
                Path = "/"
            };
        }

        private string GetCookieName()
        {
            return _configuration["JWT:CookieName"] ?? "irona_auth";
        }
    }
}
