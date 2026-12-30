import { useState, type FormEvent } from 'react';
import { Keyboard } from 'lucide-react';

interface ManualQRInputProps {
  onIdentify: (qrValue: string) => void;
}

export function ManualQRInput({ onIdentify }: ManualQRInputProps) {
  const [value, setValue] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onIdentify(value);
    setValue('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="pt-4 border-t border-[#E2E8F0] space-y-2"
    >
      <label
        htmlFor="manual-qr-input"
        className="flex items-center gap-1.5 text-xs font-medium text-[#64748B]"
      >
        <Keyboard className="w-3.5 h-3.5" />
        <span>Enter QR ID</span>
      </label>
      <div className="flex gap-2">
        <input
          id="manual-qr-input"
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Example: 24R91A1201"
          className="flex-1 min-w-0 px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-md text-[#1E293B] placeholder-[#64748B]/70 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
        />
        <button
          type="submit"
          className="px-3.5 py-2 text-sm font-medium text-[#1E293B] bg-[#F8FAFC] hover:bg-slate-100 border border-[#E2E8F0] rounded-md transition-colors cursor-pointer shrink-0"
        >
          Identify Student
        </button>
      </div>
    </form>
  );
}
