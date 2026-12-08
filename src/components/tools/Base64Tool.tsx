import { ArrowUpDown, Info, RotateCcw } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import type { TranslationBundle } from '../../i18n/translations';
import { decodeBase64Utf8, encodeBase64Utf8 } from '../../tools/base64';
import { CopyButton } from '../CopyButton';
import { ErrorBanner } from '../ErrorBanner';
import { ToolHeader } from '../ToolHeader';

interface Base64ToolProps {
  t: TranslationBundle;
}

type Base64Mode = 'encode' | 'decode';

type ExampleKey = keyof TranslationBundle['base64']['exampleLabels'];

const EXAMPLES: { key: ExampleKey; mode: Base64Mode; value: string; urlSafe?: boolean }[] = [
  {
    key: 'k8sSecret',
    mode: 'encode',
    value: 'db_url=postgres://infraforge:ação@10.0.1.12:5432/prod',
  },
  {
    key: 'jsonHeader',
    mode: 'encode',
    value: '{"service":"infraforge","env":"production","region":"sa-east-1"}',
  },
  {
    key: 'decodePayload',
    mode: 'decode',
    value: 'SW5mcmFGb3JnZSDigJQgU1JFIFRvb2xraXQg8J+agA==',
  },
];

export function Base64Tool({ t }: Base64ToolProps) {
  const [mode, setMode] = useState<Base64Mode>('encode');
  const [input, setInput] = useState('InfraForge — SRE Toolkit 🚀');
  const [urlSafe, setUrlSafe] = useState(false);
  const [omitPadding, setOmitPadding] = useState(false);
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(true);
  const [submitted, setSubmitted] = useState<{
    mode: Base64Mode;
    input: string;
    urlSafe: boolean;
    omitPadding: boolean;
    ignoreWhitespace: boolean;
  } | null>({
    mode: 'encode',
    input: 'InfraForge — SRE Toolkit 🚀',
    urlSafe: false,
    omitPadding: false,
    ignoreWhitespace: true,
  });

  const result = useMemo(() => submitted
    ? submitted.mode === 'encode'
      ? encodeBase64Utf8(submitted.input, {
          urlSafe: submitted.urlSafe,
          omitPadding: submitted.omitPadding,
        })
      : decodeBase64Utf8(submitted.input, {
          urlSafe: submitted.urlSafe,
          ignoreWhitespace: submitted.ignoreWhitespace,
        })
    : null, [submitted]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted({ mode, input, urlSafe, omitPadding, ignoreWhitespace });
  };

  const handleModeSwitch = (nextMode: Base64Mode) => {
    setMode(nextMode);
    if (input.length > 0) {
      setSubmitted({
        mode: nextMode,
        input,
        urlSafe,
        omitPadding,
        ignoreWhitespace,
      });
    }
  };

  const handleUseOutputAsInput = () => {
    if (!result || !result.ok) return;
    const nextMode: Base64Mode = mode === 'encode' ? 'decode' : 'encode';
    const nextInput = result.output;
    setMode(nextMode);
    setInput(nextInput);
    setSubmitted({
      mode: nextMode,
      input: nextInput,
      urlSafe,
      omitPadding,
      ignoreWhitespace,
    });
  };

  const handleExample = (ex: (typeof EXAMPLES)[number]) => {
    const nextUrlSafe = Boolean(ex.urlSafe);
    setMode(ex.mode);
    setInput(ex.value);
    setUrlSafe(nextUrlSafe);
    setSubmitted({
      mode: ex.mode,
      input: ex.value,
      urlSafe: nextUrlSafe,
      omitPadding,
      ignoreWhitespace,
    });
  };

  const handleClear = () => {
    setInput('');
    setSubmitted(null);
  };

  return (
    <section aria-labelledby="base64-tool-heading" className="space-y-6">
      <ToolHeader
        headingId="base64-tool-heading"
        categoryLabel={t.app.categories.data}
        title={t.tools.base64.name}
        description={t.tools.base64.description}
        summaryText={result && result.ok ? result.output : undefined}
        copySummaryLabel={t.common.copy}
        copiedLabel={t.common.copied}
      />

      <p
        role="note"
        className="flex items-start gap-2.5 p-4 rounded-xl border border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-900/60 dark:bg-blue-950/30 dark:text-blue-100 text-sm"
      >
        <Info className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
        <span>{t.base64.notEncryptionNotice}</span>
      </p>

      <form
        onSubmit={handleSubmit}
        className="p-5 sm:p-6 rounded-xl bg-white dark:bg-[#141821] border border-slate-200 dark:border-[#262C3A] space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="block text-sm font-medium text-slate-900 dark:text-slate-100">
              {t.base64.modeLabel}
            </span>
            <div
              role="group"
              aria-label={t.base64.modeLabel}
              className="mt-2 inline-flex p-1 rounded-lg bg-slate-100 dark:bg-[#0D1017] border border-slate-200 dark:border-[#262C3A]"
            >
              <button
                type="button"
                onClick={() => handleModeSwitch('encode')}
                aria-pressed={mode === 'encode'}
                className={`h-9 px-3.5 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'encode'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t.base64.encodeMode}
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch('decode')}
                aria-pressed={mode === 'decode'}
                className={`h-9 px-3.5 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'decode'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t.base64.decodeMode}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-700 dark:text-slate-300">
            <label className="inline-flex items-center gap-2 cursor-pointer min-h-[36px]">
              <input
                type="checkbox"
                checked={urlSafe}
                onChange={(e) => setUrlSafe(e.target.checked)}
                className="w-4 h-4 accent-blue-600 rounded"
              />
              <span>{t.base64.urlSafeOption}</span>
            </label>

            {mode === 'encode' ? (
              <label className="inline-flex items-center gap-2 cursor-pointer min-h-[36px]">
                <input
                  type="checkbox"
                  checked={omitPadding}
                  onChange={(e) => setOmitPadding(e.target.checked)}
                  className="w-4 h-4 accent-blue-600 rounded"
                />
                <span>{t.base64.omitPaddingOption}</span>
              </label>
            ) : (
              <label className="inline-flex items-center gap-2 cursor-pointer min-h-[36px]">
                <input
                  type="checkbox"
                  checked={ignoreWhitespace}
                  onChange={(e) => setIgnoreWhitespace(e.target.checked)}
                  className="w-4 h-4 accent-blue-600 rounded"
                />
                <span>{t.base64.ignoreWhitespaceOption}</span>
              </label>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="base64-input"
            className="block text-sm font-medium text-slate-900 dark:text-slate-100"
          >
            {t.common.inputLabel}
          </label>
          <textarea
            id="base64-input"
            rows={5}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              mode === 'encode'
                ? t.base64.inputPlaceholderEncode
                : t.base64.inputPlaceholderDecode
            }
            spellCheck={false}
            className="mt-2 w-full p-3.5 rounded-lg border border-slate-300 dark:border-[#2E3648] bg-white dark:bg-[#0D1017] text-slate-900 dark:text-slate-100 font-mono text-sm placeholder:text-slate-400 dark:placeholder:text-slate-500 resize-y"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="submit"
            className="h-11 px-5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {mode === 'encode' ? t.base64.runEncode : t.base64.runDecode}
          </button>

          {result && result.ok ? (
            <button
              type="button"
              onClick={handleUseOutputAsInput}
              className="inline-flex items-center gap-1.5 h-11 px-4 rounded-lg border border-slate-200 dark:border-[#2A3142] bg-white dark:bg-[#1A1F2B] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#222838] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowUpDown className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.base64.swapOutputToInput}</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 h-11 px-4 rounded-lg border border-slate-200 dark:border-[#2A3142] bg-white dark:bg-[#1A1F2B] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#222838] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.common.clear}</span>
          </button>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-[#1E2432] flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
            {t.common.examples}:
          </span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex.key}
              type="button"
              onClick={() => handleExample(ex)}
              className="h-9 px-3 rounded-lg border border-slate-200 dark:border-[#2A3142] bg-slate-50 hover:bg-slate-100 dark:bg-[#0D1017] dark:hover:bg-[#1A1F2B] text-slate-700 dark:text-slate-300 text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.base64.exampleLabels[ex.key]}
            </button>
          ))}
        </div>
      </form>

      {result && !result.ok ? (
        <ErrorBanner
          title={t.common.validationError}
          message={t.base64.errors[result.errorCode]}
        />
      ) : null}

      {result && result.ok ? (
        <div className="rounded-xl bg-white dark:bg-[#141821] border border-slate-200 dark:border-[#262C3A] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-[#262C3A] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-sm">
              <h2
                className="font-semibold text-slate-900 dark:text-slate-100"
              >
                {t.common.outputLabel}
              </h2>
              <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                {result.byteLength} {t.common.bytesLabel} · {result.charLength} {t.common.charsLabel}
              </span>
            </div>
            <CopyButton
              value={result.output}
              label={t.common.copy}
              copiedLabel={t.common.copied}
              size="sm"
            />
          </div>
          <pre
            data-testid="base64-output"
            className="p-5 font-mono text-sm text-slate-900 dark:text-slate-100 whitespace-pre-wrap break-all bg-slate-50/40 dark:bg-[#0D1017]/60"
          >
            {result.output}
          </pre>
        </div>
      ) : null}
    </section>
  );
}
