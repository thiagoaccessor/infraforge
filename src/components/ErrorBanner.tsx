import { AlertTriangle } from 'lucide-react';

interface ErrorBannerProps {
  title: string;
  message: string;
}

export function ErrorBanner({ title, message }: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 p-4 rounded-xl border border-red-200 bg-red-50/80 text-red-900 dark:border-red-900/60 dark:bg-red-950/35 dark:text-red-200"
    >
      <AlertTriangle
        className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5"
        aria-hidden="true"
      />
      <div className="min-w-0">
        <p className="text-sm font-semibold text-red-900 dark:text-red-100">{title}</p>
        <p className="text-sm text-red-800 dark:text-red-200/90 mt-0.5 break-words">{message}</p>
      </div>
    </div>
  );
}
