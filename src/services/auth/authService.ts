import { apiClient } from '@/services/api/client';
import { ENDPOINTS } from '@/services/api/endpoints';
import { AuthResponse, ChangePasswordPayload, LoginPayload, normalizeUser, User } from '@/types';
import { saveAuthToken, saveUserData, clearAllAuth } from '@/services/storage/secureStore';

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    // Backend accepts email & password
    const email = payload.username.trim();
    const response = await apiClient.post<any>(ENDPOINTS.AUTH.LOGIN, {
      email,
      password: payload.password,
    });
    
    // Extract from backend response: { success, data: { user, accessToken } }
    const rawData = response.data?.data || response.data;
    const token = rawData.accessToken || rawData.token;
    const user = normalizeUser(rawData.user);

    if (token) {
      await saveAuthToken(token);
    }
    if (user) {
      await saveUserData(user);
    }
    return { token, user };
  },

  async getMe(): Promise<User> {
    const response = await apiClient.get<any>(ENDPOINTS.AUTH.ME);
    const rawUser = response.data?.data || response.data?.user || response.data;
    const user = normalizeUser(rawUser);
    await saveUserData(user);
    return user;
  },

  async changePassword(_payload: ChangePasswordPayload): Promise<{ message: string }> {
    throw new Error('Máy chủ hiện tại chưa cung cấp API đổi mật khẩu. Vui lòng liên hệ quản trị viên.');
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post(ENDPOINTS.AUTH.LOGOUT);
    } catch {
      // Ignore network error on logout
    } finally {
      await clearAllAuth();
    }
  },
};
