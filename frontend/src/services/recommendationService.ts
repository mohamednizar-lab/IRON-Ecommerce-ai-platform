import { AiRecommendationsRequest, AiRecommendationsResponse } from '../types/ai';
import { api } from './api';

export const recommendationService = {
  async getRecommendations(request: AiRecommendationsRequest): Promise<AiRecommendationsResponse> {
    const res = await api.get<AiRecommendationsResponse>('/ai/recommendations', { params: request });
    return res.data;
  },
};
