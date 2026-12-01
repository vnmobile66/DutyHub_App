import { eachDayOfInterval, parseISO } from 'date-fns';
import { apiClient } from '@/services/api/client';
import { ENDPOINTS } from '@/services/api/endpoints';
import {
  CreateDutySchedulePayload,
  DutySchedule,
  normalizeSchedule,
  UpdateDutySchedulePayload,
} from '@/types';
import { formatISODate } from '@/utils/dateUtils';

export interface GetDutySchedulesParams {
  startDate?: string;
  endDate?: string;
  date?: string;
  userId?: string;
}

export const dutyService = {
  async getSchedules(params?: GetDutySchedulesParams): Promise<DutySchedule[]> {
    const query: Record<string, string | undefined> = {};
    if (params?.date) {
      query.date = params.date;
    } else {
      if (params?.startDate) query.from = params.startDate;
      if (params?.endDate) query.to = params.endDate;
    }

    const response = await apiClient.get<any>(ENDPOINTS.DUTY_SCHEDULES.BASE, {
      params: query,
    });

    const rawList = response.data?.data || (Array.isArray(response.data) ? response.data : []);
    return Array.isArray(rawList) ? rawList.map(normalizeSchedule) : [];
  },

  async getScheduleByDate(date: string): Promise<DutySchedule | null> {
    const schedules = await dutyService.getSchedules({ date });
    return schedules.length > 0 ? schedules[0] : null;
  },

  async getScheduleById(id: string): Promise<DutySchedule> {
    const response = await apiClient.get<any>(ENDPOINTS.DUTY_SCHEDULES.BY_ID(id));
    const raw = response.data?.data || response.data?.schedule || response.data;
    return normalizeSchedule(raw);
  },

  async createSchedule(payload: CreateDutySchedulePayload): Promise<DutySchedule> {
    // 1. Create schedule with dutyDate & requiredCount
    const response = await apiClient.post<any>(ENDPOINTS.DUTY_SCHEDULES.BASE, {
      dutyDate: payload.date,
      requiredCount: payload.requiredPersonnel,
    });

    const createdRaw = response.data?.data || response.data;
    const scheduleId = createdRaw._id || createdRaw.id;

    // 2. Assign personnel if provided
    if (scheduleId && payload.assignedUserIds && payload.assignedUserIds.length > 0) {
      for (const userId of payload.assignedUserIds) {
        await apiClient.post(ENDPOINTS.DUTY_SCHEDULES.ASSIGN(scheduleId), {
          personnelId: userId,
        });
      }
    }

    return dutyService.getScheduleById(scheduleId);
  },

  async updateSchedule(
    id: string,
    payload: UpdateDutySchedulePayload
  ): Promise<DutySchedule> {
    // 1. Update requiredCount if specified
    if (payload.requiredPersonnel !== undefined) {
      await apiClient.patch<any>(ENDPOINTS.DUTY_SCHEDULES.BY_ID(id), {
        requiredCount: payload.requiredPersonnel,
      });
    }

    // 2. Sync personnel assignments
    if (payload.assignedUserIds !== undefined) {
      const current = await dutyService.getScheduleById(id);
      const currentIds = current.assignedUsers.map((u) => u.id || u._id || '');

      // Add new
      const toAdd = payload.assignedUserIds.filter((uid) => !currentIds.includes(uid));
      for (const uid of toAdd) {
        await apiClient.post(ENDPOINTS.DUTY_SCHEDULES.ASSIGN(id), {
          personnelId: uid,
        });
      }

      // Remove unselected
      const toRemove = currentIds.filter((uid) => !payload.assignedUserIds!.includes(uid));
      for (const uid of toRemove) {
        await apiClient.delete(ENDPOINTS.DUTY_SCHEDULES.REMOVE_ASSIGN(id, uid));
      }
    }

    return dutyService.getScheduleById(id);
  },

  async deleteSchedule(id: string): Promise<{ message: string }> {
    const response = await apiClient.delete<any>(ENDPOINTS.DUTY_SCHEDULES.BY_ID(id));
    return { message: response.data?.message || 'Đã xóa lịch trực' };
  },

  async batchCreateSchedules(payload: {
    startDate: string;
    endDate: string;
    requiredPersonnel: number;
    notes?: string;
  }): Promise<DutySchedule[]> {
    const days = eachDayOfInterval({
      start: parseISO(payload.startDate),
      end: parseISO(payload.endDate),
    });
    const createdList: DutySchedule[] = [];

    for (const day of days) {
      const dateStr = formatISODate(day);
      try {
        const sch = await dutyService.createSchedule({
          date: dateStr,
          requiredPersonnel: payload.requiredPersonnel,
          assignedUserIds: [],
          notes: payload.notes,
        });
        createdList.push(sch);
      } catch (err: any) {
        const status = err?.response?.status ?? err?.status;
        const code = err?.response?.data?.error?.code ?? err?.code;
        if (status === 409 || code === 'DUTY_SCHEDULE_CONFLICT') {
          // Skip dates that already have a schedule
          continue;
        }
        throw err;
      }
    }

    return createdList;
  },
};
