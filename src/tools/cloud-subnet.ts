import {
  formatIpv4,
  parseCidr,
  prefixToMask,
  type Ipv4ParseErrorCode,
} from './ipv4-subnet';

export type CloudProviderId = 'aws' | 'azure' | 'gcp' | 'oci';

export type ReservedRoleKey =
  | 'network'
  | 'vpc_router'
  | 'default_gateway'
  | 'aws_dns'
  | 'aws_future'
  | 'azure_dns_1'
  | 'azure_dns_2'
  | 'gcp_future'
  | 'broadcast';

export interface ReservedIpEntry {
  offsetLabel: string;
  ip: string;
  role: ReservedRoleKey;
}

export interface CloudProviderSpec {
  id: CloudProviderId;
  minPrefix: number;
  maxPrefix: number;
  reservedCount: number;
  firstUsableOffset: number;
  lastUsableSubtract: number;
}

/**
 * Provider rules for IPv4 subnets (primary ranges), validated against the official
 * documentation listed in CLOUD_RULE_SOURCES on CLOUD_RULES_REVIEWED_AT.
 * See docs/CLOUD-RULES.md for quotations and known exceptions.
 */
export const CLOUD_RULES_REVIEWED_AT = '2026-12-07';

export const CLOUD_RULE_SOURCES: Record<CloudProviderId, string[]> = {
  aws: ['https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html'],
  azure: [
    'https://learn.microsoft.com/azure/virtual-network/virtual-networks-faq',
    'https://learn.microsoft.com/azure/vpn-gateway/vpn-gateway-about-vpn-gateway-settings',
    'https://learn.microsoft.com/azure/firewall/firewall-faq',
    'https://learn.microsoft.com/azure/bastion/configuration-settings',
  ],
  gcp: ['https://cloud.google.com/vpc/docs/subnets'],
  oci: [
    'https://docs.oracle.com/en-us/iaas/Content/Network/Concepts/overview.htm',
    'https://docs.oracle.com/en-us/iaas/Content/Network/Tasks/Overview_of_VCNs_and_Subnets.htm',
  ],
};

// Google Cloud: ranges that cannot be used for subnet primary ranges.
const GCP_PROHIBITED_RANGES: { network: number; prefix: number; label: string }[] = [
  { network: 0x00000000, prefix: 8, label: '0.0.0.0/8' },
  { network: 0x7f000000, prefix: 8, label: '127.0.0.0/8' },
  { network: 0xa9fe0000, prefix: 16, label: '169.254.0.0/16' },
  { network: 0xe0000000, prefix: 4, label: '224.0.0.0/4' },
  { network: 0xffffffff, prefix: 32, label: '255.255.255.255/32' },
];

/** GCP recommends limiting subnets to /8; most /4–/7 ranges fail extra validation. */
export const GCP_RECOMMENDED_MIN_PREFIX = 8;

export type CloudSubnetWarning = 'gcp_wide_range';

export const CLOUD_PROVIDER_SPECS: Record<CloudProviderId, CloudProviderSpec> = {
  aws: {
    id: 'aws',
    minPrefix: 16,
    maxPrefix: 28,
    reservedCount: 5,
    firstUsableOffset: 4,
    lastUsableSubtract: 1,
  },
  azure: {
    id: 'azure',
    // "The smallest supported IPv4 subnet is /29, and the largest is /2"
    minPrefix: 2,
    maxPrefix: 29,
    reservedCount: 5,
    firstUsableOffset: 4,
    lastUsableSubtract: 1,
  },
  gcp: {
    id: 'gcp',
    // "the longest subnet mask that you can use is /29" / "The shortest subnet mask ... is /4"
    minPrefix: 4,
    maxPrefix: 29,
    reservedCount: 4,
    firstUsableOffset: 2,
    lastUsableSubtract: 2,
  },
  oci: {
    id: 'oci',
    // Oracle documents the VCN range (/16 to /30) but no separate subnet range; a subnet
    // must fit inside its VCN, so /16–/30 is derived (and /30 is the smallest size that
    // leaves a usable address after the 3 reserved ones).
    minPrefix: 16,
    maxPrefix: 30,
    reservedCount: 3,
    firstUsableOffset: 2,
    lastUsableSubtract: 1,
  },
};

export interface CloudSubnetResult {
  ok: true;
  provider: CloudProviderId;
  input: string;
  normalizedCidr: string;
  hadHostBits: boolean;
  prefix: number;
  minPrefix: number;
  maxPrefix: number;
  subnetMask: string;
  networkAddress: string;
  broadcastAddress: string;
  totalAddresses: number;
  reservedCount: number;
  usableAddresses: number;
  firstUsableIp: string;
  lastUsableIp: string;
  reservedIps: ReservedIpEntry[];
  warnings: CloudSubnetWarning[];
}

