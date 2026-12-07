import { CopyButton } from './CopyButton';

interface ToolHeaderProps {
  headingId: string;
  categoryLabel: string;
  title: string;
  description: string;
  summaryText?: string;
  copySummaryLabel: string;
  copiedLabel: string;
}

export function ToolHeader({
  headingId,
  categoryLabel,
  title,
  description,
  summaryText,
  copySummaryLabel,
  copiedLabel,
}: ToolHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-[#262C3A]">
      <div className="min-w-0">
        <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
          {categoryLabel}
        </p>
        <h1 id={headingId} tabIndex={-1} className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 mt-1 text-balance">
          {title}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1.5 max-w-3xl">
          {description}
        </p>
      </div>
      {summaryText ? (
        <div className="shrink-0">
          <CopyButton
            value={summaryText}
            label={copySummaryLabel}
            copiedLabel={copiedLabel}
          />
        </div>
      ) : null}
    </div>
  );
}
