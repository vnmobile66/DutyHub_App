import { dutyService } from '@/services/duty/dutyService';
import { userService } from '@/services/users/userService';
import { DutyReportSummary } from '@/types';
import { computeDutyStatus } from '@/utils/dutyStatusUtils';

export interface ReportFilterParams {
  startDate: string;
  endDate: string;
  department?: string;
  userId?: string;
}

export const reportService = {
  async getDutySummary(params: ReportFilterParams): Promise<DutyReportSummary> {
    const [schedules, { users }] = await Promise.all([
      dutyService.getSchedules({ startDate: params.startDate, endDate: params.endDate }),
      userService.getUsers({ limit: 100 }),
    ]);

    let sufficientDays = 0;
    let understaffedDays = 0;
    let overstaffedDays = 0;
    let unassignedDays = 0;
    let totalDutiesAssigned = 0;

    const userDutyCounts: Record<string, number> = {};

    schedules.forEach((sch) => {
      const assignedCount = sch.assignedUsers.length;
      totalDutiesAssigned += assignedCount;

      const status = computeDutyStatus(sch.requiredPersonnel, assignedCount);
      if (status === 'SUFFICIENT') sufficientDays++;
      else if (status === 'UNDERSTAFFED') understaffedDays++;
      else if (status === 'OVERSTAFFED') overstaffedDays++;
      else unassignedDays++;

      sch.assignedUsers.forEach((u) => {
        const uid = u.id || u._id || '';
        userDutyCounts[uid] = (userDutyCounts[uid] || 0) + 1;
      });
    });

    const personnelStats = users.map((user) => {
      const uid = user.id || user._id || '';
      return {
        user,
        dutyCount: userDutyCounts[uid] || 0,
      };
    }).sort((a, b) => b.dutyCount - a.dutyCount);

    return {
      startDate: params.startDate,
      endDate: params.endDate,
      totalDays: schedules.length,
      totalDutiesAssigned,
      sufficientDays,
      understaffedDays,
      overstaffedDays,
      unassignedDays,
      personnelStats,
      schedules,
    };
  },
};
