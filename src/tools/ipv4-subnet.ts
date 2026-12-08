export type Ipv4ParseErrorCode = 'empty' | 'format' | 'ip' | 'prefix';

export type Ipv4Scope =
  | 'rfc1918'
  | 'this_network'
  | 'benchmarking'
  | 'reserved'
  | 'limited_broadcast'
  | 'mixed'
  | 'cgnat'
  | 'loopback'
  | 'link_local'
  | 'multicast'
  | 'documentation'
  | 'default_route'
  | 'public';

export type Ipv4HostMode = 'standard' | 'rfc3021_p2p' | 'rfc_host_32';

export interface ParsedCidr {
  ok: true;
  rawInput: string;
  ip: number;
  prefix: number;
  mask: number;
  wildcard: number;
  network: number;
  broadcast: number;
  normalizedCidr: string;
  hadHostBits: boolean;
}

export interface Ipv4SubnetResult {
  ok: true;
  input: string;
  inputIp: string;
  normalizedCidr: string;
  hadHostBits: boolean;
  prefix: number;
  subnetMask: string;
  wildcardMask: string;
  networkAddress: string;
  broadcastAddress: string | null;
  firstUsableIp: string;
  lastUsableIp: string;
  totalAddresses: number;
  usableHosts: number;
  hostMode: Ipv4HostMode;
  scope: Ipv4Scope;
  binary: {
    ip: string;
    mask: string;
    network: string;
    broadcast: string;
  };
}

export type Ipv4SubnetOutput =
  | Ipv4SubnetResult
  | { ok: false; errorCode: Ipv4ParseErrorCode };

const OCTET_REGEX = /^(0|[1-9]\d{0,2})$/;

export function parseIpv4(ipStr: string): number | null {
  const trimmed = ipStr.trim();
  const parts = trimmed.split('.');
  if (parts.length !== 4) {
    return null;
  }

  let acc = 0;
  for (const part of parts) {
    if (!OCTET_REGEX.test(part)) {
      return null;
    }
    const octet = Number(part);
    if (!Number.isInteger(octet) || octet < 0 || octet > 255) {
      return null;
    }
    acc = ((acc << 8) | octet) >>> 0;
  }
  return acc >>> 0;
}

export function formatIpv4(value: number): string {
  const n = value >>> 0;
  return [
    (n >>> 24) & 0xff,
    (n >>> 16) & 0xff,
    (n >>> 8) & 0xff,
    n & 0xff,
  ].join('.');
}

export function formatBinary32(value: number): string {
  const n = value >>> 0;
  return [
    ((n >>> 24) & 0xff).toString(2).padStart(8, '0'),
    ((n >>> 16) & 0xff).toString(2).padStart(8, '0'),
    ((n >>> 8) & 0xff).toString(2).padStart(8, '0'),
    (n & 0xff).toString(2).padStart(8, '0'),
  ].join('.');
}

export function prefixToMask(prefix: number): number {
  if (prefix === 0) return 0;
  return (0xffffffff << (32 - prefix)) >>> 0;
}

export function parseCidr(
  input: string
): ParsedCidr | { ok: false; errorCode: Ipv4ParseErrorCode } {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ok: false, errorCode: 'empty' };
  }

  const slashParts = trimmed.split('/');
  if (slashParts.length !== 2) {
    return { ok: false, errorCode: 'format' };
  }

  const [ipPart, prefixPart] = slashParts;
  const ip = parseIpv4(ipPart);
  if (ip === null) {
    return { ok: false, errorCode: 'ip' };
  }

  if (!/^(0|[1-9]\d?)$/.test(prefixPart.trim())) {
    return { ok: false, errorCode: 'prefix' };
  }

  const prefix = Number(prefixPart.trim());
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
    return { ok: false, errorCode: 'prefix' };
  }

  const mask = prefixToMask(prefix);
  const wildcard = (~mask) >>> 0;
  const network = (ip & mask) >>> 0;
  const broadcast = (network | wildcard) >>> 0;

  return {
    ok: true,
    rawInput: trimmed,
    ip,
    prefix,
    mask,
    wildcard,
    network,
    broadcast,
    normalizedCidr: `${formatIpv4(network)}/${prefix}`,
    hadHostBits: ip !== network,
  };
}

interface SpecialBlock {
  network: number;
  prefix: number;
  scope: Exclude<Ipv4Scope, 'public' | 'mixed' | 'default_route'>;
}

