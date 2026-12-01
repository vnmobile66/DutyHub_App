import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dutyService, GetDutySchedulesParams } from '@/services/duty/dutyService';
import {
  CreateDutySchedulePayload,
  DutySchedule,
  UpdateDutySchedulePayload,
} from '@/types';
import { toast } from '@/stores/toastStore';

export const DUTY_KEYS = {
  all: ['duty-schedules'] as const,
  list: (params?: GetDutySchedulesParams) => [...DUTY_KEYS.all, 'list', params] as const,
  byDate: (date: string) => [...DUTY_KEYS.all, 'date', date] as const,
  byId: (id: string) => [...DUTY_KEYS.all, 'id', id] as const,
};

export function useDutySchedules(params?: GetDutySchedulesParams) {
  return useQuery({
    queryKey: DUTY_KEYS.list(params),
    queryFn: () => dutyService.getSchedules(params),
  });
}

export function useDutyByDate(date: string) {
  return useQuery({
    queryKey: DUTY_KEYS.byDate(date),
    queryFn: () => dutyService.getScheduleByDate(date),
    enabled: !!date,
  });
}

export function useCreateDutySchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateDutySchedulePayload) =>
      dutyService.createSchedule(payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: DUTY_KEYS.all });
      toast.success('Thành công', 'Đã tạo lịch trực ngày ' + data.date);
    },
    onError: (error: Error) => {
      toast.error('Lỗi tạo lịch trực', error.message);
    },
  });
}

export function useUpdateDutySchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateDutySchedulePayload;
    }) => dutyService.updateSchedule(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: DUTY_KEYS.all });
      toast.success('Thành công', 'Đã cập nhật phân công lịch trực');
    },
    onError: (error: Error) => {
      toast.error('Lỗi cập nhật', error.message);
    },
  });
}

export function useDeleteDutySchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => dutyService.deleteSchedule(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: DUTY_KEYS.all });
      toast.success('Thành công', 'Đã xóa lịch trực');
    },
    onError: (error: Error) => {
      toast.error('Lỗi xóa lịch trực', error.message);
    },
  });
}

export function useBatchCreateDuty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: dutyService.batchCreateSchedules,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: DUTY_KEYS.all });
      toast.success('Thành công', `Đã tạo ${data.length} ngày lịch trực`);
    },
    onError: (error: Error) => {
      toast.error('Lỗi thiết lập hàng loạt', error.message);
    },
  });
}
