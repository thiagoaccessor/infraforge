import type { MouseEvent } from 'react';
import type { TranslationBundle } from '../i18n/translations';
import { DASHBOARD_PATH, shouldHandleClick } from '../lib/router';

interface NotFoundProps {
  t: TranslationBundle;
  onNavigate: (path: string) => void;
}

export function NotFound({ t, onNavigate }: NotFoundProps) {
  return (
    <section aria-labelledby="not-found-heading" className="py-10 space-y-3">
      <h1
        id="not-found-heading"
        tabIndex={-1}
        className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100"
      >
        {t.app.notFoundTitle}
      </h1>
      <p className="text-slate-600 dark:text-slate-400">{t.app.notFoundBody}</p>
      <a
        href={DASHBOARD_PATH}
        onClick={(event: MouseEvent<HTMLAnchorElement>) => {
          if (!shouldHandleClick(event)) return;
          event.preventDefault();
          onNavigate(DASHBOARD_PATH);
        }}
        className="inline-flex items-center h-10 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
      >
        {t.app.backToDashboard}
      </a>
    </section>
  );
}
