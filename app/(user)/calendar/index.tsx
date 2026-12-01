import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import {
  format,
  addWeeks,
  subWeeks,
  addMonths,
  subMonths,
} from 'date-fns';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import {
  DutyCalendarHeader,
  CalendarViewMode,
} from '@/features/duty-calendar/DutyCalendarHeader';
import { WeeklyView } from '@/features/duty-calendar/WeeklyView';
import { MonthlyView } from '@/features/duty-calendar/MonthlyView';
import { ListView } from '@/features/duty-calendar/ListView';
import { DayDetailModal } from '@/features/duty-calendar/DayDetailModal';
import { useDutySchedules } from '@/hooks/useDutyData';
import { useAuthStore } from '@/stores/authStore';
import { DutySchedule } from '@/types';
import {
  formatDateVN,
  formatISODate,
  getWeekDates,
  getMonthDates,
} from '@/utils/dateUtils';
import { COLORS, SPACING } from '@/theme';

export default function UserDutyCalendarScreen() {
  const currentUser = useAuthStore((state) => state.user);

  const [viewMode, setViewMode] = useState<CalendarViewMode>('WEEK');
  const [anchorDate, setAnchorDate] = useState<Date>(new Date());

  // Modal detail state
  const [selectedDayDate, setSelectedDayDate] = useState<string>('');
  const [selectedSchedule, setSelectedSchedule] = useState<DutySchedule | null>(null);
  const [isDayDetailOpen, setIsDayDetailOpen] = useState(false);

  // Range calculation based on viewMode
  const weekDays = useMemo(() => getWeekDates(anchorDate), [anchorDate]);
  const monthDays = useMemo(() => getMonthDates(anchorDate), [anchorDate]);

  const queryRange = useMemo(() => {
    if (viewMode === 'WEEK') {
      return {
        startDate: formatISODate(weekDays[0]),
        endDate: formatISODate(weekDays[weekDays.length - 1]),
      };
    }
    return {
      startDate: formatISODate(monthDays[0]),
      endDate: formatISODate(monthDays[monthDays.length - 1]),
    };
  }, [viewMode, weekDays, monthDays]);

  // Query schedules
  const {
    data: schedules = [],
    refetch,
    isFetching,
    isError,
    error,
  } = useDutySchedules(queryRange);

  // Map schedules by date string
  const schedulesMap = useMemo(() => {
    const map: Record<string, DutySchedule> = {};
    schedules.forEach((s) => {
      map[s.date] = s;
    });
    return map;
  }, [schedules]);

  // Navigation title
  const periodTitle = useMemo(() => {
    if (viewMode === 'WEEK') {
      return `${formatDateVN(weekDays[0], 'dd/MM')} - ${formatDateVN(
        weekDays[weekDays.length - 1],
        'dd/MM/yyyy'
      )}`;
    }
    return format(anchorDate, 'MM/yyyy');
  }, [viewMode, weekDays, anchorDate]);

  const handlePrev = () => {
    if (viewMode === 'WEEK') {
      setAnchorDate((prev) => subWeeks(prev, 1));
    } else {
      setAnchorDate((prev) => subMonths(prev, 1));
    }
  };

  const handleNext = () => {
    if (viewMode === 'WEEK') {
      setAnchorDate((prev) => addWeeks(prev, 1));
    } else {
      setAnchorDate((prev) => addMonths(prev, 1));
    }
  };

  const handleResetToday = () => {
    setAnchorDate(new Date());
  };

  const handleOpenDayDetail = (dateStr: string, schedule?: DutySchedule) => {
    setSelectedDayDate(dateStr);
    setSelectedSchedule(schedule || schedulesMap[dateStr] || null);
    setIsDayDetailOpen(true);
  };

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Lịch trực cơ quan"
        subtitle="Theo dõi ca trực & đồng nghiệp"
      />

      <DutyCalendarHeader
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        periodTitle={periodTitle}
        onPrev={handlePrev}
        onNext={handleNext}
        onResetToday={handleResetToday}
      />

      {isError && (
        <TouchableOpacity onPress={() => refetch()} style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>
            {(error as Error)?.message || 'Không thể tải lịch trực.'} (Nhấn để thử lại)
          </Text>
        </TouchableOpacity>
      )}

      <View style={styles.viewContent}>
        {viewMode === 'WEEK' && (
          <WeeklyView
            weekDays={weekDays}
            schedulesMap={schedulesMap}
            onSelectDay={handleOpenDayDetail}
            refreshing={isFetching}
            onRefresh={refetch}
            currentUser={currentUser}
          />
        )}

        {viewMode === 'MONTH' && (
          <MonthlyView
            currentMonth={anchorDate}
            schedulesMap={schedulesMap}
            onSelectDay={handleOpenDayDetail}
            currentUser={currentUser}
          />
        )}

        {viewMode === 'LIST' && (
          <ListView
            schedules={schedules}
            onSelectDay={handleOpenDayDetail}
            refreshing={isFetching}
            onRefresh={refetch}
            currentUser={currentUser}
          />
        )}
      </View>

      {/* Read-Only Day Detail Modal for User */}
      <DayDetailModal
        visible={isDayDetailOpen}
        dateStr={selectedDayDate}
        schedule={selectedSchedule}
        allUsers={[]}
        isHR={false}
        currentUser={currentUser}
        onClose={() => setIsDayDetailOpen(false)}
        onSaveSchedule={async () => {}}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  viewContent: {
    flex: 1,
  },
  errorBanner: {
    backgroundColor: COLORS.dangerLight,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#FECACA',
  },
  errorBannerText: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
});
