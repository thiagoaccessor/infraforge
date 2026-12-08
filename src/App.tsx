import { useEffect, useRef, useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { ErrorBoundary } from './components/ErrorBoundary';
import { NotFound } from './components/NotFound';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { Base64Tool } from './components/tools/Base64Tool';
import { CidrOverlapTool } from './components/tools/CidrOverlapTool';
import { CloudSubnetTool } from './components/tools/CloudSubnetTool';
import { CronTool } from './components/tools/CronTool';
import { Ipv4SubnetTool } from './components/tools/Ipv4SubnetTool';
import { JsonYamlTool } from './components/tools/JsonYamlTool';
import { usePreferences } from './hooks/usePreferences';
import { TRANSLATIONS } from './i18n/translations';
import { routeKey, useRoute } from './lib/router';
import type { ToolId } from './types/infraforge';

export default function App() {
  const { theme, toggleTheme, language, setLanguage } = usePreferences();
  const { route, navigate } = useRoute();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const isFirstRender = useRef(true);

  const t = TRANSLATIONS[language];
  const activeTool: ToolId | null = route.kind === 'tool' ? route.toolId : null;
  const key = routeKey(route);

  const currentLabel =
    route.kind === 'tool'
      ? t.tools[route.toolId].shortName
      : route.kind === 'dashboard'
        ? t.app.homeLabel
        : t.app.notFoundTitle;

  useEffect(() => {
    const pageTitle =
      route.kind === 'tool'
        ? t.tools[route.toolId].name
        : route.kind === 'dashboard'
          ? t.app.slogan
          : t.app.notFoundTitle;
    document.title = `${pageTitle} · ${t.app.name}`;
  }, [route, t]);

  // Move focus to the new page heading after client-side navigation (not on first load).
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    mainRef.current?.querySelector<HTMLElement>('h1')?.focus();
  }, [key]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const renderTool = (id: ToolId) => {
    switch (id) {
      case 'ipv4-subnet':
        return <Ipv4SubnetTool t={t} language={language} />;
      case 'cidr-overlap':
        return <CidrOverlapTool t={t} language={language} />;
      case 'cloud-subnet':
        return <CloudSubnetTool t={t} language={language} />;
      case 'base64':
        return <Base64Tool t={t} />;
      case 'json-yaml':
        return <JsonYamlTool t={t} />;
      case 'cron':
        return <CronTool t={t} language={language} />;
    }
  };

  const renderPage = () => {
    if (route.kind === 'tool') return renderTool(route.toolId);
    if (route.kind === 'dashboard') return <Dashboard t={t} onNavigate={navigate} />;
    return <NotFound t={t} onNavigate={navigate} />;
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900 dark:bg-[#0D1017] dark:text-slate-100">
      <a
        href="#main-workspace"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-blue-600 focus:text-white focus:text-sm focus:font-semibold"
      >
        {t.app.skipToContent}
      </a>

      <Sidebar
        activeTool={activeTool}
        isDashboard={route.kind === 'dashboard'}
        onNavigate={navigate}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        t={t}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          currentLabel={currentLabel}
          onNavigate={navigate}
          theme={theme}
          onToggleTheme={toggleTheme}
          language={language}
          onChangeLanguage={setLanguage}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          t={t}
        />

        <main
          id="main-workspace"
          ref={mainRef}
          tabIndex={-1}
          className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 focus:outline-none"
        >
          <ErrorBoundary
            key={key}
            title={t.app.crashTitle}
            body={t.app.crashBody}
            resetLabel={t.app.crashReset}
          >
            {renderPage()}
          </ErrorBoundary>
        </main>

        <footer className="border-t border-slate-200 dark:border-[#262C3A] px-4 sm:px-6 lg:px-8 py-4">
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
            <p>
              {t.app.name} · {t.app.slogan} · {t.app.authorLabel}
            </p>
            <p>{t.app.clientSideNotice}</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
