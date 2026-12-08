import { describe, expect, it } from 'vitest';
import { parseRoute, routeKey, shouldHandleClick, toolPath } from '../router';

describe('router', () => {
  it('parses dashboard, tool and unknown paths', () => {
    expect(parseRoute('/')).toEqual({ kind: 'dashboard' });
    expect(parseRoute('')).toEqual({ kind: 'dashboard' });
    expect(parseRoute('/index.html')).toEqual({ kind: 'dashboard' });
    expect(parseRoute('/tools/cron')).toEqual({ kind: 'tool', toolId: 'cron' });
    expect(parseRoute('/tools/json-yaml/')).toEqual({ kind: 'tool', toolId: 'json-yaml' });
    expect(parseRoute('/tools/unknown')).toEqual({ kind: 'not_found' });
    expect(parseRoute('/tools/CRON')).toEqual({ kind: 'not_found' });
    expect(parseRoute('/tools/cron/extra')).toEqual({ kind: 'not_found' });
    expect(parseRoute('/tools/__proto__')).toEqual({ kind: 'not_found' });
  });

  it('builds paths that round-trip', () => {
    expect(parseRoute(toolPath('cidr-overlap'))).toEqual({ kind: 'tool', toolId: 'cidr-overlap' });
    expect(routeKey({ kind: 'tool', toolId: 'base64' })).toBe('tool:base64');
  });

  it('only intercepts plain left clicks', () => {
    const base = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, defaultPrevented: false };
    expect(shouldHandleClick(base)).toBe(true);
    expect(shouldHandleClick({ ...base, ctrlKey: true })).toBe(false);
    expect(shouldHandleClick({ ...base, metaKey: true })).toBe(false);
    expect(shouldHandleClick({ ...base, button: 1 })).toBe(false);
    expect(shouldHandleClick({ ...base, defaultPrevented: true })).toBe(false);
  });
});
