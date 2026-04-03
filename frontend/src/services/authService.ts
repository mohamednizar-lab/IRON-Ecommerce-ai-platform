import { AuthLoginResponse, LoginCredentials } from '../types';
import { api } from './api';

interface BackendAuthResponse {
  userId: number;
  email: string;
  fullName: string;
  role: string;
  expiresAt: string;
}

function normaliseRole(role: string): 'admin' | 'user' {
  return role.toLowerCase() === 'admin' ? 'admin' : 'user';
}

function mapBackendResponse(data: BackendAuthResponse): AuthLoginResponse {
  const role = normaliseRole(data.role);
  const nameParts = data.fullName.trim().split(' ').filter(Boolean);
  const firstName = nameParts[0] || data.fullName;
  const lastName = nameParts.slice(1).join(' ');

  return {
    token: null,
    role,
    expiresAt: data.expiresAt,
    user: {
      id: String(data.userId),
      email: data.email,
      name: data.fullName,
      firstName,
      lastName,
      role,
      createdAt: new Date().toISOString(),
    },
  };
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthLoginResponse> {
    const res = await api.post<BackendAuthResponse>('/Auth/login', credentials);
    return mapBackendResponse(res.data);
  },

  async register(data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone: string;
    dateOfBirth?: string;
  }): Promise<AuthLoginResponse> {
    const res = await api.post<BackendAuthResponse>('/Auth/register', data);
    return mapBackendResponse(res.data);
  },

  async getSession(): Promise<AuthLoginResponse> {
    const res = await api.get<BackendAuthResponse>('/Auth/session');
    return mapBackendResponse(res.data);
  },

  async logout(): Promise<void> {
    await api.post('/Auth/logout');
  },
};
