namespace SmartE_Commerce.Options
{
    public sealed class AiFeatureOptions
    {
        public const string SectionName = "Features";

        public bool AiEnabled { get; set; }
        public bool RecommendationsEnabled { get; set; }
        public bool VisualSearchEnabled { get; set; }
        public bool ChatEnabled { get; set; }
    }
}
