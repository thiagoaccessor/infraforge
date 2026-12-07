import { Menu, Moon, Sun } from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';
import type { MouseEvent } from 'react';
import { DASHBOARD_PATH, shouldHandleClick } from '../lib/router';
import type { Language, ThemeMode } from '../types/infraforge';

interface TopBarProps {
  currentLabel: string;
  onNavigate: (path: string) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onOpenMobileMenu: () => void;
  t: TranslationBundle;
}

export function TopBar({
  currentLabel,
  onNavigate,
  theme,
  onToggleTheme,
  language,
  onChangeLanguage,
  onOpenMobileMenu,
  t,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 lg:px-8 border-b border-slate-200 dark:border-[#262C3A] bg-white/95 dark:bg-[#141821]/95 backdrop-blur-sm flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label={t.app.menuOpen}
          className="lg:hidden inline-flex items-center justify-center w-11 h-11 -ml-2 rounded-lg text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#1E2432] cursor-pointer shrink-0"
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <a
            href={DASHBOARD_PATH}
            onClick={(event: MouseEvent<HTMLAnchorElement>) => {
              if (!shouldHandleClick(event)) return;
              event.preventDefault();
              onNavigate(DASHBOARD_PATH);
            }}
            className="font-display font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 hover:underline underline-offset-2"
          >
            {t.app.name}
          </a>
          <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">
            /
          </span>
          <span className="text-slate-600 dark:text-slate-300 truncate font-medium">
            {currentLabel}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <div
          role="group"
          aria-label={t.app.languageLabel}
          className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-[#0D1017] border border-slate-200 dark:border-[#262C3A]"
        >
          <button
            type="button"
            onClick={() => onChangeLanguage('pt-BR')}
            aria-pressed={language === 'pt-BR'}
            className={`h-8 px-2.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              language === 'pt-BR'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-[#1E2432] dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            PT-BR
          </button>
          <button
            type="button"
            onClick={() => onChangeLanguage('en')}
            aria-pressed={language === 'en'}
            className={`h-8 px-2.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              language === 'en'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-[#1E2432] dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            EN
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? t.app.switchToLight : t.app.switchToDark}
          className="inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#2A3142] dark:bg-[#1A1F2B] dark:text-slate-200 dark:hover:bg-[#222838] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{t.app.themeLight}</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-slate-700 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{t.app.themeDark}</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}
