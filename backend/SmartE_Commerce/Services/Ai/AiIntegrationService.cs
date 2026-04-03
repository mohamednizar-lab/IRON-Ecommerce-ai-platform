using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.Extensions.Options;
using SmartE_Commerce.Models.Ai;
using SmartE_Commerce.Options;

namespace SmartE_Commerce.Services.Ai
{
    public sealed class AiIntegrationService : IAiIntegrationService
    {
        private const string HealthRoute = "health";
        private const string RecommendationsRoute = "recommendations/";
        private const string VisualSearchRoute = "visual-search";
        private const string ChatRoute = "chat";

        private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
        {
            PropertyNameCaseInsensitive = true
        };

        private readonly HttpClient _httpClient;
        private readonly AiServiceOptions _serviceOptions;
        private readonly AiFeatureOptions _featureOptions;
        private readonly ILogger<AiIntegrationService> _logger;

        public AiIntegrationService(
            HttpClient httpClient,
            IOptions<AiServiceOptions> serviceOptions,
            IOptions<AiFeatureOptions> featureOptions,
            ILogger<AiIntegrationService> logger)
        {
            _httpClient = httpClient;
            _serviceOptions = serviceOptions.Value;
            _featureOptions = featureOptions.Value;
            _logger = logger;
        }

        public async Task<AiHealthResponseDto> GetHealthAsync(CancellationToken cancellationToken)
        {
            if (!IsServiceConfigured())
            {
                return BuildFallbackHealth("Local AI service base URL is not configured.");
            }

            try
            {
                using var response = await _httpClient.GetAsync(HealthRoute, cancellationToken);
                if (!response.IsSuccessStatusCode)
                {
                    _logger.LogWarning("AI service health check returned status code {StatusCode}.", response.StatusCode);
                    return BuildFallbackHealth("Local AI service is unreachable, so backend placeholder mode is active.");
                }

                var upstream = await response.Content.ReadFromJsonAsync<AiHealthResponseDto>(JsonOptions, cancellationToken);
                if (upstream == null)
                {
                    return BuildFallbackHealth("Local AI service returned an unreadable health payload.");
                }

                return new AiHealthResponseDto
                {
                    Service = upstream.Service,
                    Version = upstream.Version,
                    Status = upstream.Status,
                    PlaceholderMode = upstream.PlaceholderMode,
                    ServiceConfigured = true,
                    ServiceReachable = true,
                    Source = "ai-service",
                    Message = upstream.Message,
                    GeneratedAt = upstream.GeneratedAt,
                    Features = BuildFeatureStatus()
                };
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "AI service health check failed.");
                return BuildFallbackHealth("Local AI service is unreachable, so backend placeholder mode is active.");
            }
        }

        public async Task<AiRecommendationsResponseDto> GetRecommendationsAsync(
            AiRecommendationsRequestDto request,
            CancellationToken cancellationToken)
        {
            if (!_featureOptions.AiEnabled || !_featureOptions.RecommendationsEnabled)
            {
                return BuildRecommendationsFallback(
                    request,
                    "Recommendations are disabled by backend feature flags.");
            }

            if (!IsServiceConfigured())
            {
                return BuildRecommendationsFallback(
                    request,
                    "Recommendations are in backend fallback mode because the local AI service is not configured.");
            }

            try
            {
                var query = new List<string>();

                if (!string.IsNullOrWhiteSpace(request.UserId))
                {
                    query.Add($"userId={Uri.EscapeDataString(request.UserId)}");
                }

                if (request.ProductId.HasValue)
                {
                    query.Add($"productId={request.ProductId.Value}");
                }

                if (!string.IsNullOrWhiteSpace(request.SessionId))
                {
                    query.Add($"sessionId={Uri.EscapeDataString(request.SessionId)}");
                }

                query.Add($"limit={request.Limit}");

                var endpoint = query.Count == 0
                    ? RecommendationsRoute
                    : $"{RecommendationsRoute}?{string.Join("&", query)}";

                using var response = await _httpClient.GetAsync(endpoint, cancellationToken);
                if (!response.IsSuccessStatusCode)
                {
                    _logger.LogWarning("Recommendations request returned status code {StatusCode}.", response.StatusCode);
                    return BuildRecommendationsFallback(
                        request,
                        "Recommendations are temporarily using a backend placeholder because the local AI service did not respond successfully.");
                }

                var payload = await response.Content.ReadFromJsonAsync<AiRecommendationsResponseDto>(JsonOptions, cancellationToken);
                return payload ?? BuildRecommendationsFallback(
                    request,
                    "Recommendations are temporarily using a backend placeholder because the AI payload could not be read.");
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Recommendations request failed.");
                return BuildRecommendationsFallback(
                    request,
                    "Recommendations are temporarily using a backend placeholder because the local AI service is unavailable.");
            }
        }

