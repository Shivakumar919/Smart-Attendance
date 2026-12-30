import * as XLSX from 'xlsx';
import type { AttendanceRecord, DepartmentFilterOption } from '../types/attendance';

export type ExportFormat = 'csv' | 'xlsx';

function getFileName(scope: DepartmentFilterOption, format: ExportFormat): string {
  const prefix =
    scope === 'ALL'
      ? 'All_Present_Attendance'
      : scope === 'CSE'
        ? 'CSE_Present_Attendance'
        : 'ECE_Present_Attendance';
  return `${prefix}.${format}`;
}

function escapeCsvField(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportAttendanceRecords(
  records: AttendanceRecord[],
  scope: DepartmentFilterOption,
  format: ExportFormat
): { ok: boolean; count: number; message: string } {
  const scopedRecords =
    scope === 'ALL' ? records : records.filter((r) => r.department === scope);

  if (scopedRecords.length === 0) {
    const label = scope === 'ALL' ? 'present students' : `${scope} department`;
    return {
      ok: false,
      count: 0,
      message: `No attendance records found for ${label}.`,
    };
  }

  const filename = getFileName(scope, format);

  if (format === 'csv') {
    const headers = ['S.No', 'QR ID', 'Department', 'Scan Date', 'Scan Time', 'Status'];
    const rows = scopedRecords.map((record, index) => [
      index + 1,
      record.qrId,
      record.department,
      record.scanDate,
      record.scanTime,
      record.status,
    ]);

    const csvContent = [
      headers.map(escapeCsvField).join(','),
      ...rows.map((row) => row.map(escapeCsvField).join(',')),
    ].join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    triggerDownload(blob, filename);
  } else {
    const worksheetData = scopedRecords.map((record, index) => ({
      'S.No': index + 1,
      'QR ID': record.qrId,
      Department: record.department,
      'Scan Date': record.scanDate,
      'Scan Time': record.scanTime,
      Status: record.status,
    }));

    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    worksheet['!cols'] = [
      { wch: 8 },
      { wch: 18 },
      { wch: 14 },
      { wch: 16 },
      { wch: 14 },
      { wch: 12 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Attendance');
    XLSX.writeFile(workbook, filename);
  }

  return {
    ok: true,
    count: scopedRecords.length,
    message: 'Attendance report downloaded successfully.',
  };
}
