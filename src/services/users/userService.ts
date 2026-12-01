import { apiClient } from '@/services/api/client';
import { ENDPOINTS } from '@/services/api/endpoints';
import { getUserData } from '@/services/storage/secureStore';
import { CreateUserPayload, normalizeUser, UpdateUserPayload, User, UserStatus } from '@/types';

export interface GetUsersParams {
  search?: string;
  department?: string;
  role?: string;
  status?: UserStatus;
  page?: number;
  limit?: number;
}

export const userService = {
  async getUsers(params?: GetUsersParams): Promise<{ users: User[]; total: number }> {
    const response = await apiClient.get<any>(ENDPOINTS.USERS.BASE, {
      params: {
        page: params?.page || 1,
        limit: params?.limit || 100,
        search: params?.search,
        role: params?.role === 'ALL' ? undefined : params?.role,
        status: params?.status,
      },
    });

    const rawList = response.data?.data || (Array.isArray(response.data) ? response.data : []);
    const users = Array.isArray(rawList) ? rawList.map(normalizeUser) : [];
    const total = response.data?.meta?.total ?? response.data?.total ?? users.length;

    return { users, total };
  },

  async getUserById(id: string): Promise<User> {
    const response = await apiClient.get<any>(ENDPOINTS.USERS.BY_ID(id));
    const raw = response.data?.data || response.data?.user || response.data;
    return normalizeUser(raw);
  },

  async createUser(payload: CreateUserPayload): Promise<User> {
    const body = {
      employeeCode: payload.employeeCode.trim().toUpperCase(),
      fullName: payload.fullName.trim(),
      email: payload.email.trim().toLowerCase(),
      phone: payload.phoneNumber || payload.phone || '',
      address: payload.address || '',
      department: payload.department || '',
      role: payload.role || 'USER',
      password: payload.password || payload.initialPassword || 'P123456789vn@',
    };

    const response = await apiClient.post<any>(ENDPOINTS.USERS.BASE, body);
    const raw = response.data?.data || response.data?.user || response.data;
    return normalizeUser(raw);
  },

  async updateMyProfile(payload: UpdateUserPayload): Promise<User> {
    const body: Record<string, unknown> = {};
    if (payload.fullName !== undefined) body.fullName = payload.fullName.trim();
    if (payload.email !== undefined) body.email = payload.email.trim().toLowerCase();
    const phone = payload.phoneNumber ?? payload.phone;
    if (phone !== undefined) body.phone = phone;
    if (payload.address !== undefined) body.address = payload.address;
    if (payload.department !== undefined) body.department = payload.department;

    const response = await apiClient.patch<any>(ENDPOINTS.USERS.PROFILE_ME, body);
    const raw = response.data?.data || response.data?.user || response.data;
    return normalizeUser(raw);
  },

  async updateUser(id: string, payload: UpdateUserPayload): Promise<User> {
    const currentUser = await getUserData();
    const currentId = currentUser?.id || currentUser?._id;
    if (currentId && currentId === id) {
      return userService.updateMyProfile(payload);
    }
    throw new Error('Máy chủ hiện tại chưa hỗ trợ API cập nhật hồ sơ cho nhân sự khác.');
  },

  async toggleLockUser(id: string, lock: boolean): Promise<User> {
    const status: UserStatus = lock ? 'LOCKED' : 'ACTIVE';
    const response = await apiClient.patch<any>(ENDPOINTS.USERS.STATUS(id), { status });
    const raw = response.data?.data || response.data?.user || response.data;
    return normalizeUser(raw);
  },

  async resetPassword(_id: string, _newPassword?: string): Promise<{ message: string; initialPassword?: string }> {
    throw new Error('Máy chủ hiện tại chưa hỗ trợ API cấp lại mật khẩu.');
  },

  async deleteUser(id: string): Promise<{ message: string }> {
    // Set status to INACTIVE in backend
    await apiClient.patch<any>(ENDPOINTS.USERS.STATUS(id), { status: 'INACTIVE' });
    return { message: 'Đã vô hiệu hóa tài khoản' };
  },
};
