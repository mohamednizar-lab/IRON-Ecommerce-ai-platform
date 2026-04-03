import { api } from './api';

// ─── DTOs ────────────────────────────────────────────────────────────────────

export interface UserProfileDto {
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  role: string;
}

export interface UpdateProfileDto {
  firstName?: string;
  lastName?: string;
  phone?: string;
  dateOfBirth?: string;
}

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const profileService = {

  /** GET /api/User/Profile — Get logged-in user's profile */
  async getProfile(): Promise<UserProfileDto> {
    const res = await api.get<UserProfileDto>('/User/Profile');
    return res.data;
  },

  /** PUT /api/User/Profile — Update profile */
  async updateProfile(dto: UpdateProfileDto): Promise<UserProfileDto> {
    const res = await api.put<UserProfileDto>('/User/Profile', dto);
    return res.data;
  },

  /** PUT /api/User/ChangePassword — Change password */
  async changePassword(dto: ChangePasswordDto): Promise<void> {
    await api.put('/User/ChangePassword', dto);
  },
};
