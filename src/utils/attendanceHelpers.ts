import type {
  AttendanceRecord,
  Department,
  DepartmentFilterOption,
  SortOrder,
} from '../types/attendance';

export function formatScanDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
}

export function formatScanTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function createAttendanceRecord(
  qrId: string,
  department: Department,
  now: Date = new Date()
): AttendanceRecord {
  return {
    id: `${qrId}-${now.getTime()}`,
    qrId,
    department,
    scanDate: formatScanDate(now),
    scanTime: formatScanTime(now),
    timestamp: now.getTime(),
    status: 'Present',
  };
}

export function filterAndSortRecords(
  records: AttendanceRecord[],
  departmentFilter: DepartmentFilterOption,
  searchQuery: string,
  sortOrder: SortOrder
): AttendanceRecord[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = records.filter((record) => {
    const matchesDepartment =
      departmentFilter === 'ALL' || record.department === departmentFilter;
    const matchesSearch =
      !normalizedQuery || record.qrId.toLowerCase().includes(normalizedQuery);
    return matchesDepartment && matchesSearch;
  });

  return [...filtered].sort((a, b) =>
    sortOrder === 'newest' ? b.timestamp - a.timestamp : a.timestamp - b.timestamp
  );
}
