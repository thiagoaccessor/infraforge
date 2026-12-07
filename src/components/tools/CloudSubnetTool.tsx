import { RotateCcw } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import type { TranslationBundle } from '../../i18n/translations';
import {
  CLOUD_PROVIDER_SPECS,
  CLOUD_RULES_REVIEWED_AT,
  CLOUD_RULE_SOURCES,
  calculateCloudSubnet,
  type CloudProviderId,
} from '../../tools/cloud-subnet';
import type { Language } from '../../types/infraforge';
import { CopyButton } from '../CopyButton';
import { ErrorBanner } from '../ErrorBanner';
import { ToolHeader } from '../ToolHeader';

interface CloudSubnetToolProps {
  t: TranslationBundle;
  language: Language;
}

const PROVIDERS: CloudProviderId[] = ['aws', 'azure', 'gcp', 'oci'];

const EXAMPLES: { provider: CloudProviderId; cidr: string; isMinimum?: boolean }[] = [
  { provider: 'aws', cidr: '10.0.1.0/24' },
  { provider: 'aws', cidr: '10.0.2.0/28', isMinimum: true },
  { provider: 'azure', cidr: '172.16.1.0/29', isMinimum: true },
  { provider: 'gcp', cidr: '10.128.0.0/24' },
  { provider: 'oci', cidr: '192.168.10.0/30', isMinimum: true },
];

