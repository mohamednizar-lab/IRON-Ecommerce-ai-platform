const readFlag = (value: string | undefined, defaultValue = false) => {
  if (typeof value !== 'string') {
    return defaultValue;
  }

  return value.toLowerCase() === 'true';
};

export const featureFlags = {
  ai: readFlag(import.meta.env.VITE_ENABLE_AI, false),
  aiUi: readFlag(import.meta.env.VITE_ENABLE_AI_UI, true),
  visualSearch: readFlag(import.meta.env.VITE_ENABLE_VISUAL_SEARCH, false),
  recommendations: readFlag(import.meta.env.VITE_ENABLE_RECOMMENDATIONS, false),
};
