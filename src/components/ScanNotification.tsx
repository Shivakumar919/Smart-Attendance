import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import type { ScanNotificationState } from '../types/attendance';

interface ScanNotificationProps {
  notification: ScanNotificationState | null;
}

export function ScanNotification({ notification }: ScanNotificationProps) {
  if (!notification) return null;

  const styles = {
    success: 'bg-green-50 border-green-200 text-[#16A34A]',
    warning: 'bg-amber-50 border-amber-200 text-amber-700',
    error: 'bg-red-50 border-red-200 text-red-700',
  }[notification.type];

  const Icon =
    notification.type === 'success'
      ? CheckCircle2
      : notification.type === 'warning'
        ? AlertTriangle
        : XCircle;

  return (
    <div
      role="status"
      className={`flex items-start gap-2.5 p-3 rounded-md border text-sm ${styles}`}
    >
      <Icon className="w-4 h-4 mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="font-medium leading-snug">{notification.message}</p>
        {notification.qrId && (
          <p className="text-xs opacity-90 mt-0.5 font-mono">
            QR ID: {notification.qrId}
            {notification.department ? ` • ${notification.department}` : ''}
          </p>
        )}
      </div>
    </div>
  );
}