export function CloudSubnetTool({ t, language }: CloudSubnetToolProps) {
  const [provider, setProvider] = useState<CloudProviderId>('aws');
  const [cidr, setCidr] = useState('10.0.1.0/24');
  const [submitted, setSubmitted] = useState<{
    provider: CloudProviderId;
    cidr: string;
  } | null>({ provider: 'aws', cidr: '10.0.1.0/24' });

  const activeSpec = CLOUD_PROVIDER_SPECS[provider];
  const result = useMemo(
    () => (submitted ? calculateCloudSubnet(submitted.provider, submitted.cidr) : null),
    [submitted]
  );
  const numLocale = language === 'pt-BR' ? 'pt-BR' : 'en-US';

  const handleProviderSelect = (nextProvider: CloudProviderId) => {
    setProvider(nextProvider);
    if (cidr.trim()) {
      setSubmitted({ provider: nextProvider, cidr });
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted({ provider, cidr });
  };

  const handleExample = (exProvider: CloudProviderId, exCidr: string) => {
    setProvider(exProvider);
    setCidr(exCidr);
    setSubmitted({ provider: exProvider, cidr: exCidr });
  };

  const handleClear = () => {
    setCidr('');
    setSubmitted(null);
  };

  const summaryText =
    result && result.ok
      ? [
          `${t.cloud.providers[result.provider].platform} — ${result.normalizedCidr}`,
          `${t.cloud.usableIps}: ${result.usableAddresses.toLocaleString(numLocale)} / ${result.totalAddresses.toLocaleString(numLocale)}`,
          `${t.cloud.usableRange}: ${result.firstUsableIp} - ${result.lastUsableIp}`,
          ...result.reservedIps.map(
            (r) => `${r.offsetLabel} (${r.ip}): ${t.cloud.roles[r.role]}`
          ),
        ].join('\n')
      : undefined;

  return (
    <section aria-labelledby="cloud-tool-heading" className="space-y-6">
      <ToolHeader
        headingId="cloud-tool-heading"
        categoryLabel={t.app.categories.networking}
        title={t.tools['cloud-subnet'].name}
        description={t.tools['cloud-subnet'].description}
        summaryText={summaryText}
        copySummaryLabel={t.common.copyAll}
        copiedLabel={t.common.copied}
      />

      <form
        onSubmit={handleSubmit}
        className="p-5 sm:p-6 rounded-xl bg-white dark:bg-[#141821] border border-slate-200 dark:border-[#262C3A] space-y-5"
      >
        <div>
          <span className="block text-sm font-medium text-slate-900 dark:text-slate-100">
            {t.cloud.providerLabel}
          </span>
          <div
            role="group"
            aria-label={t.cloud.providerLabel}
            className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2"
          >
            {PROVIDERS.map((id) => {
              const isSelected = id === provider;
              const spec = CLOUD_PROVIDER_SPECS[id];
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleProviderSelect(id)}
                  aria-pressed={isSelected}
                  className={`min-h-[44px] px-3.5 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-600 dark:text-white'
                      : 'border-slate-200 dark:border-[#2A3142] bg-slate-50 dark:bg-[#0D1017] text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1A1F2B]'
                  }`}
                >
                  <div className="text-sm font-semibold whitespace-nowrap">
                    {t.cloud.providers[id].name}
                  </div>
                  <div
                    className={`text-xs font-mono tabular-nums ${
                      isSelected ? 'text-white' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    /{spec.minPrefix}–/{spec.maxPrefix} · -{spec.reservedCount} IPs
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <label
              htmlFor="cloud-cidr-input"
              className="block text-sm font-medium text-slate-900 dark:text-slate-100"
            >
              {t.cloud.cidrLabel}
            </label>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              {t.cloud.allowedRangeLabel}: /{activeSpec.minPrefix} – /{activeSpec.maxPrefix}
            </span>
          </div>

          <div className="mt-2 flex flex-col sm:flex-row gap-3">
            <input
              id="cloud-cidr-input"
              type="text"
              value={cidr}
              onChange={(e) => setCidr(e.target.value)}
              placeholder={t.cloud.cidrPlaceholder}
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
              key={`${ex.provider}-${ex.cidr}`}
              type="button"
              onClick={() => handleExample(ex.provider, ex.cidr)}
              className="h-9 px-3 rounded-lg border border-slate-200 dark:border-[#2A3142] bg-slate-50 hover:bg-slate-100 dark:bg-[#0D1017] dark:hover:bg-[#1A1F2B] text-slate-700 dark:text-slate-300 text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.cloud.providers[ex.provider].name} /{ex.cidr.split('/')[1]}
              {ex.isMinimum ? ` ${t.cloud.minLabel}` : ''} ({ex.cidr})
            </button>
          ))}
        </div>
      </form>

      {result && !result.ok ? (
        <ErrorBanner
          title={t.common.validationError}
          message={
            result.errorCode === 'prefix_out_of_provider_range'
              ? t.cloud.prefixOutOfRange(
                  t.cloud.providers[result.provider].platform,
                  result.actualPrefix ?? 0,
                  result.minPrefix,
                  result.maxPrefix
                )
              : result.errorCode === 'provider_prohibited_range'
                ? t.cloud.prohibitedRange(
                    t.cloud.providers[result.provider].platform,
                    result.prohibitedRange ?? ''
                  )
                : t.ipv4.errors[result.errorCode]
          }
        />
      ) : null}

      {result && result.ok && result.warnings.length > 0 ? (
        <div
          role="status"
          className="p-4 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-100 text-sm"
        >
          {result.warnings.map((w) => (
            <p key={w}>{t.cloud.warnings[w]}</p>
          ))}
        </div>
      ) : null}

      {result && result.ok ? (
        <div className="space-y-6">
          <div className="rounded-xl bg-white dark:bg-[#141821] border border-slate-200 dark:border-[#262C3A] overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-[#262C3A] flex flex-wrap items-center justify-between gap-2">
              <h2
                className="text-sm font-semibold text-slate-900 dark:text-slate-100"
              >
                {t.cloud.providers[result.provider].platform} ·{' '}
                <span className="font-mono text-blue-600 dark:text-blue-400">
                  {result.normalizedCidr}
                </span>
              </h2>
              {result.hadHostBits ? (
                <span className="text-xs text-blue-700 dark:text-blue-300">
                  {t.common.normalizedNotice}
                </span>
              ) : null}
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 dark:divide-[#1E2432] border-b border-slate-100 dark:border-[#1E2432]">
              <div className="p-4">
                <dt className="text-xs text-slate-600 dark:text-slate-400">{t.cloud.usableIps}</dt>
                <dd className="mt-1 text-xl font-semibold font-mono tabular-nums text-blue-600 dark:text-blue-400">
                  {result.usableAddresses.toLocaleString(numLocale)}
                </dd>
              </div>
              <div className="p-4">
                <dt className="text-xs text-slate-600 dark:text-slate-400">{t.cloud.totalIps}</dt>
                <dd className="mt-1 text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {result.totalAddresses.toLocaleString(numLocale)}
                </dd>
              </div>
              <div className="p-4">
                <dt className="text-xs text-slate-600 dark:text-slate-400">{t.cloud.reservedCount}</dt>
                <dd className="mt-1 text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {result.reservedCount}
                </dd>
              </div>
              <div className="p-4">
                <dt className="text-xs text-slate-600 dark:text-slate-400">{t.cloud.subnetMask}</dt>
                <dd className="mt-1 text-sm sm:text-base font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {result.subnetMask}
                </dd>
              </div>
            </dl>

            <div className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50/60 dark:bg-[#10141D]">
              <span className="text-sm text-slate-600 dark:text-slate-400">
                {t.cloud.usableRange}
              </span>
              <div className="flex items-center gap-3">
                <code className="text-sm font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {result.firstUsableIp === result.lastUsableIp
                    ? result.firstUsableIp
                    : `${result.firstUsableIp} - ${result.lastUsableIp}`}
                </code>
                <CopyButton
                  value={
                    result.firstUsableIp === result.lastUsableIp
                      ? result.firstUsableIp
                      : `${result.firstUsableIp} - ${result.lastUsableIp}`
                  }
                  label={t.common.copy}
                  copiedLabel={t.common.copied}
                  variant="subtle"
                  size="sm"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white dark:bg-[#141821] border border-slate-200 dark:border-[#262C3A] overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-[#262C3A]">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t.cloud.reservedIpsTitle}
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-[#262C3A] text-xs font-medium text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-5">{t.cloud.offsetCol}</th>
                    <th className="py-2.5 px-5">{t.cloud.ipCol}</th>
                    <th className="py-2.5 px-5">{t.cloud.purposeCol}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1E2432] text-sm">
                  {result.reservedIps.map((item) => (
                    <tr
                      key={`${item.offsetLabel}-${item.ip}`}
                      className="hover:bg-slate-50/70 dark:hover:bg-[#191E2A]/60"
                    >
                      <td className="py-3 px-5 font-mono text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {item.offsetLabel}
                      </td>
                      <td className="py-3 px-5 font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {item.ip}
                      </td>
                      <td className="py-3 px-5 text-slate-700 dark:text-slate-300">
                        {t.cloud.roles[item.role]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}

      <div className="p-5 sm:p-6 rounded-xl bg-white dark:bg-[#141821] border border-slate-200 dark:border-[#262C3A]">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          {t.cloud.limitationsTitle} — {t.cloud.providers[provider].platform}
        </h2>
        <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400 list-disc pl-5">
          {t.cloud.providers[provider].rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-slate-600 dark:text-slate-400">
          {t.cloud.reviewedOn(CLOUD_RULES_REVIEWED_AT)}
        </p>
        <p className="mt-2 text-xs font-medium text-slate-700 dark:text-slate-300">
          {t.cloud.sourcesLabel}:
        </p>
        <ul className="mt-1 space-y-1 text-xs break-all">
          {CLOUD_RULE_SOURCES[provider].map((url) => (
            <li key={url}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-700 dark:text-blue-400 underline underline-offset-2 hover:no-underline"
              >
                {url}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
