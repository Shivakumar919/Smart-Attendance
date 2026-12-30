import {
  Search,
  Trash2,
  ArrowUpDown,
  CheckCircle2,
  ClipboardList,
} from 'lucide-react';
import type {
  AttendanceRecord,
  DepartmentFilterOption,
  SortOrder,
} from '../types/attendance';
import type { ExportFormat } from '../utils/exportAttendance';
import { DepartmentFilter } from './DepartmentFilter';
import { DownloadAttendance } from './DownloadAttendance';

interface PresentStudentsProps {
  records: AttendanceRecord[];
  totalCount: number;
  cseCount: number;
  eceCount: number;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  departmentFilter: DepartmentFilterOption;
  onDepartmentFilterChange: (filter: DepartmentFilterOption) => void;
  sortOrder: SortOrder;
  onToggleSort: () => void;
  onDownload: (scope: DepartmentFilterOption, format: ExportFormat) => void;
  onClearAll: () => void;
}

export function PresentStudents({
  records,
  totalCount,
  cseCount,
  eceCount,
  searchQuery,
  onSearchChange,
  departmentFilter,
  onDepartmentFilterChange,
  sortOrder,
  onToggleSort,
  onDownload,
  onClearAll,
}: PresentStudentsProps) {
  return (
    <section className="bg-white border border-[#E2E8F0] rounded-lg p-5 shadow-xs space-y-4">
      {/* Top bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-[#1E293B]">
            Present Students
          </h2>
          <span className="px-2 py-0.5 text-xs font-medium bg-[#F8FAFC] text-[#64748B] border border-[#E2E8F0] rounded-full">
            {totalCount}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <DownloadAttendance
            totalCount={totalCount}
            cseCount={cseCount}
            eceCount={eceCount}
            onDownload={onDownload}
          />
          <button
            type="button"
            onClick={onClearAll}
            disabled={totalCount === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[#64748B] hover:text-red-600 bg-white hover:bg-red-50 border border-[#E2E8F0] rounded-md transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-[#64748B]"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All</span>
          </button>
        </div>
      </div>

      {/* Search and Sort */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by QR ID..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-md text-[#1E293B] placeholder-[#64748B]/70 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
          />
        </div>
        <button
          type="button"
          onClick={onToggleSort}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1E293B] bg-[#F8FAFC] hover:bg-slate-100 border border-[#E2E8F0] rounded-md transition-colors cursor-pointer shrink-0"
        >
          <ArrowUpDown className="w-3.5 h-3.5 text-[#64748B]" />
          <span>{sortOrder === 'newest' ? 'Newest First' : 'Oldest First'}</span>
        </button>
      </div>

      {/* Department Filter */}
      <DepartmentFilter
        selected={departmentFilter}
        onChange={onDepartmentFilterChange}
        filteredCount={records.length}
      />

      {/* Table */}
      <div className="border border-[#E2E8F0] rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-medium text-[#64748B] uppercase tracking-wider">
                <th className="py-3 px-4 w-16">S.No</th>
                <th className="py-3 px-4">QR ID</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Scan Time</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-sm">
              {records.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 px-4 text-center">
                    <div className="flex flex-col items-center justify-center text-[#64748B]">
                      <ClipboardList className="w-8 h-8 mb-2 opacity-60" />
                      <p className="text-sm font-medium text-[#1E293B]">
                        {totalCount === 0
                          ? 'No students scanned yet'
                          : 'No matching records found'}
                      </p>
                      <p className="text-xs mt-1">
                        {totalCount === 0
                          ? 'Scan a student ID QR code or use manual input to mark attendance.'
                          : 'Try adjusting your search query or department filter.'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                records.map((record, index) => (
                  <tr
                    key={record.id}
                    className="hover:bg-[#F8FAFC] transition-colors"
                  >
                    <td className="py-3 px-4 text-[#64748B]">{index + 1}</td>
                    <td className="py-3 px-4 font-mono font-medium text-[#1E293B]">
                      {record.qrId}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-sm text-xs font-medium border ${
                          record.department === 'CSE'
                            ? 'bg-blue-50 text-[#2563EB] border-blue-200'
                            : 'bg-slate-100 text-[#1E293B] border-[#E2E8F0]'
                        }`}
                      >
                        {record.department}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#64748B] whitespace-nowrap">
                      {record.scanTime}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#16A34A]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{record.status}</span>
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
