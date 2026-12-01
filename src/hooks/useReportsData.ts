import { useQuery } from '@tanstack/react-query';
import { reportService, ReportFilterParams } from '@/services/reports/reportService';
import { exportDutyReportPdf } from '@/services/reports/pdfGenerator';
import { toast } from '@/stores/toastStore';
import { DutyReportSummary } from '@/types';

export const REPORT_KEYS = {
  summary: (params: ReportFilterParams) => ['reports', 'summary', params] as const,
};

export function useDutySummaryReport(params: ReportFilterParams) {
  return useQuery({
    queryKey: REPORT_KEYS.summary(params),
    queryFn: () => reportService.getDutySummary(params),
  });
}

export async function generateAndSharePdf(
  summary: DutyReportSummary,
  agencyName = 'CƠ QUAN QUẢN LÝ NHÀ NƯỚC',
  reporterName = 'Ban Quản trị Nhân sự'
) {
  try {
    toast.info('Đang kết xuất PDF', 'Vui lòng chờ trong giây lát...');
    await exportDutyReportPdf(summary, {
      agencyName,
      reportTitle: 'BÁO CÁO TỔNG HỢP & CHI TIẾT LỊCH TRỰC',
      reporterName,
      reporterTitle: 'Người lập biểu',
    });
    toast.success('Thành công', 'Đã xuất file báo cáo PDF');
  } catch (error: any) {
    toast.error('Lỗi xuất PDF', error.message || 'Không thể tạo file PDF');
  }
}
