using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using SmartE_Commerce.Models.Ai;
using SmartE_Commerce.Options;
using SmartE_Commerce.Services.Ai;

namespace SmartE_Commerce.Controllers
{
    [Route("api/ai")]
    [ApiController]
    public class AiController : ControllerBase
    {
        private const string InternalServiceKeyHeader = "X-AI-Service-Key";

        private readonly IAiIntegrationService _aiIntegrationService;
        private readonly AiRecommendationUserContextService _recommendationUserContextService;
        private readonly AiServiceOptions _aiServiceOptions;

        public AiController(
            IAiIntegrationService aiIntegrationService,
            AiRecommendationUserContextService recommendationUserContextService,
            IOptions<AiServiceOptions> aiServiceOptions)
        {
            _aiIntegrationService = aiIntegrationService;
            _recommendationUserContextService = recommendationUserContextService;
            _aiServiceOptions = aiServiceOptions.Value;
        }

        [HttpGet("health")]
        public async Task<ActionResult<AiHealthResponseDto>> Health(CancellationToken cancellationToken)
        {
            var response = await _aiIntegrationService.GetHealthAsync(cancellationToken);
            return Ok(response);
        }

        [HttpGet("recommendations")]
        public async Task<ActionResult<AiRecommendationsResponseDto>> Recommendations(
            [FromQuery] AiRecommendationsRequestDto request,
            CancellationToken cancellationToken)
        {
            var response = await _aiIntegrationService.GetRecommendationsAsync(request, cancellationToken);
            return Ok(response);
        }

        [ApiExplorerSettings(IgnoreApi = true)]
        [HttpGet("recommendations/user-context")]
        public async Task<ActionResult<AiRecommendationUserContextDto>> RecommendationUserContext(
            [FromQuery] int userId,
            CancellationToken cancellationToken)
        {
            if (userId <= 0)
            {
                return BadRequest(new { message = "userId must be a positive integer." });
            }

            if (!HasValidInternalServiceKey())
            {
                return Unauthorized(new { message = "Internal AI service key is invalid." });
            }

            var response = await _recommendationUserContextService.GetUserContextAsync(userId, cancellationToken);
            return Ok(response);
        }

        [HttpPost("visual-search")]
        [RequestFormLimits(MultipartBodyLengthLimit = 5 * 1024 * 1024)]
        public async Task<ActionResult<AiVisualSearchResponseDto>> VisualSearch(
            [FromForm] AiVisualSearchRequestDto request,
            CancellationToken cancellationToken)
        {
            if (request.Image == null && string.IsNullOrWhiteSpace(request.ImageUrl))
            {
                return BadRequest(new { message = "Either an uploaded image or imageUrl is required." });
            }

            if (request.Image != null && !string.IsNullOrWhiteSpace(request.ImageUrl))
            {
                return BadRequest(new { message = "Provide either an uploaded image or imageUrl, not both." });
            }

            var response = await _aiIntegrationService.SearchVisualAsync(request, cancellationToken);
            return Ok(response);
        }

        [HttpPost("chat")]
        public async Task<ActionResult<AiChatResponseDto>> Chat(
            [FromBody] AiChatRequestDto request,
            CancellationToken cancellationToken)
        {
            if (!ModelState.IsValid)
            {
                return ValidationProblem(ModelState);
            }

            if (string.IsNullOrWhiteSpace(request.Message))
            {
                return BadRequest(new { message = "Message is required." });
            }

            var response = await _aiIntegrationService.ChatAsync(request, cancellationToken);
            return Ok(response);
        }

        private bool HasValidInternalServiceKey()
        {
            if (string.IsNullOrWhiteSpace(_aiServiceOptions.InternalApiKey))
            {
                return false;
            }

            if (!Request.Headers.TryGetValue(InternalServiceKeyHeader, out var suppliedKey))
            {
                return false;
            }

            return string.Equals(
                suppliedKey.ToString(),
                _aiServiceOptions.InternalApiKey,
                StringComparison.Ordinal);
        }
    }
}
