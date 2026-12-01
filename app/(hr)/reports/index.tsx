import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { startOfMonth, endOfMonth } from 'date-fns';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { ReportsView } from '@/features/reports/ReportsView';
import { useDutySummaryReport } from '@/hooks/useReportsData';
import { formatISODate } from '@/utils/dateUtils';
import { COLORS } from '@/theme';

export default function HRReportsScreen() {
  const now = new Date();
  const [startDate, setStartDate] = useState(formatISODate(startOfMonth(now)));
  const [endDate, setEndDate] = useState(formatISODate(endOfMonth(now)));

  const { data: summary, isFetching, isError, error, refetch } = useDutySummaryReport({
    startDate,
    endDate,
  });

  const handleFilterChange = (start: string, end: string) => {
    setStartDate(start);
    setEndDate(end);
  };

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Báo cáo & Thống kê"
        subtitle="Tổng hợp lịch trực & xuất file PDF"
      />
      <ReportsView
        summary={summary}
        isLoading={isFetching}
        isError={isError}
        errorMessage={(error as Error)?.message}
        onFilterChange={handleFilterChange}
        onRefresh={refetch}
        refreshing={isFetching}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
});
