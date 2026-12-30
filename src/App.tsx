import { useState, useMemo, useCallback } from 'react';
import type {
  AttendanceRecord,
  DepartmentFilterOption,
  DepartmentIdentificationResult,
  ScanNotificationState,
  SortOrder,
} from './types/attendance';
import { identifyDepartment } from './utils/identifyDepartment';
import {
  createAttendanceRecord,
  filterAndSortRecords,
} from './utils/attendanceHelpers';
import {
  exportAttendanceRecords,
  type ExportFormat,
} from './utils/exportAttendance';
import { Header } from './components/Header';
import { AttendanceStats } from './components/AttendanceStats';
import { QRScanner } from './components/QRScanner';
import { PresentStudents } from './components/PresentStudents';

export function App() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] =
    useState<DepartmentFilterOption>('ALL');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [latestScan, setLatestScan] = useState<{
    qrId: string;
    department: DepartmentIdentificationResult;
  } | null>(null);
  const [notification, setNotification] =
    useState<ScanNotificationState | null>(null);

  const showNotification = useCallback(
    (
      type: ScanNotificationState['type'],
      message: string,
      qrId?: string,
      department?: DepartmentIdentificationResult
    ) => {
      setNotification({
        id: Date.now(),
        type,
        message,
        qrId,
        department,
      });
    },
    []
  );

  const handleQrDetected = useCallback(
    (rawValue: string) => {
      const qrId = rawValue.trim();
      const department = identifyDepartment(qrId);

      if (department === 'INVALID') {
        setLatestScan(null);
        showNotification('error', 'Invalid QR ID. Please scan a valid student ID.');
        return;
      }

      setLatestScan({ qrId, department });

      if (department === 'UNKNOWN') {
        showNotification(
          'error',
          'Unknown department. Could not identify ECE (04) or CSE (05) from this QR ID.',
          qrId,
          department
        );
        return;
      }

      setRecords((prev) => {
        const alreadyPresent = prev.some((record) => record.qrId === qrId);
        if (alreadyPresent) {
          showNotification(
            'warning',
            'Already scanned – Student is present.',
            qrId,
            department
          );
          return prev;
        }

        const newRecord = createAttendanceRecord(qrId, department);
        showNotification(
          'success',
          'Student identified successfully.',
          qrId,
          department
        );
        return [newRecord, ...prev];
      });
    },
    [showNotification]
  );

  const cseCount = useMemo(
    () => records.filter((r) => r.department === 'CSE').length,
    [records]
  );

  const eceCount = useMemo(
    () => records.filter((r) => r.department === 'ECE').length,
    [records]
  );

  const filteredRecords = useMemo(
    () =>
      filterAndSortRecords(records, departmentFilter, searchQuery, sortOrder),
    [records, departmentFilter, searchQuery, sortOrder]
  );

  const handleToggleSort = useCallback(() => {
    setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'));
  }, []);

  const handleDownload = useCallback(
    (scope: DepartmentFilterOption, format: ExportFormat) => {
      const result = exportAttendanceRecords(records, scope, format);
      showNotification(result.ok ? 'success' : 'warning', result.message);
    },
    [records, showNotification]
  );

  const handleClearAll = useCallback(() => {
    if (records.length === 0) return;
    const confirmed = window.confirm(
      'Are you sure you want to clear all attendance records? This action cannot be undone.'
    );
    if (!confirmed) return;

    setRecords([]);
    setSearchQuery('');
    setDepartmentFilter('ALL');
    setLatestScan(null);
    setNotification(null);
  }, [records.length]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] flex flex-col">
      <Header isScanning={isScanning} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <AttendanceStats
          totalPresent={records.length}
          csePresent={cseCount}
          ecePresent={eceCount}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5">
            <QRScanner
              isScanning={isScanning}
              onScanningChange={setIsScanning}
              onQrDetected={handleQrDetected}
              latestScan={latestScan}
              notification={notification}
            />
          </div>

          <div className="lg:col-span-7">
            <PresentStudents
              records={filteredRecords}
              totalCount={records.length}
              cseCount={cseCount}
              eceCount={eceCount}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              departmentFilter={departmentFilter}
              onDepartmentFilterChange={setDepartmentFilter}
              sortOrder={sortOrder}
              onToggleSort={handleToggleSort}
              onDownload={handleDownload}
              onClearAll={handleClearAll}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
