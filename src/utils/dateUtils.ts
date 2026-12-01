import {
  format,
  parseISO,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  startOfMonth,
  endOfMonth,
  isToday,
  isSameDay,
  addWeeks,
  subWeeks,
  addMonths,
  subMonths,
} from 'date-fns';
import { vi } from 'date-fns/locale';

export function formatDateVN(date: string | Date, pattern = 'dd/MM/yyyy'): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, pattern, { locale: vi });
}

export function getDayOfWeekVN(date: string | Date, short = false): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const day = d.getDay();
  const dayMap: Record<number, { full: string; short: string }> = {
    0: { full: 'Chủ Nhật', short: 'CN' },
    1: { full: 'Thứ Hai', short: 'T2' },
    2: { full: 'Thứ Ba', short: 'T3' },
    3: { full: 'Thứ Tư', short: 'T4' },
    4: { full: 'Thứ Năm', short: 'T5' },
    5: { full: 'Thứ Sáu', short: 'T6' },
    6: { full: 'Thứ Bảy', short: 'T7' },
  };
  return short ? dayMap[day].short : dayMap[day].full;
}

export function formatISODate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function getWeekDates(anchorDate: Date = new Date()): Date[] {
  // Start on Monday (weekStartsOn: 1)
  const start = startOfWeek(anchorDate, { weekStartsOn: 1 });
  const end = endOfWeek(anchorDate, { weekStartsOn: 1 });
  return eachDayOfInterval({ start, end });
}

export function getMonthDates(anchorDate: Date = new Date()): Date[] {
  const start = startOfMonth(anchorDate);
  const end = endOfMonth(anchorDate);
  return eachDayOfInterval({ start, end });
}

export {
  isToday,
  isSameDay,
  addWeeks,
  subWeeks,
  addMonths,
  subMonths,
};
