using SmartE_Commerce.Models.Ai;

namespace SmartE_Commerce.Services.Ai
{
    public interface IAiIntegrationService
    {
        Task<AiHealthResponseDto> GetHealthAsync(CancellationToken cancellationToken);
        Task<AiRecommendationsResponseDto> GetRecommendationsAsync(AiRecommendationsRequestDto request, CancellationToken cancellationToken);
        Task<AiVisualSearchResponseDto> SearchVisualAsync(AiVisualSearchRequestDto request, CancellationToken cancellationToken);
        Task<AiChatResponseDto> ChatAsync(AiChatRequestDto request, CancellationToken cancellationToken);
    }
}
