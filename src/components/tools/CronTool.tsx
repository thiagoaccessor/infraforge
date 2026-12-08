import { Info, RefreshCw, RotateCcw } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import type { TranslationBundle } from '../../i18n/translations';
import { analyzeCronExpression } from '../../tools/cron';
import type { Language } from '../../types/infraforge';
import { CopyButton } from '../CopyButton';
import { ErrorBanner } from '../ErrorBanner';
import { ToolHeader } from '../ToolHeader';

interface CronToolProps {
  t: TranslationBundle;
  language: Language;
}

const EXAMPLES = [
  { label: '*/15 * * * *', value: '*/15 * * * *' },
  { label: '0 3 * * *', value: '0 3 * * *' },
  { label: '0 9 * * 1-5', value: '0 9 * * 1-5' },
  { label: '0 0 1 * *', value: '0 0 1 * *' },
  { label: '0 12 15 JAN,JUL MON', value: '0 12 15 JAN,JUL MON' },
];

export function CronTool({ t, language }: CronToolProps) {
  const [expression, setExpression] = useState('*/15 * * * *');
  const [submittedExpr, setSubmittedExpr] = useState<string | null>('*/15 * * * *');
  const [referenceDate, setReferenceDate] = useState<Date>(() => new Date());

  const parts = expression.trim().split(/\s+/);
  const fieldValues = [
    parts[0] ?? '*',
    parts[1] ?? '*',
    parts[2] ?? '*',
    parts[3] ?? '*',
    parts[4] ?? '*',
  ];

  const result = useMemo(
    () =>
      submittedExpr !== null ? analyzeCronExpression(submittedExpr, referenceDate, 5) : null,
    [submittedExpr, referenceDate]
  );

  const updateSingleField = (index: number, nextVal: string) => {
    const tokens = expression.trim() ? expression.trim().split(/\s+/) : ['*', '*', '*', '*', '*'];
    while (tokens.length < 5) tokens.push('*');
    const updated = tokens.slice(0, 5);
    updated[index] = nextVal.replace(/\s+/g, '') || '';
    const joined = updated.join(' ');
    setExpression(joined);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setReferenceDate(new Date());
    setSubmittedExpr(expression);
  };

  const handleExample = (val: string) => {
    setExpression(val);
    setReferenceDate(new Date());
    setSubmittedExpr(val);
  };

  const handleRefreshNow = () => {
    setReferenceDate(new Date());
    if (expression.trim()) {
      setSubmittedExpr(expression);
    }
  };

  const handleClear = () => {
    setExpression('');
    setSubmittedExpr(null);
  };

  const summaryText =
    result && result.ok
      ? [
          `${result.fields.raw}`,
          `${result.description[language]}`,
          ...result.nextExecutions.map((run, idx) => `${idx + 1}. ${run.formattedUtc}`),
        ].join('\n')
      : undefined;

  const fieldMeta: {
    key: keyof TranslationBundle['cron']['fieldNames'];
    index: number;
  }[] = [
    { key: 'minute', index: 0 },
    { key: 'hour', index: 1 },
    { key: 'dom', index: 2 },
    { key: 'month', index: 3 },
    { key: 'dow', index: 4 },
  ];

  return (
    <section aria-labelledby="cron-tool-heading" className="space-y-6">
      <ToolHeader
        headingId="cron-tool-heading"
        categoryLabel={t.app.categories.automation}
        title={t.tools.cron.name}
        description={t.tools.cron.description}
        summaryText={summaryText}
        copySummaryLabel={t.common.copyAll}
        copiedLabel={t.common.copied}
      />

      <form
        onSubmit={handleSubmit}
        className="p-5 sm:p-6 rounded-xl bg-white dark:bg-[#141821] border border-slate-200 dark:border-[#262C3A] space-y-5"
      >
        <div>
          <label
            htmlFor="cron-expression-input"
            className="block text-sm font-medium text-slate-900 dark:text-slate-100"
          >
            {t.cron.expressionLabel}
          </label>
          <p id="cron-compat-note" className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            {t.cron.compatibilityNote}
          </p>
          <div className="mt-2 flex flex-col sm:flex-row gap-3">
            <input
              id="cron-expression-input"
              aria-describedby="cron-compat-note"
              type="text"
              value={expression}
              onChange={(e) => setExpression(e.target.value)}
              placeholder={t.cron.expressionPlaceholder}
              spellCheck={false}
              autoComplete="off"
              className="flex-1 h-11 px-3.5 rounded-lg border border-slate-300 dark:border-[#2E3648] bg-white dark:bg-[#0D1017] text-slate-900 dark:text-slate-100 font-mono text-base placeholder:text-slate-400 dark:placeholder:text-slate-500"
            />
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="submit"
                className="h-11 px-5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.cron.evaluateAction}
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 h-11 px-4 rounded-lg border border-slate-200 dark:border-[#2A3142] bg-white dark:bg-[#1A1F2B] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#222838] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.common.clear}</span>
              </button>
            </div>
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2.5">
            {t.cron.builderTitle}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {fieldMeta.map((meta) => (
              <div key={meta.key}>
                <label
                  htmlFor={`cron-field-${meta.key}`}
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  {t.cron.fieldNames[meta.key]}
                </label>
                <input
                  id={`cron-field-${meta.key}`}
                  type="text"
                  value={fieldValues[meta.index]}
                  onChange={(e) => updateSingleField(meta.index, e.target.value)}
                  spellCheck={false}
                  autoComplete="off"
                  className="mt-1 w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2A3142] bg-slate-50 dark:bg-[#0D1017] text-slate-900 dark:text-slate-100 font-mono text-sm text-center"
                />
                <span className="block text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-1 text-center">
                  {t.cron.fieldRanges[meta.key]}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-[#1E2432] flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
            {t.common.examples}:
          </span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex.value}
              type="button"
              onClick={() => handleExample(ex.value)}
              className="h-9 px-3 rounded-lg border border-slate-200 dark:border-[#2A3142] bg-slate-50 hover:bg-slate-100 dark:bg-[#0D1017] dark:hover:bg-[#1A1F2B] text-slate-700 dark:text-slate-300 font-mono text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {ex.label}
            </button>
          ))}
        </div>
      </form>

      {result && !result.ok ? (
        <ErrorBanner
          title={t.common.validationError}
          message={
            result.detail
              ? `${t.cron.errors[result.errorCode]} (${result.detail})`
              : t.cron.errors[result.errorCode]
          }
        />
      ) : null}

      {result && result.ok ? (
        <div className="space-y-6">
          <div className="p-5 sm:p-6 rounded-xl bg-white dark:bg-[#141821] border border-slate-200 dark:border-[#262C3A] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2
                className="text-xs font-semibold text-blue-600 dark:text-blue-400"
              >
                {t.cron.humanSummaryLabel}
              </h2>
              <CopyButton
                value={result.fields.raw}
                label={t.common.copy}
                copiedLabel={t.common.copied}
                size="sm"
              />
            </div>

            <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {result.description[language]}
            </p>

            {result.domDowOrSemantics ? (
              <div className="flex items-start gap-2 pt-2 text-xs text-slate-600 dark:text-slate-400">
                <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{t.cron.orSemanticsNote}</span>
              </div>
            ) : null}
          </div>

          <div className="rounded-xl bg-white dark:bg-[#141821] border border-slate-200 dark:border-[#262C3A] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-[#262C3A] flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t.cron.nextExecutionsTitle}
              </h3>
              <button
                type="button"
                onClick={handleRefreshNow}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-[#2A3142] bg-slate-50 dark:bg-[#1A1F2B] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#222838] text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t.cron.refreshNow}</span>
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-[#262C3A] text-xs font-medium text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-5 w-14">{t.cron.executionColIndex}</th>
                    <th className="py-2.5 px-5">{t.cron.executionColUtc}</th>
                    <th className="py-2.5 px-5">{t.cron.executionColIso}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1E2432] text-sm">
                  {result.nextExecutions.map((run, index) => (
                    <tr
                      key={run.isoUtc}
                      className="hover:bg-slate-50/70 dark:hover:bg-[#191E2A]/60"
                    >
                      <td className="py-3 px-5 font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {index + 1}
                      </td>
                      <td className="py-3 px-5 font-mono font-medium text-slate-900 dark:text-slate-100 tabular-nums whitespace-nowrap">
                        {run.formattedUtc}
                      </td>
                      <td className="py-3 px-5 font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                        {run.isoUtc}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
