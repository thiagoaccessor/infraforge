import {
  Alias,
  isMap,
  isNode,
  isPair,
  isSeq,
  parseDocument,
  stringify as yamlStringify,
  visit,
} from 'yaml';

export const MAX_PAYLOAD_BYTES = 256 * 1024; // 256 KiB
export const MAX_ALIAS_COUNT = 25;
export const MAX_EXPANDED_NODES = 10000;
export const MAX_NESTING_DEPTH = 100;

export type ConversionDirection = 'yaml-to-json' | 'json-to-yaml';

export type JsonYamlErrorCode =
  | 'empty'
  | 'payload_too_large'
  | 'unsafe_tag'
  | 'duplicate_key'
  | 'alias_expansion_limit'
  | 'non_finite_number'
  | 'non_scalar_key'
  | 'nesting_too_deep'
  | 'syntax_error'
  | 'output_too_large';

export type JsonYamlResult =
  | {
      ok: true;
      output: string;
      inputBytes: number;
      outputBytes: number;
    }
  | {
      ok: false;
      errorCode: JsonYamlErrorCode;
      detail?: string;
    };

type Failure = Extract<JsonYamlResult, { ok: false }>;
type SafetyCheck = { ok: true } | Failure;

const SAFE_CORE_TAGS = new Set([
  'tag:yaml.org,2002:null',
  'tag:yaml.org,2002:bool',
  'tag:yaml.org,2002:int',
  'tag:yaml.org,2002:float',
  'tag:yaml.org,2002:str',
  'tag:yaml.org,2002:seq',
  'tag:yaml.org,2002:map',
]);

const JSON_ESCAPES: Record<string, string> = {
  '"': '"',
  '\\': '\\',
  '/': '/',
  b: '\b',
  f: '\f',
  n: '\n',
  r: '\r',
  t: '\t',
};

function utf8ByteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}

function isStackOverflow(err: unknown): boolean {
  return err instanceof RangeError || (err instanceof Error && /call stack/i.test(err.message));
}

/**
 * Iterative (stack-safe) scan of raw JSON text. Detects duplicate object keys,
 * which JSON.parse silently collapses, and enforces MAX_NESTING_DEPTH.
 * Malformed input is left for JSON.parse to report.
 */
function scanJsonStructure(input: string): SafetyCheck {
  const len = input.length;
  // Object frames hold their key set; array frames hold null.
  const stack: (Set<string> | null)[] = [];
  let expectKey = false;
  let idx = 0;

  while (idx < len) {
    const ch = input[idx];
    if (ch === '"') {
      let out = '';
      let closed = false;
      idx++;
      while (idx < len) {
        const c = input[idx++];
        if (c === '\\') {
          const esc = input[idx++];
          if (esc === 'u') {
            const hex = input.slice(idx, idx + 4);
            if (!/^[0-9a-fA-F]{4}$/.test(hex)) return { ok: true };
            out += String.fromCharCode(parseInt(hex, 16));
            idx += 4;
          } else {
            out += JSON_ESCAPES[esc] ?? esc;
          }
        } else if (c === '"') {
          closed = true;
          break;
        } else {
          out += c;
        }
      }
      if (!closed) return { ok: true };
      const top = stack[stack.length - 1];
      if (expectKey && top) {
        if (top.has(out)) return { ok: false, errorCode: 'duplicate_key', detail: out };
        top.add(out);
      }
      expectKey = false;
      continue;
    }
    if (ch === '{' || ch === '[') {
      stack.push(ch === '{' ? new Set<string>() : null);
      if (stack.length > MAX_NESTING_DEPTH) {
        return { ok: false, errorCode: 'nesting_too_deep', detail: `>${MAX_NESTING_DEPTH}` };
      }
      expectKey = ch === '{';
    } else if (ch === '}' || ch === ']') {
      stack.pop();
      expectKey = false;
    } else if (ch === ',') {
      expectKey = stack[stack.length - 1] instanceof Set;
    }
    idx++;
  }
  return { ok: true };
}

