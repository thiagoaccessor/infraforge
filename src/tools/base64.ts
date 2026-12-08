export type Base64ErrorCode =
  | 'empty'
  | 'invalid_chars'
  | 'invalid_length'
  | 'invalid_padding'
  | 'invalid_utf8'
  | 'too_large';

/** Same limit as the converters (SPEC: 256 KiB). */
export const MAX_BASE64_INPUT_BYTES = 256 * 1024;

export interface Base64EncodeOptions {
  urlSafe?: boolean;
  omitPadding?: boolean;
}

export interface Base64DecodeOptions {
  urlSafe?: boolean;
  ignoreWhitespace?: boolean;
}

export type Base64Result =
  | {
      ok: true;
      output: string;
      byteLength: number;
      charLength: number;
    }
  | {
      ok: false;
      errorCode: Base64ErrorCode;
    };

function bytesToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function base64ToBytes(normalized: string): Uint8Array {
  const binary = atob(normalized);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodeBase64Utf8(
  input: string,
  options: Base64EncodeOptions = {}
): Base64Result {
  if (input.length === 0) {
    return { ok: false, errorCode: 'empty' };
  }

  const encoder = new TextEncoder();
  const bytes = encoder.encode(input);
  if (bytes.length > MAX_BASE64_INPUT_BYTES) {
    return { ok: false, errorCode: 'too_large' };
  }
  let encoded = bytesToBase64(bytes);

  if (options.urlSafe) {
    encoded = encoded.replace(/\+/g, '-').replace(/\//g, '_');
  }
  if (options.omitPadding) {
    encoded = encoded.replace(/=+$/, '');
  }

  return {
    ok: true,
    output: encoded,
    byteLength: bytes.length,
    charLength: encoded.length,
  };
}

export function decodeBase64Utf8(
  input: string,
  options: Base64DecodeOptions = {}
): Base64Result {
  const ignoreWhitespace = options.ignoreWhitespace ?? true;
  const cleaned = ignoreWhitespace ? input.replace(/\s+/g, '') : input.trim();

  if (cleaned.length === 0) {
    return { ok: false, errorCode: 'empty' };
  }
  if (cleaned.length > MAX_BASE64_INPUT_BYTES) {
    return { ok: false, errorCode: 'too_large' };
  }

  const allowedRegex = options.urlSafe
    ? /^[A-Za-z0-9\-_=]+$/
    : /^[A-Za-z0-9+/=]+$/;

  if (!allowedRegex.test(cleaned)) {
    return { ok: false, errorCode: 'invalid_chars' };
  }

  const firstPadIdx = cleaned.indexOf('=');
  if (firstPadIdx !== -1) {
    const padTail = cleaned.slice(firstPadIdx);
    if (!/^={1,2}$/.test(padTail)) {
      return { ok: false, errorCode: 'invalid_padding' };
    }
    if (cleaned.length % 4 !== 0) {
      return { ok: false, errorCode: 'invalid_length' };
    }
  } else {
    if (cleaned.length % 4 === 1) {
      return { ok: false, errorCode: 'invalid_length' };
    }
    if (!options.urlSafe && cleaned.length % 4 !== 0) {
      return { ok: false, errorCode: 'invalid_length' };
    }
  }

  let standard = options.urlSafe
    ? cleaned.replace(/-/g, '+').replace(/_/g, '/')
    : cleaned;

  const remainder = standard.length % 4;
  if (remainder === 2) {
    standard += '==';
  } else if (remainder === 3) {
    standard += '=';
  }

  let bytes: Uint8Array;
  try {
    bytes = base64ToBytes(standard);
  } catch {
    return { ok: false, errorCode: 'invalid_chars' };
  }

  // Reject non-canonical encodings (unused trailing bits set, e.g. "QR=="):
  // re-encoding must reproduce the input exactly.
  if (bytesToBase64(bytes) !== standard) {
    return { ok: false, errorCode: 'invalid_padding' };
  }

  try {
    const decoder = new TextDecoder('utf-8', { fatal: true });
    const text = decoder.decode(bytes);
    return {
      ok: true,
      output: text,
      byteLength: bytes.length,
      charLength: text.length,
    };
  } catch {
    return { ok: false, errorCode: 'invalid_utf8' };
  }
}
