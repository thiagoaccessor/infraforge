import { LayoutDashboard, Search, TerminalSquare, X } from 'lucide-react';
import type { MouseEvent } from 'react';
import type { TranslationBundle } from '../i18n/translations';
import { DASHBOARD_PATH, shouldHandleClick, toolPath } from '../lib/router';
import { TOOL_ICONS } from './toolIcons';
import {
  TOOLS_REGISTRY,
  type ToolCategory,
  type ToolId,
} from '../types/infraforge';

interface SidebarProps {
  activeTool: ToolId | null;
  isDashboard: boolean;
  onNavigate: (path: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  t: TranslationBundle;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const CATEGORIES: ToolCategory[] = ['networking', 'data', 'automation'];

export function Sidebar({
  activeTool,
  isDashboard,
  onNavigate,
  searchQuery,
  onSearchChange,
  t,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredTools = TOOLS_REGISTRY.filter((tool) => {
    if (!normalizedQuery) return true;
    const localized = t.tools[tool.id];
    const haystack = [
      localized.name,
      localized.shortName,
      localized.description,
      ...tool.keywords,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  const handleLinkClick = (event: MouseEvent<HTMLAnchorElement>, path: string) => {
    if (!shouldHandleClick(event)) return;
    event.preventDefault();
    onNavigate(path);
    onCloseMobile();
  };

  const linkClass = (isActive: boolean) =>
    `w-full min-h-[44px] lg:min-h-[40px] px-3 py-2 rounded-lg flex items-center gap-2.5 text-left text-sm font-medium transition-colors ${
      isActive
        ? 'bg-blue-600 text-white dark:bg-blue-600 dark:text-white'
        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-[#1C222E] dark:hover:text-white'
    }`;

  const sidebarBody = (
    <div className="flex flex-col h-full bg-white dark:bg-[#141821] text-slate-900 dark:text-slate-100">
      <div className="px-5 pt-5 pb-4 border-b border-slate-200 dark:border-[#262C3A] flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600 text-white shrink-0">
              <TerminalSquare className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
              {t.app.name}
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
            {t.app.slogan}
          </p>
        </div>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label={t.app.menuClose}
          className="lg:hidden inline-flex items-center justify-center w-11 h-11 -mr-2 -mt-1 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-[#1E2432] cursor-pointer"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      <div className="px-4 py-3.5 border-b border-slate-200 dark:border-[#262C3A]">
        <label htmlFor="infraforge-tool-search" className="sr-only">
          {t.app.searchPlaceholder}
        </label>
        <div className="relative">
          <Search
            className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="infraforge-tool-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.app.searchPlaceholder}
            className="w-full h-10 pl-9 pr-8 text-sm rounded-lg border border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 dark:border-[#2A3142] dark:bg-[#0D1017] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-[#111520] dark:focus:border-blue-500 transition-colors"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label={t.app.clearSearch}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-7 h-7 rounded text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      <nav
        aria-label={t.app.navLabel}
        className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
      >
        <a
          href={DASHBOARD_PATH}
          onClick={(event) => handleLinkClick(event, DASHBOARD_PATH)}
          aria-current={isDashboard ? 'page' : undefined}
          className={linkClass(isDashboard)}
        >
          <LayoutDashboard className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{t.app.homeLabel}</span>
        </a>
        {filteredTools.length === 0 ? (
          <div className="px-3 py-6 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t.app.noToolsFound}
            </p>
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="mt-3 h-10 px-3 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              {t.app.clearSearch}
            </button>
          </div>
        ) : (
          CATEGORIES.map((category) => {
            const categoryTools = filteredTools.filter(
              (item) => item.category === category
            );
            if (categoryTools.length === 0) return null;

            return (
              <div key={category}>
                <h2 className="px-3 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  {t.app.categories[category]}
                </h2>
                <ul className="space-y-1">
                  {categoryTools.map((tool) => {
                    const isActive = tool.id === activeTool;
                    return (
                      <li key={tool.id}>
                        <a
                          href={toolPath(tool.id)}
                          onClick={(event) => handleLinkClick(event, toolPath(tool.id))}
                          aria-current={isActive ? 'page' : undefined}
                          className={linkClass(isActive)}
                        >
                          {TOOL_ICONS[tool.id]}
                          <span className="truncate">
                            {t.tools[tool.id].shortName}
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })
        )}
      </nav>

      <div className="px-5 py-4 border-t border-slate-200 dark:border-[#262C3A] text-xs text-slate-600 dark:text-slate-400 space-y-1">
        <p className="font-medium text-slate-800 dark:text-slate-200">
          {t.app.openSourceLabel}
        </p>
        <p>{t.app.authorLabel}</p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[264px] shrink-0 border-r border-slate-200 dark:border-[#262C3A] h-screen sticky top-0">
        {sidebarBody}
      </aside>

      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label={t.app.mobileNavLabel}
        >
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] h-full border-r border-slate-200 dark:border-[#262C3A] shadow-xl">
            {sidebarBody}
          </div>
        </div>
      ) : null}
    </>
  );
}
