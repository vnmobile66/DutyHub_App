import { Platform } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { DutyReportSummary } from '@/types';
import { formatDateVN, getDayOfWeekVN } from '@/utils/dateUtils';
import { computeDutyStatus, getDutyStatusLabel } from '@/utils/dutyStatusUtils';

export interface GeneratePdfOptions {
  agencyName?: string;
  reportTitle?: string;
  reporterName?: string;
  reporterTitle?: string;
}

export async function exportDutyReportPdf(
  summary: DutyReportSummary,
  options?: GeneratePdfOptions
): Promise<string> {
  const agencyName = options?.agencyName || 'CƠ QUAN / ĐƠN VỊ CÔNG TÁC';
  const reportTitle = options?.reportTitle || 'BÁO CÁO TỔNG HỢP & CHI TIẾT LỊCH TRỰC';
  const reporterName = options?.reporterName || 'Ban Quản trị Nhân sự';
  const reporterTitle = options?.reporterTitle || 'Người lập biểu';
  const exportDate = formatDateVN(new Date(), 'dd/MM/yyyy HH:mm');

  // Build schedules rows
  const scheduleRows = summary.schedules
    .map((item, idx) => {
      const status = computeDutyStatus(item.requiredPersonnel, item.assignedUsers.length);
      const statusLabel = getDutyStatusLabel(status);
      const personnelNames =
        item.assignedUsers.length > 0
          ? item.assignedUsers.map((u) => u.fullName).join(', ')
          : '<span style="color: #94a3b8; font-style: italic;">Chưa có</span>';

      let statusColor = '#475569';
      let statusBg = '#f1f5f9';
      if (status === 'SUFFICIENT') {
        statusColor = '#16a34a';
        statusBg = '#dcfce7';
      } else if (status === 'UNDERSTAFFED') {
        statusColor = '#dc2626';
        statusBg = '#fee2e2';
      } else if (status === 'OVERSTAFFED') {
        statusColor = '#d97706';
        statusBg = '#fef3c7';
      }

      return `
        <tr>
          <td style="text-align: center;">${idx + 1}</td>
          <td><b>${formatDateVN(item.date)}</b> (${getDayOfWeekVN(item.date, true)})</td>
          <td style="text-align: center;"><b>${item.requiredPersonnel}</b></td>
          <td style="text-align: center;"><b>${item.assignedUsers.length}</b></td>
          <td>
            <span style="display: inline-block; padding: 3px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; color: ${statusColor}; background-color: ${statusBg};">
              ${statusLabel}
            </span>
          </td>
          <td>${personnelNames}</td>
          <td>${item.notes || '-'}</td>
        </tr>
      `;
    })
    .join('');

  // Build personnel stats rows
  const personnelRows = summary.personnelStats
    .map((item, idx) => {
      return `
        <tr>
          <td style="text-align: center;">${idx + 1}</td>
          <td><b>${item.user.fullName}</b></td>
          <td>${item.user.employeeCode}</td>
          <td>${item.user.department || '-'}</td>
          <td>${item.user.position || '-'}</td>
          <td style="text-align: center; font-weight: 700; color: #1e3a8a;">${item.dutyCount}</td>
        </tr>
      `;
    })
    .join('');

  const html = `
    <!DOCTYPE html>
    <html lang="vi">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>${reportTitle}</title>
      <style>
        @page {
          size: A4;
          margin: 15mm 15mm 15mm 15mm;
        }
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          color: #0f172a;
          background: #ffffff;
          margin: 0;
          padding: 0;
          font-size: 12px;
          line-height: 1.4;
        }
        .header {
          display: flex;
          justify-content: space-between;
          border-bottom: 2px solid #1e3a8a;
          padding-bottom: 12px;
          margin-bottom: 16px;
        }
        .header-left {
          font-weight: 700;
          text-transform: uppercase;
          color: #1e3a8a;
          font-size: 13px;
        }
        .header-right {
          text-align: right;
          color: #64748b;
          font-size: 11px;
        }
        .title-block {
          text-align: center;
          margin-bottom: 20px;
        }
        .title-block h1 {
          font-size: 18px;
          font-weight: 800;
          color: #1e3a8a;
          margin: 0 0 6px 0;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .title-block p {
          margin: 0;
          color: #475569;
          font-size: 12px;
        }
        .summary-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 10px;
          margin-bottom: 20px;
        }
        .summary-card {
          border: 1px solid #e2e8f0;
          border-radius: 6px;
          padding: 8px 12px;
          background-color: #f8fafc;
          text-align: center;
        }
        .summary-card .number {
          font-size: 18px;
          font-weight: 800;
          color: #1e3a8a;
        }
        .summary-card .label {
          font-size: 10px;
          color: #64748b;
          text-transform: uppercase;
          margin-top: 2px;
        }
        h2 {
          font-size: 14px;
          font-weight: 700;
          color: #1e3a8a;
          margin: 16px 0 8px 0;
          border-left: 4px solid #2563eb;
          padding-left: 8px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 18px;
        }
        th, td {
          border: 1px solid #cbd5e1;
          padding: 6px 8px;
          font-size: 11px;
        }
        th {
          background-color: #f1f5f9;
          font-weight: 700;
          color: #1e293b;
          text-align: left;
        }
        .footer {
          margin-top: 30px;
          display: flex;
          justify-content: space-between;
          page-break-inside: avoid;
        }
        .signature-box {
          text-align: center;
          width: 200px;
        }
        .signature-title {
          font-weight: 700;
          margin-bottom: 50px;
        }
        .signature-name {
          font-weight: 700;
          color: #1e3a8a;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="header-left">
          ${agencyName}<br />
          <span style="font-size: 11px; font-weight: normal; color: #475569;">HỆ THỐNG QUẢN LÝ LỊCH TRỰC NỘI BỘ</span>
        </div>
        <div class="header-right">
          CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM<br />
          Độc lập - Tự do - Hạnh phúc<br />
          <span style="font-style: italic;">Thời gian xuất: ${exportDate}</span>
        </div>
      </div>

      <div class="title-block">
        <h1>${reportTitle}</h1>
        <p>Giai đoạn từ ngày: <b>${formatDateVN(summary.startDate)}</b> đến ngày: <b>${formatDateVN(summary.endDate)}</b></p>
      </div>

      <div class="summary-grid">
        <div class="summary-card">
          <div class="number">${summary.totalDays}</div>
          <div class="label">Tổng ngày ca trực</div>
        </div>
        <div class="summary-card">
          <div class="number" style="color: #16a34a;">${summary.sufficientDays}</div>
          <div class="label">Ngày đủ người</div>
        </div>
        <div class="summary-card">
          <div class="number" style="color: #dc2626;">${summary.understaffedDays}</div>
          <div class="label">Ngày thiếu người</div>
        </div>
        <div class="summary-card">
          <div class="number" style="color: #d97706;">${summary.overstaffedDays}</div>
          <div class="label">Ngày vượt số lượng</div>
        </div>
      </div>

      <h2>I. BẢNG CHI TIẾT LỊCH PHÂN CÔNG TRỰC THEO NGÀY</h2>
      <table>
        <thead>
          <tr>
            <th style="width: 25px; text-align: center;">STT</th>
            <th style="width: 105px;">Ngày trực</th>
            <th style="width: 45px; text-align: center;">YC</th>
            <th style="width: 45px; text-align: center;">TT</th>
            <th style="width: 95px;">Trạng thái</th>
            <th>Nhân sự phân công</th>
            <th style="width: 120px;">Ghi chú</th>
          </tr>
        </thead>
        <tbody>
          ${scheduleRows || '<tr><td colspan="7" style="text-align: center; color: #64748b;">Không có ca trực nào trong giai đoạn này</td></tr>'}
        </tbody>
      </table>

      <h2>II. THỐNG KÊ SỐ CA TRỰC THEO TỪNG NHÂN SỰ</h2>
      <table>
        <thead>
          <tr>
            <th style="width: 30px; text-align: center;">STT</th>
            <th>Họ và tên</th>
            <th style="width: 80px;">Mã NV</th>
            <th>Phòng ban</th>
            <th>Chức vụ</th>
            <th style="width: 70px; text-align: center;">Tổng ca</th>
          </tr>
        </thead>
        <tbody>
          ${personnelRows || '<tr><td colspan="6" style="text-align: center; color: #64748b;">Chưa có dữ liệu nhân sự tham gia</td></tr>'}
        </tbody>
      </table>

      <div class="footer">
        <div class="signature-box">
          <div class="signature-title">LÃNH ĐẠO ĐƠN VỊ<br /><span style="font-weight: normal; font-size: 10px;">(Ký, ghi rõ họ tên)</span></div>
        </div>
        <div class="signature-box">
          <div class="signature-title">${reporterTitle.toUpperCase()}<br /><span style="font-weight: normal; font-size: 10px;">(Ký, ghi rõ họ tên)</span></div>
          <div class="signature-name">${reporterName}</div>
        </div>
      </div>
    </body>
    </html>
  `;

  if (Platform.OS === 'web') {
    await Print.printAsync({ html });
    return 'web-print';
  }

  // Print to temporary PDF file
  const { uri } = await Print.printToFileAsync({
    html,
    base64: false,
  });

  // Share file if supported
  const isAvailable = await Sharing.isAvailableAsync();
  if (isAvailable) {
    await Sharing.shareAsync(uri, {
      UTI: '.pdf',
      mimeType: 'application/pdf',
      dialogTitle: 'Chia sẻ báo cáo lịch trực PDF',
    });
  }

  return uri;
}
