import { Users, Cpu, CircuitBoard } from 'lucide-react';

interface AttendanceStatsProps {
  totalPresent: number;
  csePresent: number;
  ecePresent: number;
}

export function AttendanceStats({
  totalPresent,
  csePresent,
  ecePresent,
}: AttendanceStatsProps) {
  return (
    <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 shadow-xs flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-[#64748B] uppercase tracking-wider">
            Total Present
          </p>
          <p className="text-2xl font-semibold text-[#1E293B] mt-1">
            {totalPresent}
          </p>
        </div>
        <div className="w-10 h-10 rounded-md bg-blue-50 text-[#2563EB] flex items-center justify-center">
          <Users className="w-5 h-5" />
        </div>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 shadow-xs flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-[#64748B] uppercase tracking-wider">
            CSE Present
          </p>
          <p className="text-2xl font-semibold text-[#1E293B] mt-1">
            {csePresent}
          </p>
        </div>
        <div className="w-10 h-10 rounded-md bg-slate-100 text-[#1E293B] flex items-center justify-center">
          <Cpu className="w-5 h-5" />
        </div>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 shadow-xs flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-[#64748B] uppercase tracking-wider">
            ECE Present
          </p>
          <p className="text-2xl font-semibold text-[#1E293B] mt-1">
            {ecePresent}
          </p>
        </div>
        <div className="w-10 h-10 rounded-md bg-slate-100 text-[#1E293B] flex items-center justify-center">
          <CircuitBoard className="w-5 h-5" />
        </div>
      </div>
    </section>
  );
}
