namespace SmartE_Commerce.Options
{
    public sealed class AiServiceOptions
    {
        public const string SectionName = "AiService";
        public const string LegacyBaseUrlKey = "FastAPI:BaseUrl";

        public string BaseUrl { get; set; } = "http://localhost:8000";
        public int RequestTimeoutSeconds { get; set; } = 10;
        public string InternalApiKey { get; set; } = "IRONA_LOCAL_AI_BRIDGE_2026";
    }
}
