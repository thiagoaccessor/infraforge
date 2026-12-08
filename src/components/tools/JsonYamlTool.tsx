import { ArrowLeftRight, Download, RotateCcw, ShieldCheck } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import type { TranslationBundle } from '../../i18n/translations';
import {
  MAX_PAYLOAD_BYTES,
  convertJsonYaml,
  type ConversionDirection,
} from '../../tools/json-yaml';
import { CopyButton } from '../CopyButton';
import { ErrorBanner } from '../ErrorBanner';
import { ToolHeader } from '../ToolHeader';

interface JsonYamlToolProps {
  t: TranslationBundle;
}

const DEFAULT_YAML = `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-gateway
  namespace: production
spec:
  replicas: 3
  template:
    spec:
      containers:
        - name: gateway
          image: ghcr.io/org/gateway:1.4.2
          ports:
            - containerPort: 8080`;

type ExampleKey = keyof TranslationBundle['jsonYaml']['exampleLabels'];

/** Saves the converted text locally through a Blob URL; nothing is uploaded. */
function downloadText(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

const EXAMPLES: {
  key: ExampleKey;
  direction: ConversionDirection;
  value: string;
}[] = [
  {
    key: 'k8sDeployment',
    direction: 'yaml-to-json',
    value: DEFAULT_YAML,
  },
  {
    key: 'terraformOutputs',
    direction: 'json-to-yaml',
    value: JSON.stringify(
      {
        vpc_id: 'vpc-0a1b2c3d4e5f',
        cidr_block: '10.20.0.0/16',
        private_subnets: ['10.20.1.0/24', '10.20.2.0/24'],
        enable_dns_hostnames: true,
      },
      null,
      2
    ),
  },
  {
    key: 'unsafeTag',
    direction: 'yaml-to-json',
    value: 'handler: !!js/function "function() { return 1; }"',
  },
  {
    key: 'duplicateKeys',
    direction: 'yaml-to-json',
    value: 'region: us-east-1\nregion: sa-east-1',
  },
];

export function JsonYamlTool({ t }: JsonYamlToolProps) {
  const [direction, setDirection] = useState<ConversionDirection>('yaml-to-json');
  const [indent, setIndent] = useState<2 | 4>(2);
  const [input, setInput] = useState(DEFAULT_YAML);
  const [submitted, setSubmitted] = useState<{
    input: string;
    direction: ConversionDirection;
    indent: 2 | 4;
  } | null>({
    input: DEFAULT_YAML,
    direction: 'yaml-to-json',
    indent: 2,
  });

  const currentBytes = new TextEncoder().encode(input).length;
  const result = useMemo(
    () =>
      submitted ? convertJsonYaml(submitted.input, submitted.direction, submitted.indent) : null,
    [submitted]
  );
  const outputIsJson = submitted?.direction === 'yaml-to-json';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted({ input, direction, indent });
  };

  const handleDirectionChange = (nextDir: ConversionDirection) => {
    setDirection(nextDir);
    if (input.trim()) {
      setSubmitted({ input, direction: nextDir, indent });
    }
  };

  const handleSwap = () => {
    const nextDir: ConversionDirection =
      direction === 'yaml-to-json' ? 'json-to-yaml' : 'yaml-to-json';
    const nextInput = result && result.ok ? result.output : input;
    setDirection(nextDir);
    setInput(nextInput);
    if (nextInput.trim()) {
      setSubmitted({ input: nextInput, direction: nextDir, indent });
    }
  };

  const handleExample = (ex: (typeof EXAMPLES)[number]) => {
    setDirection(ex.direction);
    setInput(ex.value);
    setSubmitted({ input: ex.value, direction: ex.direction, indent });
  };

  const handleClear = () => {
    setInput('');
    setSubmitted(null);
  };

  return (
    <section aria-labelledby="jsonyaml-tool-heading" className="space-y-6">
      <ToolHeader
        headingId="jsonyaml-tool-heading"
        categoryLabel={t.app.categories.data}
        title={t.tools['json-yaml'].name}
        description={t.tools['json-yaml'].description}
        summaryText={result && result.ok ? result.output : undefined}
        copySummaryLabel={t.common.copy}
        copiedLabel={t.common.copied}
      />

      <form
        onSubmit={handleSubmit}
        className="p-5 sm:p-6 rounded-xl bg-white dark:bg-[#141821] border border-slate-200 dark:border-[#262C3A] space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="block text-sm font-medium text-slate-900 dark:text-slate-100">
              {t.jsonYaml.directionLabel}
            </span>
            <div
              role="group"
              aria-label={t.jsonYaml.directionLabel}
              className="mt-2 inline-flex p-1 rounded-lg bg-slate-100 dark:bg-[#0D1017] border border-slate-200 dark:border-[#262C3A]"
            >
              <button
                type="button"
                onClick={() => handleDirectionChange('yaml-to-json')}
                aria-pressed={direction === 'yaml-to-json'}
                className={`h-9 px-3.5 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  direction === 'yaml-to-json'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t.jsonYaml.yamlToJson}
              </button>
              <button
                type="button"
                onClick={() => handleDirectionChange('json-to-yaml')}
                aria-pressed={direction === 'json-to-yaml'}
                className={`h-9 px-3.5 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  direction === 'json-to-yaml'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t.jsonYaml.jsonToYaml}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <label
              htmlFor="json-yaml-indent"
              className="text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              {t.jsonYaml.indentLabel}
            </label>
            <select
              id="json-yaml-indent"
              value={indent}
              onChange={(e) => {
                const nextIndent = Number(e.target.value) as 2 | 4;
                setIndent(nextIndent);
                if (input.trim()) {
                  setSubmitted({ input, direction, indent: nextIndent });
                }
              }}
              className="h-10 px-3 rounded-lg border border-slate-300 dark:border-[#2E3648] bg-white dark:bg-[#0D1017] text-slate-900 dark:text-slate-100 text-sm font-mono"
            >
              <option value={2}>{t.jsonYaml.indentOption(2)}</option>
              <option value={4}>{t.jsonYaml.indentOption(4)}</option>
            </select>
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-2">
            <label
              htmlFor="json-yaml-input"
              className="block text-sm font-medium text-slate-900 dark:text-slate-100"
            >
              {t.common.inputLabel}
            </label>
            <span
              className={`text-xs font-mono tabular-nums ${
                currentBytes > MAX_PAYLOAD_BYTES
                  ? 'text-red-600 dark:text-red-400 font-semibold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {currentBytes.toLocaleString()} / {MAX_PAYLOAD_BYTES.toLocaleString()} {t.common.bytesLabel} ({t.jsonYaml.limitLabel})
            </span>
          </div>
          <textarea
            id="json-yaml-input"
            rows={9}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              direction === 'yaml-to-json'
                ? t.jsonYaml.inputPlaceholderYaml
                : t.jsonYaml.inputPlaceholderJson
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
            {t.jsonYaml.convertAction}
          </button>

          <button
            type="button"
            onClick={handleSwap}
            className="inline-flex items-center gap-1.5 h-11 px-4 rounded-lg border border-slate-200 dark:border-[#2A3142] bg-white dark:bg-[#1A1F2B] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#222838] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.jsonYaml.swapAction}</span>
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
              onClick={() => handleExample(ex)}
              className="h-9 px-3 rounded-lg border border-slate-200 dark:border-[#2A3142] bg-slate-50 hover:bg-slate-100 dark:bg-[#0D1017] dark:hover:bg-[#1A1F2B] text-slate-700 dark:text-slate-300 text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.jsonYaml.exampleLabels[ex.key]}
            </button>
          ))}
        </div>
      </form>

      {result && !result.ok ? (
        <ErrorBanner
          title={t.common.validationError}
          message={
            result.detail
              ? `${t.jsonYaml.errors[result.errorCode]} (${result.detail})`
              : t.jsonYaml.errors[result.errorCode]
          }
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
                {result.outputBytes.toLocaleString()} {t.common.bytesLabel}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <CopyButton
                value={result.output}
                label={t.common.copy}
                copiedLabel={t.common.copied}
                size="sm"
              />
              <button
                type="button"
                onClick={() =>
                  downloadText(
                    result.output,
                    outputIsJson ? 'infraforge-output.json' : 'infraforge-output.yaml',
                    outputIsJson ? 'application/json' : 'application/yaml'
                  )
                }
                className="inline-flex items-center justify-center gap-1.5 h-9 px-3 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:bg-[#1A1F2B] dark:text-slate-200 dark:border-[#2A3142] dark:hover:bg-[#222838] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.jsonYaml.downloadAction}</span>
              </button>
            </div>
          </div>
          <pre
            data-testid="json-yaml-output"
            className="p-5 font-mono text-sm text-slate-900 dark:text-slate-100 whitespace-pre-wrap break-words overflow-x-auto bg-slate-50/40 dark:bg-[#0D1017]/60"
          >
            {result.output}
          </pre>
        </div>
      ) : null}

      <div className="p-5 sm:p-6 rounded-xl bg-white dark:bg-[#141821] border border-slate-200 dark:border-[#262C3A]">
        <div className="flex items-center gap-2">
          <ShieldCheck
            className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0"
            aria-hidden="true"
          />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t.jsonYaml.securityPolicyTitle}
          </h2>
        </div>
        <ul className="mt-3 space-y-1.5 text-sm text-slate-600 dark:text-slate-400 list-disc pl-5">
          {t.jsonYaml.securityPolicyItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
