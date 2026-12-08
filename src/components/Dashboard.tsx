import { ArrowRight, ShieldCheck } from 'lucide-react';
import type { MouseEvent } from 'react';
import type { TranslationBundle } from '../i18n/translations';
import { shouldHandleClick, toolPath } from '../lib/router';
import { TOOLS_REGISTRY, type ToolCategory, type ToolId } from '../types/infraforge';
import { TOOL_ICONS } from './toolIcons';

interface DashboardProps {
  t: TranslationBundle;
  onNavigate: (path: string) => void;
}

const CATEGORIES: ToolCategory[] = ['networking', 'data', 'automation'];

export function Dashboard({ t, onNavigate }: DashboardProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>, id: ToolId) => {
    if (!shouldHandleClick(event)) return;
    event.preventDefault();
    onNavigate(toolPath(id));
  };

  return (
    <section aria-labelledby="dashboard-heading" className="space-y-8">
      <div className="pb-6 border-b border-slate-200 dark:border-[#262C3A]">
        <p className="text-xs font-medium text-blue-700 dark:text-blue-400">{t.app.slogan}</p>
        <h1
          id="dashboard-heading"
          tabIndex={-1}
          className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100"
        >
          {t.app.dashboardTitle}
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-3xl">
          {t.app.dashboardIntro}
        </p>
        <p className="mt-3 inline-flex items-start gap-2 text-sm text-emerald-800 dark:text-emerald-300">
          <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{t.app.dashboardPrivacy}</span>
        </p>
      </div>

      {CATEGORIES.map((category) => {
        const tools = TOOLS_REGISTRY.filter((tool) => tool.category === category);
        return (
          <div key={category}>
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              {t.app.categories[category]}
            </h2>
            <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {tools.map((tool) => (
                <li key={tool.id}>
                  <a
                    href={toolPath(tool.id)}
                    onClick={(event) => handleClick(event, tool.id)}
                    className="group h-full flex flex-col gap-2 p-4 rounded-xl border border-slate-200 bg-white hover:border-blue-500 hover:shadow-sm dark:border-[#262C3A] dark:bg-[#141821] dark:hover:border-blue-500 transition-colors"
                  >
                    <span className="flex items-center gap-2 text-slate-900 dark:text-slate-100 font-semibold text-sm">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600/10 text-blue-700 dark:text-blue-400">
                        {TOOL_ICONS[tool.id]}
                      </span>
                      {t.tools[tool.id].name}
                    </span>
                    <span className="text-sm text-slate-600 dark:text-slate-400">
                      {t.tools[tool.id].description}
                    </span>
                    <span className="mt-auto inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400">
                      {t.app.openTool}
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
