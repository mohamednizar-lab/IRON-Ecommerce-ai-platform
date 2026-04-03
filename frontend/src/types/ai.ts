export interface AiResponseBase {
  feature: string;
  placeholder: boolean;
  source: string;
  message: string;
  requestId: string;
  generatedAt: string;
}

export interface AiRecommendationsRequest {
  userId?: string;
  productId?: number;
  sessionId?: string;
  limit?: number;
}

export interface AiRecommendationItem {
  productId: number;
  score: number;
  reason?: string;
}

export interface AiRecommendationsResponse extends AiResponseBase {
  feature: 'recommendations';
  request: Required<Pick<AiRecommendationsRequest, 'limit'>> & Omit<AiRecommendationsRequest, 'limit'>;
  recommendations: AiRecommendationItem[];
}

export interface AiVisualSearchMatch {
  productId: number;
  score: number;
  reason?: string;
}

export interface AiVisualSearchResponse extends AiResponseBase {
  feature: 'visualSearch';
  request: {
    sessionId?: string;
    limit: number;
  };
  acceptedInput: {
    sourceType: string;
    fileName?: string;
    contentType?: string;
    sizeBytes?: number;
    imageUrl?: string;
  };
  detectedLabels: string[];
  matches: AiVisualSearchMatch[];
  similarItems: AiVisualSearchMatch[];
}

export interface AiChatRequest {
  message: string;
  conversationId?: string;
  customerId?: string;
  language?: string;
  context?: Record<string, string>;
}

export interface AiChatSuggestion {
  productId: number;
  reason?: string;
}

export interface AiChatResponse extends AiResponseBase {
  feature: 'chat';
  conversationId: string;
  reply: string;
  suggestions: AiChatSuggestion[];
  citations: string[];
}
