import { z } from 'zod';

export const dutyScheduleSchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Định dạng ngày phải là YYYY-MM-DD'),
  requiredPersonnel: z
    .number()
    .int('Số lượng nhân sự phải là số nguyên')
    .min(1, 'Số lượng yêu cầu tối thiểu là 1 người')
    .max(50, 'Số lượng yêu cầu tối đa 50 người'),
  assignedUserIds: z
    .array(z.string())
    .refine((items) => new Set(items).size === items.length, {
      message: 'Một nhân sự không được phân công trùng lặp trong cùng một ca',
    }),
  notes: z.string().max(500, 'Ghi chú tối đa 500 ký tự').optional(),
});

export type DutyScheduleFormData = z.infer<typeof dutyScheduleSchema>;

export const batchDutySchema = z.object({
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  requiredPersonnel: z.number().int().min(1).max(50),
  notes: z.string().max(500).optional(),
}).refine((data) => data.startDate <= data.endDate, {
  message: 'Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu',
  path: ['endDate'],
});

export type BatchDutyFormData = z.infer<typeof batchDutySchema>;
