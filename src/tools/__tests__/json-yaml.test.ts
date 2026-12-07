import { describe, expect, it } from 'vitest';
import {
  MAX_NESTING_DEPTH,
  MAX_PAYLOAD_BYTES,
  convertJsonToYaml,
  convertYamlToJson,
} from '../json-yaml';

describe('Secure JSON / YAML Converter', () => {
  it('converts YAML to JSON and back bidirectionally', () => {
    const yaml = 'service: api\nreplicas: 3\nports:\n  - 8080\n';
    const jsonRes = convertYamlToJson(yaml);
    expect(jsonRes.ok).toBe(true);
    if (!jsonRes.ok) return;

    expect(JSON.parse(jsonRes.output)).toEqual({
      service: 'api',
      replicas: 3,
      ports: [8080],
    });

    const yamlRes = convertJsonToYaml(jsonRes.output);
    expect(yamlRes.ok).toBe(true);
    if (!yamlRes.ok) return;
    expect(yamlRes.output).toContain('service: api');
  });

  it('enforces exact 256 KiB payload limit', () => {
    const prefix = '{"k":"';
    const suffix = '"}';
    const maxFiller = MAX_PAYLOAD_BYTES - prefix.length - suffix.length;
    const atLimit = `${prefix}${'a'.repeat(maxFiller)}${suffix}`;
    const overLimit = `${prefix}${'a'.repeat(maxFiller + 1)}${suffix}`;

    expect(convertJsonToYaml(atLimit).ok).toBe(true);
    const overRes = convertJsonToYaml(overLimit);
    expect(overRes.ok).toBe(false);
    if (!overRes.ok) {
      expect(overRes.errorCode).toBe('payload_too_large');
    }
  });

  it('rejects unsafe and non-core YAML tags', () => {
    const jsTag = convertYamlToJson('fn: !!js/function "function() { return 1; }"');
    expect(jsTag.ok).toBe(false);
    if (!jsTag.ok) {
      expect(jsTag.errorCode).toBe('unsafe_tag');
    }

    const customTag = convertYamlToJson('val: !custom_tag hello');
    expect(customTag.ok).toBe(false);
    if (!customTag.ok) {
      expect(customTag.errorCode).toBe('unsafe_tag');
    }
  });

  it('rejects duplicate keys in both YAML and JSON', () => {
    const dupYaml = convertYamlToJson('region: us-east-1\nregion: sa-east-1');
    expect(dupYaml.ok).toBe(false);
    if (!dupYaml.ok) {
      expect(dupYaml.errorCode).toBe('duplicate_key');
    }

    const dupJson = convertJsonToYaml('{"env":"dev","env":"prod"}');
    expect(dupJson.ok).toBe(false);
    if (!dupJson.ok) {
      expect(dupJson.errorCode).toBe('duplicate_key');
    }
  });

  it('rejects Billion Laughs alias expansion bombs', () => {
    const bomb = `
a: &a ["lol","lol","lol","lol","lol","lol","lol","lol","lol"]
b: &b [*a,*a,*a,*a,*a,*a,*a,*a,*a]
c: &c [*b,*b,*b,*b,*b,*b,*b,*b,*b]
d: &d [*c,*c,*c,*c,*c,*c,*c,*c,*c]
e: [*d,*d,*d,*d,*d,*d,*d,*d,*d]
`;
    const res = convertYamlToJson(bomb);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.errorCode).toBe('alias_expansion_limit');
    }
  });

  it('rejects non-finite YAML numbers such as .inf and .nan', () => {
    const res = convertYamlToJson('timeout: .inf');
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.errorCode).toBe('non_finite_number');
    }
  });
});

describe('Secure JSON / YAML Converter — stack safety and edge cases', () => {
  const deepJson = '['.repeat(100000) + ']'.repeat(100000);

  it('never throws on extremely deep JSON (JSON → YAML)', () => {
    expect(() => convertJsonToYaml(deepJson)).not.toThrow();
    const res = convertJsonToYaml(deepJson);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.errorCode).toBe('nesting_too_deep');
  });

  it('never throws on deep flow and block YAML (YAML → JSON)', () => {
    for (const input of [deepJson, '- '.repeat(5000) + 'x', '{a: '.repeat(2000) + '1' + '}'.repeat(2000)]) {
      expect(() => convertYamlToJson(input)).not.toThrow();
      const res = convertYamlToJson(input);
      expect(res.ok).toBe(false);
      if (!res.ok) expect(res.errorCode).toBe('nesting_too_deep');
    }
  });

  it('accepts nesting exactly at the limit and rejects one level deeper', () => {
    const atLimit = '['.repeat(MAX_NESTING_DEPTH) + ']'.repeat(MAX_NESTING_DEPTH);
    const overLimit = '['.repeat(MAX_NESTING_DEPTH + 1) + ']'.repeat(MAX_NESTING_DEPTH + 1);
    expect(convertJsonToYaml(atLimit).ok).toBe(true);
    const over = convertJsonToYaml(overLimit);
    expect(over.ok).toBe(false);
    if (!over.ok) expect(over.errorCode).toBe('nesting_too_deep');
  });

  it('does not confuse brackets or duplicate-looking text inside strings', () => {
    const res = convertJsonToYaml('{"a":"[[[{{{","b":"a","c":{"a":1}}');
    expect(res.ok).toBe(true);
    const escaped = convertJsonToYaml('{"k\u0065y":1,"key":2}');
    expect(escaped.ok).toBe(false);
    if (!escaped.ok) expect(escaped.errorCode).toBe('duplicate_key');
  });

  it('preserves JSON scalar types (string, number, boolean, null)', () => {
    const res = convertYamlToJson('s: "08"\nn: 8\nb: true\nz: null\nf: 1.5');
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(JSON.parse(res.output)).toEqual({ s: '08', n: 8, b: true, z: null, f: 1.5 });
  });

  it('rejects non-core tags such as !!binary, !!set and !!timestamp', () => {
    for (const doc of ['a: !!binary aGVsbG8=', 'a: !!set {x}', 'a: !!timestamp 2026-01-01']) {
      const res = convertYamlToJson(doc);
      expect(res.ok).toBe(false);
      if (!res.ok) expect(res.errorCode).toBe('unsafe_tag');
    }
  });

  it('rejects complex mapping keys and reports syntax errors', () => {
    const complex = convertYamlToJson('? [a, b]\n: value');
    expect(complex.ok).toBe(false);
    if (!complex.ok) expect(complex.errorCode).toBe('non_scalar_key');
    const broken = convertJsonToYaml('{"a": }');
    expect(broken.ok).toBe(false);
    if (!broken.ok) expect(broken.errorCode).toBe('syntax_error');
    expect(convertYamlToJson('   ')).toEqual({ ok: false, errorCode: 'empty' });
  });

  it('does not pollute Object.prototype through __proto__ keys', () => {
    const fromYaml = convertYamlToJson('__proto__:\n  polluted: true');
    const fromJson = convertJsonToYaml('{"__proto__":{"polluted":true}}');
    expect(fromYaml.ok).toBe(true);
    expect(fromJson.ok).toBe(true);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });
});
