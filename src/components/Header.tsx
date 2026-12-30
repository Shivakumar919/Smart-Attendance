import { QrCode, Calendar } from 'lucide-react';

interface HeaderProps {
  isScanning: boolean;
}

export function Header({ isScanning }: HeaderProps) {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <header className="bg-white border-b border-[#E2E8F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-[#2563EB] text-white flex items-center justify-center shrink-0">
            <QrCode className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-[#1E293B] leading-tight">
              SmartQR
            </h1>
            <p className="text-xs text-[#64748B]">Student Attendance Viewer</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#64748B]">
            <Calendar className="w-3.5 h-3.5" />
            <span>{today}</span>
          </div>

          <div
            className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-medium border ${
              isScanning
                ? 'bg-green-50 text-[#16A34A] border-green-200'
                : 'bg-[#F8FAFC] text-[#64748B] border-[#E2E8F0]'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isScanning ? 'bg-[#16A34A] animate-pulse' : 'bg-[#64748B]'
              }`}
            />
            <span>{isScanning ? 'Scanner Active' : 'Scanner Idle'}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