/** Iterative validation of a parsed value: node budget, depth and finite numbers. */
function validateSafeJsValue(root: unknown): SafetyCheck {
  const stack: { value: unknown; depth: number }[] = [{ value: root, depth: 0 }];
  let nodes = 0;
  while (stack.length > 0) {
    const { value, depth } = stack.pop()!;
    nodes += 1;
    if (nodes > MAX_EXPANDED_NODES) {
      return { ok: false, errorCode: 'alias_expansion_limit', detail: `>${MAX_EXPANDED_NODES} nodes` };
    }
    if (depth > MAX_NESTING_DEPTH) {
      return { ok: false, errorCode: 'nesting_too_deep', detail: `>${MAX_NESTING_DEPTH}` };
    }
    if (typeof value === 'number' && !Number.isFinite(value)) {
      return { ok: false, errorCode: 'non_finite_number', detail: String(value) };
    }
    if (Array.isArray(value)) {
      for (const item of value) stack.push({ value: item, depth: depth + 1 });
    } else if (value !== null && typeof value === 'object') {
      for (const item of Object.values(value as Record<string, unknown>)) {
        stack.push({ value: item, depth: depth + 1 });
      }
    }
  }
  return { ok: true };
}

/** Iterative depth check over the YAML AST, run before any recursive library walk. */
function yamlAstTooDeep(rootNode: unknown): boolean {
  const stack: { node: unknown; depth: number }[] = [{ node: rootNode, depth: 0 }];
  while (stack.length > 0) {
    const { node, depth } = stack.pop()!;
    if (depth > MAX_NESTING_DEPTH) return true;
    if (isMap(node) || isSeq(node)) {
      for (const item of node.items as unknown[]) stack.push({ node: item, depth: depth + 1 });
    } else if (isPair(node)) {
      stack.push({ node: node.key, depth });
      stack.push({ node: node.value, depth });
    }
  }
  return false;
}

function convertYamlToJsonUnsafe(input: string, indent: number): JsonYamlResult {
  if (!input.trim()) {
    return { ok: false, errorCode: 'empty' };
  }

  const inputBytes = utf8ByteLength(input);
  if (inputBytes > MAX_PAYLOAD_BYTES) {
    return { ok: false, errorCode: 'payload_too_large', detail: `${inputBytes} bytes` };
  }

  // Flow collections ([...] / {...}) can be nested arbitrarily deep in YAML too;
  // reject before the parser recurses into them.
  const flowDepth = scanJsonStructure(input);
  if (!flowDepth.ok && flowDepth.errorCode === 'nesting_too_deep') {
    return flowDepth;
  }

  const doc = parseDocument(input, {
    schema: 'core',
    uniqueKeys: true,
    strict: true,
  });

  if (doc.errors.length > 0) {
    const msg = doc.errors[0].message || 'YAML syntax error';
    if (/call stack/i.test(msg)) {
      return { ok: false, errorCode: 'nesting_too_deep', detail: `>${MAX_NESTING_DEPTH}` };
    }
    if (/duplicate/i.test(msg) || /unique/i.test(msg)) {
      return { ok: false, errorCode: 'duplicate_key', detail: msg };
    }
    if (/tag/i.test(msg)) {
      return { ok: false, errorCode: 'unsafe_tag', detail: msg };
    }
    if (/alias/i.test(msg)) {
      return { ok: false, errorCode: 'alias_expansion_limit', detail: msg };
    }
    return { ok: false, errorCode: 'syntax_error', detail: msg };
  }

  if (yamlAstTooDeep(doc.contents)) {
    return { ok: false, errorCode: 'nesting_too_deep', detail: `>${MAX_NESTING_DEPTH}` };
  }

  let unsafeTagFound: string | null = null;
  let nonScalarKeyFound = false;
  let aliasCount = 0;

  visit(doc, {
    Node(_key, node) {
      if (isNode(node) && node.tag && !SAFE_CORE_TAGS.has(node.tag)) {
        unsafeTagFound = node.tag;
        return visit.BREAK;
      }
      if (node instanceof Alias) {
        aliasCount += 1;
        if (aliasCount > MAX_ALIAS_COUNT) {
          return visit.BREAK;
        }
      }
      return undefined;
    },
    Pair(_key, pair) {
      if (isNode(pair.key)) {
        const tag = pair.key.tag;
        if (tag && !SAFE_CORE_TAGS.has(tag)) {
          unsafeTagFound = tag;
          return visit.BREAK;
        }
        if ('items' in pair.key) {
          nonScalarKeyFound = true;
          return visit.BREAK;
        }
      }
      return undefined;
    },
  });

  if (unsafeTagFound) {
    return { ok: false, errorCode: 'unsafe_tag', detail: unsafeTagFound };
  }
  if (nonScalarKeyFound) {
    return { ok: false, errorCode: 'non_scalar_key' };
  }
  if (aliasCount > MAX_ALIAS_COUNT) {
    return { ok: false, errorCode: 'alias_expansion_limit', detail: `${aliasCount} aliases` };
  }

  let jsValue: unknown;
  try {
    jsValue = doc.toJS({ maxAliasCount: MAX_ALIAS_COUNT });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (/alias/i.test(msg)) {
      return { ok: false, errorCode: 'alias_expansion_limit', detail: msg };
    }
    throw err;
  }

  const safetyCheck = validateSafeJsValue(jsValue);
  if (!safetyCheck.ok) {
    return safetyCheck;
  }

  const output = JSON.stringify(jsValue, null, indent) ?? 'null';
  const outputBytes = utf8ByteLength(output);
  if (outputBytes > MAX_PAYLOAD_BYTES) {
    return { ok: false, errorCode: 'output_too_large', detail: `${outputBytes} bytes` };
  }

  return { ok: true, output, inputBytes, outputBytes };
}

