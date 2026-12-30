import { useState, useRef, useEffect } from 'react';
import { Download, ChevronDown, FileSpreadsheet, FileText } from 'lucide-react';
import type { DepartmentFilterOption } from '../types/attendance';
import type { ExportFormat } from '../utils/exportAttendance';

interface DownloadAttendanceProps {
  totalCount: number;
  cseCount: number;
  eceCount: number;
  onDownload: (scope: DepartmentFilterOption, format: ExportFormat) => void;
}

export function DownloadAttendance({
  totalCount,
  cseCount,
  eceCount,
  onDownload,
}: DownloadAttendanceProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (scope: DepartmentFilterOption, format: ExportFormat) => {
    onDownload(scope, format);
    setIsOpen(false);
  };

  const groups: {
    scope: DepartmentFilterOption;
    label: string;
    count: number;
  }[] = [
    { scope: 'ALL', label: 'Download All', count: totalCount },
    { scope: 'CSE', label: 'Download CSE', count: cseCount },
    { scope: 'ECE', label: 'Download ECE', count: eceCount },
  ];

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-white bg-[#2563EB] hover:bg-blue-700 rounded-md transition-colors cursor-pointer"
      >
        <Download className="w-4 h-4" />
        <span>Download Attendance</span>
        <ChevronDown className="w-4 h-4" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 bg-white border border-[#E2E8F0] rounded-lg shadow-lg z-30 py-1.5">
          {groups.map((group, idx) => (
            <div
              key={group.scope}
              className={`px-3 py-2 ${
                idx < groups.length - 1 ? 'border-b border-[#E2E8F0]' : ''
              }`}
            >
              <div className="flex items-center justify-between text-xs font-medium text-[#1E293B] mb-1.5">
                <span>
                  {group.label} ({group.count})
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSelect(group.scope, 'csv')}
                  className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#1E293B] bg-[#F8FAFC] hover:bg-slate-100 border border-[#E2E8F0] rounded-sm transition-colors cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-[#64748B]" />
                  <span>CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelect(group.scope, 'xlsx')}
                  className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#1E293B] bg-[#F8FAFC] hover:bg-slate-100 border border-[#E2E8F0] rounded-sm transition-colors cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-[#16A34A]" />
                  <span>Excel (.xlsx)</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