        public async Task<AiVisualSearchResponseDto> SearchVisualAsync(
            AiVisualSearchRequestDto request,
            CancellationToken cancellationToken)
        {
            var acceptedInput = BuildAcceptedInput(request);
            var requestContext = new AiVisualSearchRequestContextDto
            {
                SessionId = request.SessionId,
                Limit = request.Limit
            };

            if (!_featureOptions.AiEnabled || !_featureOptions.VisualSearchEnabled)
            {
                return BuildVisualSearchFallback(
                    requestContext,
                    acceptedInput,
                    "Visual search is disabled by backend feature flags.");
            }

            if (!IsServiceConfigured())
            {
                return BuildVisualSearchFallback(
                    requestContext,
                    acceptedInput,
                    "Visual search is in backend fallback mode because the local AI service is not configured.");
            }

            try
            {
                using var form = new MultipartFormDataContent();

                if (request.Image != null)
                {
                    await using var stream = request.Image.OpenReadStream();
                    using var buffer = new MemoryStream();
                    await stream.CopyToAsync(buffer, cancellationToken);

                    var streamContent = new ByteArrayContent(buffer.ToArray());
                    if (!string.IsNullOrWhiteSpace(request.Image.ContentType))
                    {
                        streamContent.Headers.ContentType = MediaTypeHeaderValue.Parse(request.Image.ContentType);
                    }

                    form.Add(streamContent, "image", request.Image.FileName);
                }

                if (!string.IsNullOrWhiteSpace(request.ImageUrl))
                {
                    form.Add(new StringContent(request.ImageUrl), "imageUrl");
                }

                if (!string.IsNullOrWhiteSpace(request.SessionId))
                {
                    form.Add(new StringContent(request.SessionId), "sessionId");
                }

                form.Add(new StringContent(request.Limit.ToString()), "limit");

                using var response = await _httpClient.PostAsync(VisualSearchRoute, form, cancellationToken);
                if (!response.IsSuccessStatusCode)
                {
                    _logger.LogWarning("Visual search request returned status code {StatusCode}.", response.StatusCode);
                    return BuildVisualSearchFallback(
                        requestContext,
                        acceptedInput,
                        "Visual search is temporarily using a backend placeholder because the local AI service did not respond successfully.");
                }

                var payload = await response.Content.ReadFromJsonAsync<AiVisualSearchResponseDto>(JsonOptions, cancellationToken);
                return payload ?? BuildVisualSearchFallback(
                    requestContext,
                    acceptedInput,
                    "Visual search is temporarily using a backend placeholder because the AI payload could not be read.");
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Visual search request failed.");
                return BuildVisualSearchFallback(
                    requestContext,
                    acceptedInput,
                    "Visual search is temporarily using a backend placeholder because the local AI service is unavailable.");
            }
        }

