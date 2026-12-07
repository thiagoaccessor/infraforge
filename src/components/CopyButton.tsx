import { Check, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';

interface CopyButtonProps {
  value: string;
  label: string;
  copiedLabel: string;
  variant?: 'default' | 'subtle' | 'primary';
  size?: 'sm' | 'md';
  disabled?: boolean;
}

export function CopyButton({
  value,
  label,
  copiedLabel,
  variant = 'default',
  size = 'md',
  disabled = false,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    if (!value || disabled) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = value;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const sizeClasses =
    size === 'sm'
      ? 'h-9 px-3 text-xs gap-1.5'
      : 'h-10 px-4 text-sm gap-2';

  const variantClasses =
    variant === 'primary'
      ? 'bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 border border-transparent'
      : variant === 'subtle'
      ? 'bg-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-[#1E2432] border border-transparent'
      : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 dark:bg-[#1A1F2B] dark:text-slate-200 dark:border-[#2A3142] dark:hover:bg-[#222838]';

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={disabled || !value}
      aria-label={copied ? copiedLabel : label}
      className={`inline-flex items-center justify-center font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${sizeClasses} ${variantClasses}`}
    >
      {copied ? (
        <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
      ) : (
        <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
      )}
      <span>{copied ? copiedLabel : label}</span>
    </button>
  );
}
