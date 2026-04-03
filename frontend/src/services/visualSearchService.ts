import { AiVisualSearchResponse } from '../types/ai';
import { api } from './api';

interface VisualSearchRequestOptions {
  sessionId?: string;
  limit?: number;
}

export const visualSearchService = {
  async searchByImage(file: File, options: VisualSearchRequestOptions = {}): Promise<AiVisualSearchResponse> {
    const formData = new FormData();
    formData.append('image', file);

    if (options.sessionId) {
      formData.append('sessionId', options.sessionId);
    }

    if (typeof options.limit === 'number') {
      formData.append('limit', String(options.limit));
    }

    const res = await api.post<AiVisualSearchResponse>('/ai/visual-search', formData);
    return res.data;
  },
};
