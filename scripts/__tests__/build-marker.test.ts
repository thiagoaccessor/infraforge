import { describe, expect, it } from 'vitest';
import {
  DEFAULT_BUILD_ID,
  injectBuildMarker,
  readBuildMarker,
  resolveBuildId,
} from '../build-marker.ts';

const html = '<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8" />\n  </head>\n</html>';

describe('resolveBuildId', () => {
  it('uses INFRAFORGE_BUILD_ID when set', () => {
    const id = '8e069cd0123456789abcdef0123456789abcdef0-12345678901-2';
    expect(resolveBuildId({ INFRAFORGE_BUILD_ID: id })).toBe(id);
  });

  it('falls back to "dev" when unset or blank', () => {
    expect(resolveBuildId({})).toBe(DEFAULT_BUILD_ID);
    expect(resolveBuildId({ INFRAFORGE_BUILD_ID: '   ' })).toBe(DEFAULT_BUILD_ID);
  });

  it('rejects values that could break the HTML or are too long', () => {
    for (const bad of ['"><script>', 'a b', 'x'.repeat(65), 'ação']) {
      expect(() => resolveBuildId({ INFRAFORGE_BUILD_ID: bad })).toThrow(/INFRAFORGE_BUILD_ID/);
    }
  });
});

describe('injectBuildMarker / readBuildMarker', () => {
  it('inserts the marker inside <head> and reads it back', () => {
    const out = injectBuildMarker(html, 'abc-1-1');
    expect(out).toMatch(/<head>\n {4}<meta name="infraforge-build" content="abc-1-1" \/>/);
    expect(readBuildMarker(out)).toBe('abc-1-1');
  });

  it('works with attributes on <head>', () => {
    expect(readBuildMarker(injectBuildMarker('<html><head lang="x"></head></html>', 'b'))).toBe('b');
  });

  it('returns null when there is no marker', () => {
    expect(readBuildMarker(html)).toBeNull();
  });

  it('refuses documents without <head>, duplicates and invalid ids', () => {
    expect(() => injectBuildMarker('<html></html>', 'a')).toThrow(/no <head>/);
    expect(() => injectBuildMarker(injectBuildMarker(html, 'a'), 'b')).toThrow(/already/);
    expect(() => injectBuildMarker(html, '"x')).toThrow(/Invalid build id/);
  });
});