        public async Task<AiChatResponseDto> ChatAsync(AiChatRequestDto request, CancellationToken cancellationToken)
        {
            if (!_featureOptions.AiEnabled || !_featureOptions.ChatEnabled)
            {
                return BuildChatFallback(request, "Store assistant chat is disabled by backend feature flags.");
            }

            if (!IsServiceConfigured())
            {
                return BuildChatFallback(
                    request,
                    "Store assistant chat is in backend fallback mode because the local AI service is not configured.");
            }

            try
            {
                using var response = await _httpClient.PostAsJsonAsync(ChatRoute, request, JsonOptions, cancellationToken);
                if (!response.IsSuccessStatusCode)
                {
                    _logger.LogWarning("Chat request returned status code {StatusCode}.", response.StatusCode);
                    return BuildChatFallback(
                        request,
                        "Store assistant chat is temporarily using a backend placeholder because the local AI service did not respond successfully.");
                }

                var payload = await response.Content.ReadFromJsonAsync<AiChatResponseDto>(JsonOptions, cancellationToken);
                return payload ?? BuildChatFallback(
                    request,
                    "Store assistant chat is temporarily using a backend placeholder because the AI payload could not be read.");
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Chat request failed.");
                return BuildChatFallback(
                    request,
                    "Store assistant chat is temporarily using a backend placeholder because the local AI service is unavailable.");
            }
        }

        private bool IsServiceConfigured()
        {
            return !string.IsNullOrWhiteSpace(_serviceOptions.BaseUrl);
        }

        private AiFeatureStatusDto BuildFeatureStatus()
        {
            return new AiFeatureStatusDto
            {
                AiEnabled = _featureOptions.AiEnabled,
                RecommendationsEnabled = _featureOptions.AiEnabled && _featureOptions.RecommendationsEnabled,
                VisualSearchEnabled = _featureOptions.AiEnabled && _featureOptions.VisualSearchEnabled,
                ChatEnabled = _featureOptions.AiEnabled && _featureOptions.ChatEnabled
            };
        }

        private AiHealthResponseDto BuildFallbackHealth(string message)
        {
            return new AiHealthResponseDto
            {
                Status = "degraded",
                PlaceholderMode = true,
                ServiceConfigured = IsServiceConfigured(),
                ServiceReachable = false,
                Source = "backend-fallback",
                Message = message,
                Features = BuildFeatureStatus()
            };
        }

        private static AiRecommendationsResponseDto BuildRecommendationsFallback(
            AiRecommendationsRequestDto request,
            string message)
        {
            return new AiRecommendationsResponseDto
            {
                Request = new AiRecommendationsRequestDto
                {
                    UserId = request.UserId,
                    ProductId = request.ProductId,
                    SessionId = request.SessionId,
                    Limit = request.Limit
                },
                Message = message,
                Source = "backend-fallback"
            };
        }

        private static AiAcceptedInputDto BuildAcceptedInput(AiVisualSearchRequestDto request)
        {
            if (request.Image != null)
            {
                return new AiAcceptedInputDto
                {
                    SourceType = "upload",
                    FileName = request.Image.FileName,
                    ContentType = request.Image.ContentType,
                    SizeBytes = request.Image.Length
                };
            }

            if (!string.IsNullOrWhiteSpace(request.ImageUrl))
            {
                return new AiAcceptedInputDto
                {
                    SourceType = "url",
                    ImageUrl = request.ImageUrl
                };
            }

            return new AiAcceptedInputDto();
        }

        private static AiVisualSearchResponseDto BuildVisualSearchFallback(
            AiVisualSearchRequestContextDto request,
            AiAcceptedInputDto acceptedInput,
            string message)
        {
            return new AiVisualSearchResponseDto
            {
                Request = request,
                AcceptedInput = acceptedInput,
                Message = message,
                Source = "backend-fallback"
            };
        }

        private static AiChatResponseDto BuildChatFallback(AiChatRequestDto request, string message)
        {
            return new AiChatResponseDto
            {
                ConversationId = string.IsNullOrWhiteSpace(request.ConversationId)
                    ? Guid.NewGuid().ToString("N")
                    : request.ConversationId,
                Message = message,
                Reply =
                    "The local assistant foundation is connected, but catalog-aware answers, price lookups, and availability checks are still placeholders for now.",
                Source = "backend-fallback"
            };
        }
    }
}
