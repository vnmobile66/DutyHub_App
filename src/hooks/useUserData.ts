import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userService, GetUsersParams } from '@/services/users/userService';
import { CreateUserPayload, UpdateUserPayload } from '@/types';
import { toast } from '@/stores/toastStore';

export const USER_KEYS = {
  all: ['users'] as const,
  list: (params?: GetUsersParams) => [...USER_KEYS.all, 'list', params] as const,
  detail: (id: string) => [...USER_KEYS.all, 'detail', id] as const,
};

export function useUsers(params?: GetUsersParams) {
  return useQuery({
    queryKey: USER_KEYS.list(params),
    queryFn: () => userService.getUsers(params),
  });
}

export function useUserDetail(id: string) {
  return useQuery({
    queryKey: USER_KEYS.detail(id),
    queryFn: () => userService.getUserById(id),
    enabled: !!id,
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateUserPayload) => userService.createUser(payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: USER_KEYS.all });
      toast.success('Thành công', `Đã tạo tài khoản cho ${data.fullName}`);
    },
    onError: (error: Error) => {
      toast.error('Lỗi tạo tài khoản', error.message);
    },
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateUserPayload }) =>
      userService.updateUser(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USER_KEYS.all });
      toast.success('Thành công', 'Đã cập nhật thông tin người dùng');
    },
    onError: (error: Error) => {
      toast.error('Lỗi cập nhật', error.message);
    },
  });
}

export function useToggleLockUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, lock }: { id: string; lock: boolean }) =>
      userService.toggleLockUser(id, lock),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: USER_KEYS.all });
      const statusText = data.status === 'LOCKED' ? 'khóa' : 'mở khóa';
      toast.success('Thành công', `Đã ${statusText} tài khoản ${data.fullName}`);
    },
    onError: (error: Error) => {
      toast.error('Lỗi thay đổi trạng thái', error.message);
    },
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: ({ id, newPassword }: { id: string; newPassword?: string }) =>
      userService.resetPassword(id, newPassword),
    onSuccess: (data) => {
      toast.success(
        'Thành công',
        data.initialPassword
          ? `Mật khẩu mới: ${data.initialPassword}`
          : 'Đã cấp lại mật khẩu'
      );
    },
    onError: (error: Error) => {
      toast.error('Lỗi cấp lại mật khẩu', error.message);
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => userService.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USER_KEYS.all });
      toast.success('Thành công', 'Đã xóa tài khoản');
    },
    onError: (error: Error) => {
      toast.error('Lỗi xóa tài khoản', error.message);
    },
  });
}
