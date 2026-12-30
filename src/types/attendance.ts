export type Department = 'ECE' | 'CSE';

export type DepartmentIdentificationResult = Department | 'UNKNOWN' | 'INVALID';

export type DepartmentFilterOption = 'ALL' | Department;

export type SortOrder = 'newest' | 'oldest';

export interface AttendanceRecord {
  id: string;
  qrId: string;
  department: Department;
  scanDate: string;
  scanTime: string;
  timestamp: number;
  status: 'Present';
}

export interface ScanNotificationState {
  id: number;
  type: 'success' | 'warning' | 'error';
  message: string;
  qrId?: string;
  department?: DepartmentIdentificationResult;
}
