import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import type { AppNotification } from '../types/pdf';

interface NotificationBannerProps {
  notifications: AppNotification[];
  onDismiss: (id: string) => void;
}

export function NotificationBanner({ notifications, onDismiss }: NotificationBannerProps) {
  if (notifications.length === 0) return null;

  return (
    <div className="space-y-2.5" aria-live="polite">
      {notifications.map((item) => {
        const styles = {
          error:
            'border-red-200 bg-red-50/90 text-red-900 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200',
          warning:
            'border-amber-200 bg-amber-50/90 text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-200',
          success:
            'border-emerald-200 bg-emerald-50/90 text-emerald-950 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200',
          info: 'border-blue-200 bg-blue-50/90 text-blue-950 dark:border-blue-900/60 dark:bg-blue-950/50 dark:text-blue-200',
        }[item.type];

        const iconColor = {
          error: 'text-red-600 dark:text-red-400',
          warning: 'text-amber-600 dark:text-amber-400',
          success: 'text-emerald-600 dark:text-emerald-400',
          info: 'text-blue-600 dark:text-blue-400',
        }[item.type];

        const Icon = {
          error: AlertCircle,
          warning: AlertTriangle,
          success: CheckCircle2,
          info: Info,
        }[item.type];

        return (
          <div
            key={item.id}
            role={item.type === 'error' ? 'alert' : 'status'}
            className={`flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${styles}`}
          >
            <div className="flex items-start gap-2.5">
              <Icon className={`mt-0.5 h-4.5 w-4.5 shrink-0 ${iconColor}`} aria-hidden="true" />
              <div>
                <p className="font-semibold leading-snug">{item.title}</p>
                <p className="mt-0.5 whitespace-pre-line text-xs leading-relaxed opacity-90 sm:text-sm">
                  {item.message}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(item.id)}
              aria-label={`Dismiss ${item.title} notification`}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current sm:h-8 sm:w-8"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