export type CloudSubnetOutput =
  | CloudSubnetResult
  | {
      ok: false;
      errorCode: Ipv4ParseErrorCode | 'prefix_out_of_provider_range' | 'provider_prohibited_range';
      prohibitedRange?: string;
      provider: CloudProviderId;
      minPrefix: number;
      maxPrefix: number;
      actualPrefix?: number;
    };

export function calculateCloudSubnet(
  provider: CloudProviderId,
  cidrInput: string
): CloudSubnetOutput {
  const spec = CLOUD_PROVIDER_SPECS[provider];
  const parsed = parseCidr(cidrInput);

  if (!parsed.ok) {
    return {
      ok: false,
      errorCode: parsed.errorCode,
      provider,
      minPrefix: spec.minPrefix,
      maxPrefix: spec.maxPrefix,
    };
  }

  if (parsed.prefix < spec.minPrefix || parsed.prefix > spec.maxPrefix) {
    return {
      ok: false,
      errorCode: 'prefix_out_of_provider_range',
      provider,
      minPrefix: spec.minPrefix,
      maxPrefix: spec.maxPrefix,
      actualPrefix: parsed.prefix,
    };
  }

  const { network, broadcast, mask, prefix, normalizedCidr, hadHostBits } = parsed;

  if (provider === 'gcp') {
    for (const range of GCP_PROHIBITED_RANGES) {
      const rangeEnd = (range.network | (~prefixToMask(range.prefix) >>> 0)) >>> 0;
      if (network <= rangeEnd && broadcast >= range.network) {
        return {
          ok: false,
          errorCode: 'provider_prohibited_range',
          provider,
          minPrefix: spec.minPrefix,
          maxPrefix: spec.maxPrefix,
          actualPrefix: prefix,
          prohibitedRange: range.label,
        };
      }
    }
  }

  const warnings: CloudSubnetWarning[] = [];
  if (provider === 'gcp' && prefix < GCP_RECOMMENDED_MIN_PREFIX) {
    warnings.push('gcp_wide_range');
  }
  const totalAddresses = Math.pow(2, 32 - prefix);
  const usableAddresses = totalAddresses - spec.reservedCount;
  const firstUsableIp = formatIpv4((network + spec.firstUsableOffset) >>> 0);
  const lastUsableIp = formatIpv4((broadcast - spec.lastUsableSubtract) >>> 0);

  const reservedIps: ReservedIpEntry[] = [];

  if (provider === 'aws') {
    reservedIps.push(
      { offsetLabel: '+0', ip: formatIpv4(network), role: 'network' },
      { offsetLabel: '+1', ip: formatIpv4((network + 1) >>> 0), role: 'vpc_router' },
      { offsetLabel: '+2', ip: formatIpv4((network + 2) >>> 0), role: 'aws_dns' },
      { offsetLabel: '+3', ip: formatIpv4((network + 3) >>> 0), role: 'aws_future' },
      { offsetLabel: 'last', ip: formatIpv4(broadcast), role: 'broadcast' }
    );
  } else if (provider === 'azure') {
    reservedIps.push(
      { offsetLabel: '+0', ip: formatIpv4(network), role: 'network' },
      { offsetLabel: '+1', ip: formatIpv4((network + 1) >>> 0), role: 'default_gateway' },
      { offsetLabel: '+2', ip: formatIpv4((network + 2) >>> 0), role: 'azure_dns_1' },
      { offsetLabel: '+3', ip: formatIpv4((network + 3) >>> 0), role: 'azure_dns_2' },
      { offsetLabel: 'last', ip: formatIpv4(broadcast), role: 'broadcast' }
    );
  } else if (provider === 'gcp') {
    reservedIps.push(
      { offsetLabel: '+0', ip: formatIpv4(network), role: 'network' },
      { offsetLabel: '+1', ip: formatIpv4((network + 1) >>> 0), role: 'default_gateway' },
      { offsetLabel: 'last-1', ip: formatIpv4((broadcast - 1) >>> 0), role: 'gcp_future' },
      { offsetLabel: 'last', ip: formatIpv4(broadcast), role: 'broadcast' }
    );
  } else {
    reservedIps.push(
      { offsetLabel: '+0', ip: formatIpv4(network), role: 'network' },
      { offsetLabel: '+1', ip: formatIpv4((network + 1) >>> 0), role: 'default_gateway' },
      { offsetLabel: 'last', ip: formatIpv4(broadcast), role: 'broadcast' }
    );
  }

  return {
    ok: true,
    provider,
    input: parsed.rawInput,
    normalizedCidr,
    hadHostBits,
    prefix,
    minPrefix: spec.minPrefix,
    maxPrefix: spec.maxPrefix,
    subnetMask: formatIpv4(mask),
    networkAddress: formatIpv4(network),
    broadcastAddress: formatIpv4(broadcast),
    totalAddresses,
    reservedCount: spec.reservedCount,
    usableAddresses,
    firstUsableIp,
    lastUsableIp,
    reservedIps,
    warnings,
  };
}
