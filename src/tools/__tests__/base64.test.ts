import { describe, expect, it } from 'vitest';
import { MAX_BASE64_INPUT_BYTES, decodeBase64Utf8, encodeBase64Utf8 } from '../base64';

describe('Base64 UTF-8 Encoder / Decoder', () => {
  it('encodes and decodes multi-byte UTF-8 and emoji round-trip', () => {
    const text = 'Infraestrutura — ação 🚀';
    const encoded = encodeBase64Utf8(text);
    expect(encoded.ok).toBe(true);
    if (!encoded.ok) return;

    const decoded = decodeBase64Utf8(encoded.output);
    expect(decoded.ok).toBe(true);
    if (!decoded.ok) return;

    expect(decoded.output).toBe(text);
    expect(decoded.byteLength).toBe(new TextEncoder().encode(text).length);
  });

  it('supports URL-safe encoding and unpadded decoding', () => {
    const encoded = encodeBase64Utf8('foo?bar>baz+qux/', {
      urlSafe: true,
      omitPadding: true,
    });
    expect(encoded.ok).toBe(true);
    if (!encoded.ok) return;

    expect(encoded.output).not.toMatch(/[+/=]/);
    const decoded = decodeBase64Utf8(encoded.output, { urlSafe: true });
    expect(decoded.ok).toBe(true);
    if (!decoded.ok) return;
    expect(decoded.output).toBe('foo?bar>baz+qux/');
  });

  it('rejects invalid Base64 characters, padding, and malformed UTF-8 bytes', () => {
    expect(decodeBase64Utf8('')).toEqual({ ok: false, errorCode: 'empty' });
    expect(decodeBase64Utf8('abc$def=')).toEqual({ ok: false, errorCode: 'invalid_chars' });
    expect(decodeBase64Utf8('ab==cd==')).toEqual({ ok: false, errorCode: 'invalid_padding' });
    expect(decodeBase64Utf8('a')).toEqual({ ok: false, errorCode: 'invalid_length' });
    // 0xFF 0xFE is not valid UTF-8 -> //4=
    expect(decodeBase64Utf8('//4=')).toEqual({ ok: false, errorCode: 'invalid_utf8' });
  });
});

describe('Base64 — limits and strictness', () => {
  it('rejects inputs above 256 KiB in both directions', () => {
    expect(encodeBase64Utf8('a'.repeat(MAX_BASE64_INPUT_BYTES + 1))).toEqual({ ok: false, errorCode: 'too_large' });
    expect(encodeBase64Utf8('a'.repeat(MAX_BASE64_INPUT_BYTES)).ok).toBe(true);
    expect(decodeBase64Utf8('A'.repeat(MAX_BASE64_INPUT_BYTES + 4))).toEqual({ ok: false, errorCode: 'too_large' });
  });

  it('rejects non-canonical trailing bits', () => {
    expect(decodeBase64Utf8('QQ==')).toMatchObject({ ok: true, output: 'A' });
    expect(decodeBase64Utf8('QR==')).toEqual({ ok: false, errorCode: 'invalid_padding' });
  });

  it('requires padding for standard alphabet and tolerates it in URL-safe mode', () => {
    expect(decodeBase64Utf8('T2zDoQ')).toEqual({ ok: false, errorCode: 'invalid_length' });
    expect(decodeBase64Utf8('T2zDoQ', { urlSafe: true })).toMatchObject({ ok: true, output: 'Olá' });
    expect(decodeBase64Utf8('T2zD\noQ==')).toMatchObject({ ok: true, output: 'Olá' });
    expect(decodeBase64Utf8('T2zD\noQ==', { ignoreWhitespace: false })).toEqual({
      ok: false,
      errorCode: 'invalid_chars',
    });
  });
});
