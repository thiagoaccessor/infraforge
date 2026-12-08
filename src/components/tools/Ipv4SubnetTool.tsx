import { Info, RotateCcw } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { TranslationBundle } from '../../i18n/translations';
import { calculateIpv4Subnet } from '../../tools/ipv4-subnet';
import type { Language } from '../../types/infraforge';
import { CopyButton } from '../CopyButton';
import { ErrorBanner } from '../ErrorBanner';
import { ToolHeader } from '../ToolHeader';

interface Ipv4SubnetToolProps {
  t: TranslationBundle;
  language: Language;
}

const EXAMPLES = [
  { label: '192.168.10.42/24', value: '192.168.10.42/24' },
  { label: '10.20.0.0/16', value: '10.20.0.0/16' },
  { label: '172.16.8.14/29', value: '172.16.8.14/29' },
  { label: '10.0.0.0/31', value: '10.0.0.0/31' },
  { label: '203.0.113.5/32', value: '203.0.113.5/32' },
  { label: '0.0.0.0/0', value: '0.0.0.0/0' },
];

export function Ipv4SubnetTool({ t, language }: Ipv4SubnetToolProps) {
  const [input, setInput] = useState('192.168.10.42/24');
  const [submittedCidr, setSubmittedCidr] = useState<string | null>('192.168.10.42/24');

  const result = submittedCidr !== null ? calculateIpv4Subnet(submittedCidr) : null;
  const numLocale = language === 'pt-BR' ? 'pt-BR' : 'en-US';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmittedCidr(input);
  };

  const handleExample = (val: string) => {
    setInput(val);
    setSubmittedCidr(val);
  };

  const handleClear = () => {
    setInput('');
    setSubmittedCidr(null);
  };

  const broadcastText =
    result && result.ok
      ? result.broadcastAddress ??
        (result.hostMode === 'rfc3021_p2p' ? t.ipv4.broadcastNa31 : t.ipv4.broadcastNa32)
      : '';

  const usableRangeText =
    result && result.ok
      ? result.firstUsableIp === result.lastUsableIp
        ? result.firstUsableIp
        : `${result.firstUsableIp} - ${result.lastUsableIp}`
      : '';

  const summaryText =
    result && result.ok
      ? [
          `${t.ipv4.fields.normalizedCidr}: ${result.normalizedCidr}`,
          `${t.ipv4.fields.subnetMask}: ${result.subnetMask}`,
          `${t.ipv4.fields.wildcardMask}: ${result.wildcardMask}`,
          `${t.ipv4.fields.networkAddress}: ${result.networkAddress}`,
          `${t.ipv4.fields.broadcastAddress}: ${broadcastText}`,
          `${t.ipv4.fields.usableRange}: ${usableRangeText}`,
          `${t.ipv4.fields.totalAddresses}: ${result.totalAddresses.toLocaleString(numLocale)}`,
          `${t.ipv4.fields.usableHosts}: ${result.usableHosts.toLocaleString(numLocale)}`,
        ].join('\n')
      : undefined;

  return (
    <section aria-labelledby="ipv4-tool-heading" className="space-y-6">
      <ToolHeader
        headingId="ipv4-tool-heading"
        categoryLabel={t.app.categories.networking}
        title={t.tools['ipv4-subnet'].name}
        description={t.tools['ipv4-subnet'].description}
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
            htmlFor="ipv4-cidr-input"
            className="block text-sm font-medium text-slate-900 dark:text-slate-100"
          >
            {t.ipv4.cidrLabel}
          </label>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            {t.ipv4.cidrHint}
          </p>
          <div className="mt-2.5 flex flex-col sm:flex-row gap-3">
            <input
              id="ipv4-cidr-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.ipv4.cidrPlaceholder}
              spellCheck={false}
              autoComplete="off"
              className="flex-1 h-11 px-3.5 rounded-lg border border-slate-300 dark:border-[#2E3648] bg-white dark:bg-[#0D1017] text-slate-900 dark:text-slate-100 font-mono text-sm placeholder:text-slate-400 dark:placeholder:text-slate-500"
            />
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="submit"
                className="h-11 px-5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.common.calculate}
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-lg border border-slate-200 dark:border-[#2A3142] bg-white dark:bg-[#1A1F2B] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#222838] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.common.clear}</span>
              </button>
            </div>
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
          message={t.ipv4.errors[result.errorCode]}
        />
      ) : null}

      {result && result.ok ? (
        <div className="space-y-6">
          <div className="rounded-xl bg-white dark:bg-[#141821] border border-slate-200 dark:border-[#262C3A] overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-[#262C3A] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2
                  className="text-sm font-semibold text-slate-900 dark:text-slate-100"
                >
                  {t.common.results}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {t.ipv4.hostModes[result.hostMode]}
                </p>
              </div>
              {result.hadHostBits ? (
                <div className="inline-flex items-center gap-1.5 text-xs text-blue-700 dark:text-blue-300">
                  <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.common.normalizedNotice}</span>
                </div>
              ) : null}
            </div>

            <dl className="divide-y divide-slate-100 dark:divide-[#1E2432]">
              {[
                { label: t.ipv4.fields.normalizedCidr, value: result.normalizedCidr, copy: true },
                { label: t.ipv4.fields.inputIp, value: result.inputIp, copy: true },
                { label: t.ipv4.fields.subnetMask, value: `${result.subnetMask} (/${result.prefix})`, copyValue: result.subnetMask, copy: true },
                { label: t.ipv4.fields.wildcardMask, value: result.wildcardMask, copy: true },
                { label: t.ipv4.fields.networkAddress, value: result.networkAddress, copy: true },
                { label: t.ipv4.fields.broadcastAddress, value: broadcastText, copyValue: result.broadcastAddress ?? undefined, copy: Boolean(result.broadcastAddress) },
                { label: t.ipv4.fields.usableRange, value: usableRangeText, copy: true },
                { label: t.ipv4.fields.totalAddresses, value: result.totalAddresses.toLocaleString(numLocale), copy: false },
                { label: t.ipv4.fields.usableHosts, value: result.usableHosts.toLocaleString(numLocale), copy: false },
                { label: t.ipv4.fields.rangeScope, value: t.ipv4.scopes[result.scope], copy: false, mono: false },
              ].map((row) => (
                <div
                  key={row.label}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/70 dark:hover:bg-[#191E2A]/60"
                >
                  <dt className="text-sm text-slate-600 dark:text-slate-400">
                    {row.label}
                  </dt>
                  <dd className="flex items-center justify-between sm:justify-end gap-3">
                    <span
                      className={`text-sm font-medium text-slate-900 dark:text-slate-100 ${
                        row.mono === false ? '' : 'font-mono tabular-nums'
                      }`}
                    >
                      {row.value}
                    </span>
                    {row.copy ? (
                      <CopyButton
                        value={row.copyValue ?? row.value}
                        label={t.common.copy}
                        copiedLabel={t.common.copied}
                        variant="subtle"
                        size="sm"
                      />
                    ) : null}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="rounded-xl bg-white dark:bg-[#141821] border border-slate-200 dark:border-[#262C3A] overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-[#262C3A]">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t.ipv4.fields.binaryBreakdown}
              </h3>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-[#1E2432] overflow-x-auto">
              {[
                { label: t.ipv4.fields.binaryIp, value: result.binary.ip },
                { label: t.ipv4.fields.binaryMask, value: result.binary.mask },
                { label: t.ipv4.fields.binaryNetwork, value: result.binary.network },
                { label: t.ipv4.fields.binaryBroadcast, value: result.binary.broadcast },
              ].map((row) => (
                <div
                  key={row.label}
                  className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 min-w-max sm:min-w-0"
                >
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    {row.label}
                  </span>
                  <code className="font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-200 tabular-nums">
                    {row.value}
                  </code>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
