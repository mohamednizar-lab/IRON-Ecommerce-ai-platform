using System.ComponentModel.DataAnnotations;

namespace SmartE_Commerce.Models.Ai
{
    public abstract class AiPlaceholderResponseBase
    {
        public string Feature { get; init; } = string.Empty;
        public bool Placeholder { get; init; } = true;
        public string Source { get; init; } = "backend-fallback";
        public string Message { get; init; } = string.Empty;
        public string RequestId { get; init; } = Guid.NewGuid().ToString("N");
        public DateTime GeneratedAt { get; init; } = DateTime.UtcNow;
    }

    public sealed class AiFeatureStatusDto
    {
        public bool AiEnabled { get; init; }
        public bool RecommendationsEnabled { get; init; }
        public bool VisualSearchEnabled { get; init; }
        public bool ChatEnabled { get; init; }
    }

    public sealed class AiHealthResponseDto
    {
        public string Service { get; init; } = "IRONA AI Integration";
        public string Version { get; init; } = "0.1.0";
        public string Status { get; init; } = "degraded";
        public bool PlaceholderMode { get; init; } = true;
        public bool ServiceConfigured { get; init; }
        public bool ServiceReachable { get; init; }
        public string Source { get; init; } = "backend-fallback";
        public string Message { get; init; } = string.Empty;
        public DateTime GeneratedAt { get; init; } = DateTime.UtcNow;
        public AiFeatureStatusDto Features { get; init; } = new();
    }

    public sealed class AiRecommendationsRequestDto
    {
        public string? UserId { get; set; }
        public int? ProductId { get; set; }
        public string? SessionId { get; set; }

        [Range(1, 20)]
        public int Limit { get; set; } = 8;
    }

    public sealed class AiRecommendationItemDto
    {
        public int ProductId { get; init; }
        public double Score { get; init; }
        public string? Reason { get; init; }
    }

    public sealed class AiRecommendationsResponseDto : AiPlaceholderResponseBase
    {
        public AiRecommendationsResponseDto()
        {
            Feature = "recommendations";
        }

        public AiRecommendationsRequestDto Request { get; init; } = new();
        public IReadOnlyCollection<AiRecommendationItemDto> Recommendations { get; init; } = Array.Empty<AiRecommendationItemDto>();
    }

    public sealed class AiRecommendationBehaviorProductDto
    {
        public int ProductId { get; init; }
        public string Name { get; init; } = string.Empty;
        public string? Brand { get; init; }
        public string? Description { get; init; }
        public decimal? Price { get; init; }
        public int? CategoryId { get; init; }
        public int Quantity { get; init; }
    }

    public sealed class AiRecommendationUserContextDto
    {
        public int UserId { get; init; }
        public IReadOnlyCollection<AiRecommendationBehaviorProductDto> PurchasedProducts { get; init; } = Array.Empty<AiRecommendationBehaviorProductDto>();
        public IReadOnlyCollection<AiRecommendationBehaviorProductDto> CartProducts { get; init; } = Array.Empty<AiRecommendationBehaviorProductDto>();
    }

    public sealed class AiVisualSearchRequestDto
    {
        public IFormFile? Image { get; set; }
        public string? ImageUrl { get; set; }
        public string? SessionId { get; set; }

        [Range(1, 30)]
        public int Limit { get; set; } = 12;
    }

    public sealed class AiAcceptedInputDto
    {
        public string SourceType { get; init; } = "unknown";
        public string? FileName { get; init; }
        public string? ContentType { get; init; }
        public long? SizeBytes { get; init; }
        public string? ImageUrl { get; init; }
    }

    public sealed class AiVisualSearchMatchDto
    {
        public int ProductId { get; init; }
        public double Score { get; init; }
        public string? Reason { get; init; }
    }

    public sealed class AiVisualSearchRequestContextDto
    {
        public string? SessionId { get; init; }
        public int Limit { get; init; } = 12;
    }

    public sealed class AiVisualSearchResponseDto : AiPlaceholderResponseBase
    {
        public AiVisualSearchResponseDto()
        {
            Feature = "visualSearch";
        }

        public AiVisualSearchRequestContextDto Request { get; init; } = new();
        public AiAcceptedInputDto AcceptedInput { get; init; } = new();
        public IReadOnlyCollection<string> DetectedLabels { get; init; } = Array.Empty<string>();
        public IReadOnlyCollection<AiVisualSearchMatchDto> Matches { get; init; } = Array.Empty<AiVisualSearchMatchDto>();
        public IReadOnlyCollection<AiVisualSearchMatchDto> SimilarItems { get; init; } = Array.Empty<AiVisualSearchMatchDto>();
    }

    public sealed class AiChatRequestDto
    {
        [Required]
        [StringLength(2000, MinimumLength = 1)]
        public string Message { get; set; } = string.Empty;

        public string? ConversationId { get; set; }
        public string? CustomerId { get; set; }
        public string? Language { get; set; }
        public Dictionary<string, string> Context { get; set; } = new();
    }

    public sealed class AiChatProductSuggestionDto
    {
        public int ProductId { get; init; }
        public string? Reason { get; init; }
    }

    public sealed class AiChatResponseDto : AiPlaceholderResponseBase
    {
        public AiChatResponseDto()
        {
            Feature = "chat";
        }

        public string ConversationId { get; init; } = Guid.NewGuid().ToString("N");
        public string Reply { get; init; } = string.Empty;
        public IReadOnlyCollection<AiChatProductSuggestionDto> Suggestions { get; init; } = Array.Empty<AiChatProductSuggestionDto>();
        public IReadOnlyCollection<string> Citations { get; init; } = Array.Empty<string>();
    }
}