// IANA IPv4 Special-Purpose Address Registry (RFC 6890 and updates).
// Most specific blocks first, so 255.255.255.255/32 wins over 240.0.0.0/4.
const SPECIAL_BLOCKS: SpecialBlock[] = [
  { network: 0xffffffff, prefix: 32, scope: 'limited_broadcast' },
  { network: 0xc0000200, prefix: 24, scope: 'documentation' }, // 192.0.2.0/24
  { network: 0xc6336400, prefix: 24, scope: 'documentation' }, // 198.51.100.0/24
  { network: 0xcb007100, prefix: 24, scope: 'documentation' }, // 203.0.113.0/24
  { network: 0xc0000000, prefix: 24, scope: 'reserved' }, // 192.0.0.0/24 IETF protocol assignments
  { network: 0xc6120000, prefix: 15, scope: 'benchmarking' }, // 198.18.0.0/15
  { network: 0xa9fe0000, prefix: 16, scope: 'link_local' }, // 169.254.0.0/16
  { network: 0xc0a80000, prefix: 16, scope: 'rfc1918' }, // 192.168.0.0/16
  { network: 0xac100000, prefix: 12, scope: 'rfc1918' }, // 172.16.0.0/12
  { network: 0x64400000, prefix: 10, scope: 'cgnat' }, // 100.64.0.0/10
  { network: 0x00000000, prefix: 8, scope: 'this_network' }, // 0.0.0.0/8
  { network: 0x0a000000, prefix: 8, scope: 'rfc1918' }, // 10.0.0.0/8
  { network: 0x7f000000, prefix: 8, scope: 'loopback' }, // 127.0.0.0/8
  { network: 0xe0000000, prefix: 4, scope: 'multicast' }, // 224.0.0.0/4
  { network: 0xf0000000, prefix: 4, scope: 'reserved' }, // 240.0.0.0/4
];

/**
 * Classifies a normalized range. A range fully inside a special-purpose block gets
 * that block's scope; a supernet that only partially covers special blocks is 'mixed'.
 */
export function classifyIpv4Range(network: number, prefix: number): Ipv4Scope {
  if (prefix === 0) {
    return 'default_route';
  }
  const start = network >>> 0;
  const end = (network | (~prefixToMask(prefix) >>> 0)) >>> 0;

  for (const block of SPECIAL_BLOCKS) {
    const blockEnd = (block.network | (~prefixToMask(block.prefix) >>> 0)) >>> 0;
    if (start >= block.network && end <= blockEnd) {
      return block.scope;
    }
  }
  for (const block of SPECIAL_BLOCKS) {
    const blockEnd = (block.network | (~prefixToMask(block.prefix) >>> 0)) >>> 0;
    if (start <= blockEnd && end >= block.network) {
      return 'mixed';
    }
  }
  return 'public';
}

export function calculateIpv4Subnet(input: string): Ipv4SubnetOutput {
  const parsed = parseCidr(input);
  if (!parsed.ok) {
    return parsed;
  }

  const {
    ip,
    prefix,
    mask,
    wildcard,
    network,
    broadcast,
    normalizedCidr,
    hadHostBits,
  } = parsed;

  const totalAddresses = Math.pow(2, 32 - prefix);

  let hostMode: Ipv4HostMode = 'standard';
  let usableHosts = totalAddresses - 2;
  let broadcastAddress: string | null = formatIpv4(broadcast);
  let firstUsableIp = formatIpv4((network + 1) >>> 0);
  let lastUsableIp = formatIpv4((broadcast - 1) >>> 0);

  if (prefix === 32) {
    hostMode = 'rfc_host_32';
    usableHosts = 1;
    broadcastAddress = null;
    firstUsableIp = formatIpv4(network);
    lastUsableIp = formatIpv4(network);
  } else if (prefix === 31) {
    hostMode = 'rfc3021_p2p';
    usableHosts = 2;
    broadcastAddress = null;
    firstUsableIp = formatIpv4(network);
    lastUsableIp = formatIpv4(broadcast);
  }

  return {
    ok: true,
    input: parsed.rawInput,
    inputIp: formatIpv4(ip),
    normalizedCidr,
    hadHostBits,
    prefix,
    subnetMask: formatIpv4(mask),
    wildcardMask: formatIpv4(wildcard),
    networkAddress: formatIpv4(network),
    broadcastAddress,
    firstUsableIp,
    lastUsableIp,
    totalAddresses,
    usableHosts,
    hostMode,
    scope: classifyIpv4Range(network, prefix),
    binary: {
      ip: formatBinary32(ip),
      mask: formatBinary32(mask),
      network: formatBinary32(network),
      broadcast: formatBinary32(broadcast),
    },
  };
}
