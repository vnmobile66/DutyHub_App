import { COLORS } from '@/theme';
import { DutyStatus } from '@/types';

export function computeDutyStatus(required: number, assignedCount: number): DutyStatus {
  if (assignedCount === 0) {
    return 'UNASSIGNED';
  }
  if (assignedCount < required) {
    return 'UNDERSTAFFED';
  }
  if (assignedCount === required) {
    return 'SUFFICIENT';
  }
  return 'OVERSTAFFED';
}

export function getDutyStatusLabel(status: DutyStatus): string {
  switch (status) {
    case 'UNASSIGNED':
      return 'Chưa phân công';
    case 'UNDERSTAFFED':
      return 'Thiếu nhân sự';
    case 'SUFFICIENT':
      return 'Đủ nhân sự';
    case 'OVERSTAFFED':
      return 'Vượt số lượng';
  }
}

export function getDutyStatusColors(status: DutyStatus) {
  switch (status) {
    case 'UNASSIGNED':
      return {
        bg: COLORS.unassignedLight,
        text: COLORS.unassigned,
        border: '#CBD5E1',
        badgeBg: '#F1F5F9',
        badgeText: '#475569',
      };
    case 'UNDERSTAFFED':
      return {
        bg: COLORS.dangerLight,
        text: COLORS.danger,
        border: '#FCA5A5',
        badgeBg: '#FEE2E2',
        badgeText: '#DC2626',
      };
    case 'SUFFICIENT':
      return {
        bg: COLORS.successLight,
        text: COLORS.success,
        border: '#86EFAC',
        badgeBg: '#DCFCE7',
        badgeText: '#16A34A',
      };
    case 'OVERSTAFFED':
      return {
        bg: COLORS.warningLight,
        text: COLORS.warning,
        border: '#FDE68A',
        badgeBg: '#FEF3C7',
        badgeText: '#D97706',
      };
  }
}
