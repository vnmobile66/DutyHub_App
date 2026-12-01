import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Calendar as CalendarIcon,
  ListFilter,
  Grid,
} from 'lucide-react-native';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/theme';

export type CalendarViewMode = 'WEEK' | 'MONTH' | 'LIST';

export interface DutyCalendarHeaderProps {
  viewMode: CalendarViewMode;
  onViewModeChange: (mode: CalendarViewMode) => void;
  periodTitle: string;
  onPrev: () => void;
  onNext: () => void;
  onResetToday: () => void;
}

export const DutyCalendarHeader: React.FC<DutyCalendarHeaderProps> = ({
  viewMode,
  onViewModeChange,
  periodTitle,
  onPrev,
  onNext,
  onResetToday,
}) => {
  return (
    <View style={styles.container}>
      {/* View Switcher Tabs */}
      <View style={styles.tabsRow}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => onViewModeChange('WEEK')}
          style={[styles.tabBtn, viewMode === 'WEEK' && styles.tabBtnActive]}
        >
          <CalendarIcon
            size={16}
            color={viewMode === 'WEEK' ? '#FFF' : COLORS.textSecondary}
          />
          <Text
            style={[
              styles.tabText,
              viewMode === 'WEEK' && styles.tabTextActive,
            ]}
          >
            Tuần (Mặc định)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => onViewModeChange('MONTH')}
          style={[styles.tabBtn, viewMode === 'MONTH' && styles.tabBtnActive]}
        >
          <Grid
            size={16}
            color={viewMode === 'MONTH' ? '#FFF' : COLORS.textSecondary}
          />
          <Text
            style={[
              styles.tabText,
              viewMode === 'MONTH' && styles.tabTextActive,
            ]}
          >
            Tháng
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => onViewModeChange('LIST')}
          style={[styles.tabBtn, viewMode === 'LIST' && styles.tabBtnActive]}
        >
          <ListFilter
            size={16}
            color={viewMode === 'LIST' ? '#FFF' : COLORS.textSecondary}
          />
          <Text
            style={[
              styles.tabText,
              viewMode === 'LIST' && styles.tabTextActive,
            ]}
          >
            Danh sách
          </Text>
        </TouchableOpacity>
      </View>

      {/* Date navigation bar */}
      <View style={styles.navRow}>
        <View style={styles.navControls}>
          <TouchableOpacity onPress={onPrev} style={styles.navIconBtn}>
            <ChevronLeft size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.periodText}>{periodTitle}</Text>
          <TouchableOpacity onPress={onNext} style={styles.navIconBtn}>
            <ChevronRight size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onResetToday}
          style={styles.todayBtn}
        >
          <RotateCcw size={14} color={COLORS.primary} />
          <Text style={styles.todayText}>Hôm nay</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tabsRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: RADIUS.md,
    padding: 3,
    marginBottom: SPACING.md,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xs + 3,
    borderRadius: RADIUS.sm,
    gap: 6,
  },
  tabBtnActive: {
    backgroundColor: COLORS.primary,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: '#FFF',
    fontWeight: TYPOGRAPHY.fontWeights.bold,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  navIconBtn: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodText: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.textPrimary,
  },
  todayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 5,
    paddingHorizontal: 10,
    backgroundColor: '#EFF6FF',
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  todayText: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.primary,
  },
});
