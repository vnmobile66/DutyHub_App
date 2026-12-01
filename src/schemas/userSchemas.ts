import { z } from 'zod';

export const createUserSchema = z.object({
  employeeCode: z
    .string()
    .min(2, 'Mã nhân viên ít nhất 2 ký tự')
    .max(20, 'Mã nhân viên tối đa 20 ký tự')
    .toUpperCase()
    .trim(),
  fullName: z
    .string()
    .min(2, 'Họ và tên ít nhất 2 ký tự')
    .max(100, 'Họ và tên quá dài')
    .trim(),
  email: z
    .string()
    .email('Email không đúng định dạng')
    .trim()
    .toLowerCase(),
  phoneNumber: z
    .string()
    .regex(/^(0|\+84)[3|5|7|8|9][0-9]{8}$/, 'Số điện thoại không hợp lệ')
    .trim(),
  role: z.enum(['HR', 'USER'], {
    message: 'Vui lòng chọn vai trò hợp lệ',
  }),
  department: z.string().min(1, 'Vui lòng nhập phòng ban').trim(),
  position: z.string().min(1, 'Vui lòng nhập chức vụ').trim(),
  address: z.string().optional(),
  initialPassword: z
    .string()
    .min(12, 'Mật khẩu ban đầu ít nhất 12 ký tự (theo chuẩn bảo mật máy chủ)')
    .optional(),
});

export type CreateUserFormData = z.infer<typeof createUserSchema>;

export const updateUserSchema = z.object({
  fullName: z
    .string()
    .min(2, 'Họ và tên ít nhất 2 ký tự')
    .max(100, 'Họ và tên quá dài')
    .trim(),
  email: z
    .string()
    .email('Email không đúng định dạng')
    .trim()
    .toLowerCase(),
  phoneNumber: z
    .string()
    .regex(/^(0|\+84)[3|5|7|8|9][0-9]{8}$/, 'Số điện thoại không hợp lệ')
    .trim(),
  role: z.enum(['HR', 'USER']).optional(),
  department: z.string().min(1, 'Vui lòng nhập phòng ban').trim(),
  position: z.string().min(1, 'Vui lòng nhập chức vụ').trim(),
  address: z.string().optional(),
});

export type UpdateUserFormData = z.infer<typeof updateUserSchema>;
