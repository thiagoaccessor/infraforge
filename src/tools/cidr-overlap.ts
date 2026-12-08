import {
  formatIpv4,
  parseCidr,
  type Ipv4ParseErrorCode,
} from './ipv4-subnet';

export type CidrRelation =
  | 'identical'
  | 'a_contains_b'
  | 'b_contains_a'
  | 'disjoint';

export interface NormalizedCidrSummary {
  rawInput: string;
  normalizedCidr: string;
  hadHostBits: boolean;
  networkAddress: string;
  broadcastAddress: string;
  prefix: number;
  totalAddresses: number;
}

export interface CidrOverlapResult {
  ok: true;
  relation: CidrRelation;
  overlaps: boolean;
  overlapCidr: string | null;
  overlapStartIp: string | null;
  overlapEndIp: string | null;
  overlapAddressCount: number;
  networkA: NormalizedCidrSummary;
  networkB: NormalizedCidrSummary;
}

export type CidrOverlapOutput =
  | CidrOverlapResult
  | {
      ok: false;
      target: 'a' | 'b';
      errorCode: Ipv4ParseErrorCode;
    };

export function checkCidrOverlap(
  cidrA: string,
  cidrB: string
): CidrOverlapOutput {
  const parsedA = parseCidr(cidrA);
  if (!parsedA.ok) {
    return { ok: false, target: 'a', errorCode: parsedA.errorCode };
  }

  const parsedB = parseCidr(cidrB);
  if (!parsedB.ok) {
    return { ok: false, target: 'b', errorCode: parsedB.errorCode };
  }

  const startA = parsedA.network;
  const endA = parsedA.broadcast;
  const startB = parsedB.network;
  const endB = parsedB.broadcast;

  const summaryA: NormalizedCidrSummary = {
    rawInput: parsedA.rawInput,
    normalizedCidr: parsedA.normalizedCidr,
    hadHostBits: parsedA.hadHostBits,
    networkAddress: formatIpv4(startA),
    broadcastAddress: formatIpv4(endA),
    prefix: parsedA.prefix,
    totalAddresses: Math.pow(2, 32 - parsedA.prefix),
  };

  const summaryB: NormalizedCidrSummary = {
    rawInput: parsedB.rawInput,
    normalizedCidr: parsedB.normalizedCidr,
    hadHostBits: parsedB.hadHostBits,
    networkAddress: formatIpv4(startB),
    broadcastAddress: formatIpv4(endB),
    prefix: parsedB.prefix,
    totalAddresses: Math.pow(2, 32 - parsedB.prefix),
  };

  let relation: CidrRelation;
  let overlapCidr: string | null = null;
  let overlapStartIp: string | null = null;
  let overlapEndIp: string | null = null;
  let overlapAddressCount = 0;

  if (startA === startB && parsedA.prefix === parsedB.prefix) {
    relation = 'identical';
    overlapCidr = parsedA.normalizedCidr;
    overlapStartIp = formatIpv4(startA);
    overlapEndIp = formatIpv4(endA);
    overlapAddressCount = summaryA.totalAddresses;
  } else if (startA <= startB && endA >= endB) {
    relation = 'a_contains_b';
    overlapCidr = parsedB.normalizedCidr;
    overlapStartIp = formatIpv4(startB);
    overlapEndIp = formatIpv4(endB);
    overlapAddressCount = summaryB.totalAddresses;
  } else if (startB <= startA && endB >= endA) {
    relation = 'b_contains_a';
    overlapCidr = parsedA.normalizedCidr;
    overlapStartIp = formatIpv4(startA);
    overlapEndIp = formatIpv4(endA);
    overlapAddressCount = summaryA.totalAddresses;
  } else {
    relation = 'disjoint';
  }

  return {
    ok: true,
    relation,
    overlaps: relation !== 'disjoint',
    overlapCidr,
    overlapStartIp,
    overlapEndIp,
    overlapAddressCount,
    networkA: summaryA,
    networkB: summaryB,
  };
}
