import { AiChatResponse } from '../types/ai';
import { api } from './api';

export const sendMessage = async (message: string, conversationId?: string): Promise<AiChatResponse> => {
  const res = await api.post<AiChatResponse>('/ai/chat', { message, conversationId });
  return res.data;
};
