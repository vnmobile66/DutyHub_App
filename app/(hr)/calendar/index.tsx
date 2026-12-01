import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Layers } from 'lucide-react-native';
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
import { BatchDutyModal } from '@/features/duty-management/BatchDutyModal';
import {
  useDutySchedules,
  useCreateDutySchedule,
  useUpdateDutySchedule,
  useDeleteDutySchedule,
  useBatchCreateDuty,
} from '@/hooks/useDutyData';
import { useUsers } from '@/hooks/useUserData';
import { useAuthStore } from '@/stores/authStore';
import { DutySchedule } from '@/types';
import {
  formatDateVN,
  formatISODate,
  getWeekDates,
  getMonthDates,
} from '@/utils/dateUtils';
import { COLORS, RADIUS, SPACING } from '@/theme';

export default function HRCutyCalendarScreen() {
  const currentUser = useAuthStore((state) => state.user);

  const [viewMode, setViewMode] = useState<CalendarViewMode>('WEEK');
  const [anchorDate, setAnchorDate] = useState<Date>(new Date());

  // Modals state
  const [selectedDayDate, setSelectedDayDate] = useState<string>('');
  const [selectedSchedule, setSelectedSchedule] = useState<DutySchedule | null>(null);
  const [isDayDetailOpen, setIsDayDetailOpen] = useState(false);
  const [isBatchOpen, setIsBatchOpen] = useState(false);

  // Users for assignment (only active personnel can be assigned on backend)
  const { data: usersData } = useUsers({ limit: 100 });
  const allUsers = useMemo(
    () => (usersData?.users || []).filter((u) => u.status === 'ACTIVE'),
    [usersData?.users]
  );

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

  // Mutations
  const createMutation = useCreateDutySchedule();
  const updateMutation = useUpdateDutySchedule();
  const deleteMutation = useDeleteDutySchedule();
  const batchMutation = useBatchCreateDuty();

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

  const handleSaveSchedule = async (payload: {
    date: string;
    requiredPersonnel: number;
    assignedUserIds: string[];
    notes?: string;
  }) => {
    if (selectedSchedule && (selectedSchedule.id || selectedSchedule._id)) {
      const scheduleId = selectedSchedule.id || selectedSchedule._id!;
      await updateMutation.mutateAsync({
        id: scheduleId,
        payload: {
          requiredPersonnel: payload.requiredPersonnel,
          assignedUserIds: payload.assignedUserIds,
          notes: payload.notes,
        },
      });
    } else {
      await createMutation.mutateAsync(payload);
    }
    refetch();
  };

  const handleDeleteSchedule = async (scheduleId: string) => {
    await deleteMutation.mutateAsync(scheduleId);
    refetch();
  };

  const handleBatchSubmit = async (payload: {
    startDate: string;
    endDate: string;
    requiredPersonnel: number;
    notes?: string;
  }) => {
    await batchMutation.mutateAsync(payload);
    refetch();
  };

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Lịch trực cơ quan"
        subtitle="Quản lý & phân công nhân sự trực"
        rightAction={
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setIsBatchOpen(true)}
            style={styles.batchBtn}
          >
            <Layers size={16} color={COLORS.primary} />
          </TouchableOpacity>
        }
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

      {/* Day Detail & Edit Modal */}
      <DayDetailModal
        visible={isDayDetailOpen}
        dateStr={selectedDayDate}
        schedule={selectedSchedule}
        allUsers={allUsers}
        isHR={true}
        currentUser={currentUser}
        onClose={() => setIsDayDetailOpen(false)}
        onSaveSchedule={handleSaveSchedule}
        onDeleteSchedule={handleDeleteSchedule}
      />

      {/* Batch Create Modal */}
      <BatchDutyModal
        visible={isBatchOpen}
        onClose={() => setIsBatchOpen(false)}
        onSubmit={handleBatchSubmit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  batchBtn: {
    padding: SPACING.xs + 2,
    backgroundColor: '#EFF6FF',
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: '#BFDBFE',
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
