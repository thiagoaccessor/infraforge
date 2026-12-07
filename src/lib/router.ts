import { useCallback, useEffect, useState } from 'react';
import { TOOLS_REGISTRY, type ToolId } from '../types/infraforge';

/**
 * Minimal client-side router based on the History API.
 * Only the tool id is ever placed in the URL — never user input.
 * Vercel serves index.html for every path (see vercel.json rewrites).
 */
export type Route =
  | { kind: 'dashboard' }
  | { kind: 'tool'; toolId: ToolId }
  | { kind: 'not_found' };

const TOOL_IDS = new Set<string>(TOOLS_REGISTRY.map((tool) => tool.id));

export function toolPath(id: ToolId): string {
  return `/tools/${id}`;
}

export const DASHBOARD_PATH = '/';

export function parseRoute(pathname: string): Route {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/' || clean === '/index.html') {
    return { kind: 'dashboard' };
  }
  const match = /^\/tools\/([a-z0-9-]+)$/.exec(clean);
  if (match && TOOL_IDS.has(match[1])) {
    return { kind: 'tool', toolId: match[1] as ToolId };
  }
  return { kind: 'not_found' };
}

export function routeKey(route: Route): string {
  return route.kind === 'tool' ? `tool:${route.toolId}` : route.kind;
}

export function useRoute(): { route: Route; navigate: (path: string) => void } {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.pathname));

  useEffect(() => {
    const onPopState = () => setRoute(parseRoute(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path: string) => {
    if (path !== window.location.pathname) {
      window.history.pushState(null, '', path);
    }
    setRoute(parseRoute(path));
    window.scrollTo?.(0, 0);
  }, []);

  return { route, navigate };
}

/** Lets plain <a href> links use client-side navigation while keeping
 *  modifier-click / middle-click behaviour (open in new tab) intact. */
export function shouldHandleClick(event: {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  defaultPrevented: boolean;
}): boolean {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}
