import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { DutySchedule, User } from '@/types';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/theme';
import {
  formatDateVN,
  formatISODate,
  getDayOfWeekVN,
  getMonthDates,
  isToday,
  isSameDay,
} from '@/utils/dateUtils';
import { computeDutyStatus, getDutyStatusColors, getDutyStatusLabel } from '@/utils/dutyStatusUtils';

export interface MonthlyViewProps {
  currentMonth: Date;
  schedulesMap: Record<string, DutySchedule>;
  onSelectDay: (dateStr: string, schedule?: DutySchedule) => void;
  currentUser?: User | null;
}

const WEEK_DAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export const MonthlyView: React.FC<MonthlyViewProps> = ({
  currentMonth,
  schedulesMap,
  onSelectDay,
  currentUser,
}) => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const monthDays = getMonthDates(currentMonth);

  // Pad days for start of month (Monday = 1)
  const firstDayOfWeek = monthDays[0].getDay();
  // In JS getDay(): 0 is Sunday. Shift so Monday is 0
  const shiftOffset = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
  const paddingBefore = Array.from({ length: shiftOffset });

  const selectedDateStr = formatISODate(selectedDate);
  const selectedSchedule = schedulesMap[selectedDateStr];
  const selectedStatus = computeDutyStatus(
    selectedSchedule?.requiredPersonnel || 0,
    selectedSchedule?.assignedUsers.length || 0
  );
  const selectedStatusColors = getDutyStatusColors(selectedStatus);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Month Grid Card */}
      <Card style={styles.calendarCard}>
        {/* Weekday headers */}
        <View style={styles.weekHeaderRow}>
          {WEEK_DAYS.map((day, idx) => (
            <Text
              key={day}
              style={[
                styles.weekHeaderCell,
                (idx === 5 || idx === 6) && styles.weekendHeader,
              ]}
            >
              {day}
            </Text>
          ))}
        </View>

        {/* Days Grid */}
        <View style={styles.grid}>
          {paddingBefore.map((_, i) => (
            <View key={`pad-${i}`} style={styles.dayCellEmpty} />
          ))}

          {monthDays.map((day) => {
            const dateStr = formatISODate(day);
            const schedule = schedulesMap[dateStr];
            const isDayToday = isToday(day);
            const isSelected = isSameDay(day, selectedDate);

            const required = schedule?.requiredPersonnel || 0;
            const assignedCount = schedule?.assignedUsers.length || 0;
            const status = computeDutyStatus(required, assignedCount);
            const colors = getDutyStatusColors(status);

            return (
              <TouchableOpacity
                key={dateStr}
                activeOpacity={0.7}
                onPress={() => setSelectedDate(day)}
                style={[
                  styles.dayCell,
                  isDayToday && styles.todayCell,
                  isSelected && styles.selectedCell,
                ]}
              >
                <Text
                  style={[
                    styles.dayNumber,
                    isDayToday && styles.todayDayNumber,
                    isSelected && styles.selectedDayNumber,
                  ]}
                >
                  {day.getDate()}
                </Text>

                {/* Status indicator dot */}
                {schedule ? (
                  <View
                    style={[
                      styles.statusDot,
                      { backgroundColor: colors.text },
                    ]}
                  />
                ) : (
                  <View style={styles.dotPlaceholder} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Legend */}
        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: COLORS.success }]} />
            <Text style={styles.legendText}>Đủ</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: COLORS.danger }]} />
            <Text style={styles.legendText}>Thiếu</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: COLORS.warning }]} />
            <Text style={styles.legendText}>Vượt</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: COLORS.unassigned }]} />
            <Text style={styles.legendText}>Chưa trực</Text>
          </View>
        </View>
      </Card>

      {/* Selected Day Preview Card */}
      <Card style={styles.previewCard}>
        <View style={styles.previewHeader}>
          <View>
            <Text style={styles.previewDayTitle}>
              {getDayOfWeekVN(selectedDate)}, {formatDateVN(selectedDate)}
            </Text>
            <Text style={styles.previewSubtitle}>
              {selectedSchedule
                ? `Yêu cầu: ${selectedSchedule.requiredPersonnel} | Thực tế: ${selectedSchedule.assignedUsers.length}`
                : 'Chưa khởi tạo lịch trực'}
            </Text>
          </View>
          <Badge
            label={getDutyStatusLabel(selectedStatus)}
            bg={selectedStatusColors.badgeBg}
            textColor={selectedStatusColors.badgeText}
            border={selectedStatusColors.border}
          />
        </View>

        {selectedSchedule && selectedSchedule.assignedUsers.length > 0 ? (
          <View style={styles.previewUsers}>
            <Text style={styles.usersTitle}>Nhân sự trực:</Text>
            {selectedSchedule.assignedUsers.map((u, i) => (
              <Text key={u.id || u._id || i} style={styles.userItemText}>
                • {u.fullName} ({u.employeeCode}) - {u.department || 'Nhân sự'}
              </Text>
            ))}
          </View>
        ) : (
          <Text style={styles.noUserText}>Chưa có nhân sự được phân công.</Text>
        )}

        <Button
          title="Xem chi tiết & Phân công"
          size="sm"
          onPress={() => onSelectDay(selectedDateStr, selectedSchedule)}
          style={{ marginTop: SPACING.md }}
        />
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxxl,
  },
  calendarCard: {
    padding: SPACING.md,
  },
  weekHeaderRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: SPACING.sm,
  },
  weekHeaderCell: {
    flex: 1,
    textAlign: 'center',
    fontSize: TYPOGRAPHY.fontSizes.xs,
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.textSecondary,
  },
  weekendHeader: {
    color: COLORS.danger,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingVertical: SPACING.sm,
  },
  dayCellEmpty: {
    width: '14.28%',
    height: 48,
  },
  dayCell: {
    width: '14.28%',
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.sm,
    marginVertical: 2,
  },
  todayCell: {
    borderWidth: 1.5,
    borderColor: COLORS.secondary,
    backgroundColor: '#EFF6FF',
  },
  selectedCell: {
    backgroundColor: COLORS.primary,
  },
  dayNumber: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
    color: COLORS.textPrimary,
  },
  todayDayNumber: {
    color: COLORS.secondary,
    fontWeight: '700',
  },
  selectedDayNumber: {
    color: '#FFF',
    fontWeight: '700',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 3,
  },
  dotPlaceholder: {
    height: 6,
    marginTop: 3,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.md,
    marginTop: SPACING.sm,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  previewCard: {
    marginTop: SPACING.sm,
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  previewDayTitle: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.textPrimary,
  },
  previewSubtitle: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  previewUsers: {
    marginTop: SPACING.xs,
    backgroundColor: COLORS.surfaceSubtle,
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
  },
  usersTitle: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  userItemText: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  noUserText: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textMuted,
    fontStyle: 'italic',
    marginTop: 4,
  },
});
