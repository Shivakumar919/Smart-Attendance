import type { DepartmentFilterOption } from '../types/attendance';

interface DepartmentFilterProps {
  selected: DepartmentFilterOption;
  onChange: (filter: DepartmentFilterOption) => void;
  filteredCount: number;
}

const OPTIONS: { value: DepartmentFilterOption; label: string }[] = [
  { value: 'ALL', label: 'All Departments' },
  { value: 'CSE', label: 'CSE' },
  { value: 'ECE', label: 'ECE' },
];

export function DepartmentFilter({
  selected,
  onChange,
  filteredCount,
}: DepartmentFilterProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="inline-flex rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-0.5">
        {OPTIONS.map((option) => {
          const isActive = selected === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                isActive
                  ? 'bg-white text-[#2563EB] shadow-xs'
                  : 'text-[#64748B] hover:text-[#1E293B]'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      <span className="text-xs text-[#64748B]">
        Showing <strong className="text-[#1E293B]">{filteredCount}</strong>{' '}
        {filteredCount === 1 ? 'record' : 'records'}
      </span>
    </div>
  );
}
