import { ArrowLeftRight, CheckCircle2, GitCompareArrows, RotateCcw, ShieldAlert } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { TranslationBundle } from '../../i18n/translations';
import { checkCidrOverlap } from '../../tools/cidr-overlap';
import type { Language } from '../../types/infraforge';
import { ErrorBanner } from '../ErrorBanner';
import { ToolHeader } from '../ToolHeader';

interface CidrOverlapToolProps {
  t: TranslationBundle;
  language: Language;
}

const EXAMPLES: {
  key: keyof TranslationBundle['overlap']['exampleLabels'];
  a: string;
  b: string;
}[] = [
  { key: 'containment', a: '10.0.0.0/16', b: '10.0.1.0/24' },
  { key: 'disjoint', a: '10.0.0.0/24', b: '10.0.1.0/24' },
  { key: 'normalizedEqual', a: '192.168.1.44/24', b: '192.168.1.9/24' },
];

export function CidrOverlapTool({ t, language }: CidrOverlapToolProps) {
  const [cidrA, setCidrA] = useState('10.10.0.0/16');
  const [cidrB, setCidrB] = useState('10.10.24.0/22');
  const [submitted, setSubmitted] = useState<{ a: string; b: string } | null>({
    a: '10.10.0.0/16',
    b: '10.10.24.0/22',
  });

  const result = submitted ? checkCidrOverlap(submitted.a, submitted.b) : null;
  const numLocale = language === 'pt-BR' ? 'pt-BR' : 'en-US';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted({ a: cidrA, b: cidrB });
  };

  const handleSwap = () => {
    setCidrA(cidrB);
    setCidrB(cidrA);
    if (submitted) {
      setSubmitted({ a: cidrB, b: cidrA });
    }
  };

  const handleExample = (a: string, b: string) => {
    setCidrA(a);
    setCidrB(b);
    setSubmitted({ a, b });
  };

  const handleClear = () => {
    setCidrA('');
    setCidrB('');
    setSubmitted(null);
  };

  const summaryText =
    result && result.ok
      ? [
          `${t.overlap.relations[result.relation]}`,
          `A: ${result.networkA.normalizedCidr} (${result.networkA.networkAddress} - ${result.networkA.broadcastAddress})`,
          `B: ${result.networkB.normalizedCidr} (${result.networkB.networkAddress} - ${result.networkB.broadcastAddress})`,
          `${t.overlap.overlapCidr}: ${result.overlapCidr ?? t.overlap.none}`,
        ].join('\n')
      : undefined;

  return (
    <section aria-labelledby="overlap-tool-heading" className="space-y-6">
      <ToolHeader
        headingId="overlap-tool-heading"
        categoryLabel={t.app.categories.networking}
        title={t.tools['cidr-overlap'].name}
        description={t.tools['cidr-overlap'].description}
        summaryText={summaryText}
        copySummaryLabel={t.common.copyAll}
        copiedLabel={t.common.copied}
      />

      <form
        onSubmit={handleSubmit}
        className="p-5 sm:p-6 rounded-xl bg-white dark:bg-[#141821] border border-slate-200 dark:border-[#262C3A] space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="overlap-cidr-a"
              className="block text-sm font-medium text-slate-900 dark:text-slate-100"
            >
              {t.overlap.cidrALabel}
            </label>
            <input
              id="overlap-cidr-a"
              type="text"
              value={cidrA}
              onChange={(e) => setCidrA(e.target.value)}
              placeholder={t.overlap.cidrAPlaceholder}
              spellCheck={false}
              autoComplete="off"
              className="mt-2 w-full h-11 px-3.5 rounded-lg border border-slate-300 dark:border-[#2E3648] bg-white dark:bg-[#0D1017] text-slate-900 dark:text-slate-100 font-mono text-sm placeholder:text-slate-400 dark:placeholder:text-slate-500"
            />
          </div>

          <div>
            <label
              htmlFor="overlap-cidr-b"
              className="block text-sm font-medium text-slate-900 dark:text-slate-100"
            >
              {t.overlap.cidrBLabel}
            </label>
            <input
              id="overlap-cidr-b"
              type="text"
              value={cidrB}
              onChange={(e) => setCidrB(e.target.value)}
              placeholder={t.overlap.cidrBPlaceholder}
              spellCheck={false}
              autoComplete="off"
              className="mt-2 w-full h-11 px-3.5 rounded-lg border border-slate-300 dark:border-[#2E3648] bg-white dark:bg-[#0D1017] text-slate-900 dark:text-slate-100 font-mono text-sm placeholder:text-slate-400 dark:placeholder:text-slate-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="submit"
            className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <GitCompareArrows className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.overlap.compareAction}</span>
          </button>

          <button
            type="button"
            onClick={handleSwap}
            className="inline-flex items-center gap-1.5 h-11 px-4 rounded-lg border border-slate-200 dark:border-[#2A3142] bg-white dark:bg-[#1A1F2B] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#222838] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.overlap.swapAction}</span>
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

        <div className="pt-3 border-t border-slate-100 dark:border-[#1E2432] flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
            {t.common.examples}:
          </span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex.key}
              type="button"
              onClick={() => handleExample(ex.a, ex.b)}
              className="h-9 px-3 rounded-lg border border-slate-200 dark:border-[#2A3142] bg-slate-50 hover:bg-slate-100 dark:bg-[#0D1017] dark:hover:bg-[#1A1F2B] text-slate-700 dark:text-slate-300 text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.overlap.exampleLabels[ex.key]} ({ex.a} · {ex.b})
            </button>
          ))}
        </div>
      </form>

      {result && !result.ok ? (
        <ErrorBanner
          title={t.common.validationError}
          message={`${
            result.target === 'a'
              ? t.overlap.errorTargetPrefixA
              : t.overlap.errorTargetPrefixB
          } ${t.ipv4.errors[result.errorCode]}`}
        />
      ) : null}

      {result && result.ok ? (
        <div className="space-y-6">
          <div
            className={`p-5 rounded-xl border ${
              result.overlaps
                ? 'border-amber-300 bg-amber-50/70 text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/30 dark:text-amber-100'
                : 'border-emerald-300 bg-emerald-50/70 text-emerald-950 dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-100'
            }`}
          >
            <div className="flex items-start gap-3">
              {result.overlaps ? (
                <ShieldAlert
                  className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              ) : (
                <CheckCircle2
                  className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              )}
              <div>
                <h2 className="text-base font-semibold">
                  {t.overlap.relations[result.relation]}
                </h2>
                <p className="text-sm opacity-90 mt-1">
                  {t.overlap.relationDetails[result.relation]}
                </p>
                {result.overlaps && result.overlapCidr ? (
                  <p className="text-xs font-mono tabular-nums mt-2.5">
                    {t.overlap.overlapCidr}: {result.overlapCidr} · {t.overlap.overlapRange}:{' '}
                    {result.overlapStartIp} - {result.overlapEndIp} ·{' '}
                    {result.overlapAddressCount.toLocaleString(numLocale)} IPs
                  </p>
                ) : null}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { heading: t.overlap.networkAHeading, net: result.networkA },
              { heading: t.overlap.networkBHeading, net: result.networkB },
            ].map((item) => (
              <div
                key={item.heading}
                className="rounded-xl bg-white dark:bg-[#141821] border border-slate-200 dark:border-[#262C3A] overflow-hidden"
              >
                <div className="px-5 py-3.5 border-b border-slate-200 dark:border-[#262C3A] flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {item.heading}
                  </h3>
                  <code className="font-mono text-sm font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                    {item.net.normalizedCidr}
                  </code>
                </div>
                <dl className="divide-y divide-slate-100 dark:divide-[#1E2432] text-sm">
                  <div className="px-5 py-3 flex items-center justify-between gap-4">
                    <dt className="text-slate-600 dark:text-slate-400">{t.overlap.addressRange}</dt>
                    <dd className="font-mono text-slate-900 dark:text-slate-100 tabular-nums">
                      {item.net.networkAddress} - {item.net.broadcastAddress}
                    </dd>
                  </div>
                  <div className="px-5 py-3 flex items-center justify-between gap-4">
                    <dt className="text-slate-600 dark:text-slate-400">{t.overlap.totalAddresses}</dt>
                    <dd className="font-mono text-slate-900 dark:text-slate-100 tabular-nums">
                      {item.net.totalAddresses.toLocaleString(numLocale)}
                    </dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
