using Microsoft.Extensions.Options;
using SmartE_Commerce.Options;
using SmartE_Commerce.Services.Ai;

namespace SmartE_Commerce.Extensions
{
    public static class AiServiceCollectionExtensions
    {
        public static IServiceCollection AddAiIntegration(
            this IServiceCollection services,
            IConfiguration configuration)
        {
            services.Configure<AiServiceOptions>(options =>
            {
                configuration.GetSection(AiServiceOptions.SectionName).Bind(options);

                if (string.IsNullOrWhiteSpace(options.BaseUrl))
                {
                    options.BaseUrl = configuration[AiServiceOptions.LegacyBaseUrlKey] ?? options.BaseUrl;
                }

                options.BaseUrl = NormalizeBaseUrl(options.BaseUrl);
                options.RequestTimeoutSeconds = Math.Clamp(options.RequestTimeoutSeconds, 1, 60);
            });

            services.Configure<AiFeatureOptions>(configuration.GetSection(AiFeatureOptions.SectionName));
            services.AddScoped<AiRecommendationUserContextService>();

            services.AddHttpClient<IAiIntegrationService, AiIntegrationService>((serviceProvider, client) =>
            {
                var aiOptions = serviceProvider.GetRequiredService<IOptions<AiServiceOptions>>().Value;

                if (!string.IsNullOrWhiteSpace(aiOptions.BaseUrl) &&
                    Uri.TryCreate(aiOptions.BaseUrl, UriKind.Absolute, out var baseAddress))
                {
                    client.BaseAddress = baseAddress;
                }

                client.Timeout = TimeSpan.FromSeconds(aiOptions.RequestTimeoutSeconds);
            });

            return services;
        }

        private static string NormalizeBaseUrl(string? baseUrl)
        {
            if (string.IsNullOrWhiteSpace(baseUrl))
            {
                return string.Empty;
            }

            var trimmed = baseUrl.Trim();
            return trimmed.EndsWith("/", StringComparison.Ordinal) ? trimmed : $"{trimmed}/";
        }
    }
}