function convertJsonToYamlUnsafe(input: string, indent: number): JsonYamlResult {
  if (!input.trim()) {
    return { ok: false, errorCode: 'empty' };
  }

  const inputBytes = utf8ByteLength(input);
  if (inputBytes > MAX_PAYLOAD_BYTES) {
    return { ok: false, errorCode: 'payload_too_large', detail: `${inputBytes} bytes` };
  }

  const structure = scanJsonStructure(input);
  if (!structure.ok) {
    return structure;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch (err) {
    return {
      ok: false,
      errorCode: 'syntax_error',
      detail: err instanceof Error ? err.message : String(err),
    };
  }

  const safetyCheck = validateSafeJsValue(parsed);
  if (!safetyCheck.ok) {
    return safetyCheck;
  }

  const output = yamlStringify(parsed, {
    indent,
    aliasDuplicateObjects: false,
  }).trimEnd();

  const outputBytes = utf8ByteLength(output);
  if (outputBytes > MAX_PAYLOAD_BYTES) {
    return { ok: false, errorCode: 'output_too_large', detail: `${outputBytes} bytes` };
  }

  return { ok: true, output, inputBytes, outputBytes };
}

/** Last line of defence: no input may make a converter throw. */
function guard(fn: () => JsonYamlResult): JsonYamlResult {
  try {
    return fn();
  } catch (err) {
    if (isStackOverflow(err)) {
      return { ok: false, errorCode: 'nesting_too_deep', detail: `>${MAX_NESTING_DEPTH}` };
    }
    return {
      ok: false,
      errorCode: 'syntax_error',
      detail: err instanceof Error ? err.message : String(err),
    };
  }
}

export function convertYamlToJson(input: string, indent = 2): JsonYamlResult {
  return guard(() => convertYamlToJsonUnsafe(input, indent));
}

export function convertJsonToYaml(input: string, indent = 2): JsonYamlResult {
  return guard(() => convertJsonToYamlUnsafe(input, indent));
}

export function convertJsonYaml(
  input: string,
  direction: ConversionDirection,
  indent = 2
): JsonYamlResult {
  return direction === 'yaml-to-json'
    ? convertYamlToJson(input, indent)
    : convertJsonToYaml(input, indent);
}
