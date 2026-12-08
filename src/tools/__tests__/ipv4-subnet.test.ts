import { describe, expect, it } from 'vitest';
import { calculateIpv4Subnet } from '../ipv4-subnet';

describe('IPv4 Subnet Calculator', () => {
  it('calculates standard /24 subnet and normalizes host bits', () => {
    const res = calculateIpv4Subnet('192.168.10.42/24');
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.hadHostBits).toBe(true);
    expect(res.normalizedCidr).toBe('192.168.10.0/24');
    expect(res.subnetMask).toBe('255.255.255.0');
    expect(res.wildcardMask).toBe('0.0.0.255');
    expect(res.networkAddress).toBe('192.168.10.0');
    expect(res.broadcastAddress).toBe('192.168.10.255');
    expect(res.firstUsableIp).toBe('192.168.10.1');
    expect(res.lastUsableIp).toBe('192.168.10.254');
    expect(res.totalAddresses).toBe(256);
    expect(res.usableHosts).toBe(254);
    expect(res.hostMode).toBe('standard');
    expect(res.scope).toBe('rfc1918');
  });

  it('handles /31 RFC 3021 point-to-point correctly', () => {
    const res = calculateIpv4Subnet('10.0.0.0/31');
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.hostMode).toBe('rfc3021_p2p');
    expect(res.broadcastAddress).toBeNull();
    expect(res.firstUsableIp).toBe('10.0.0.0');
    expect(res.lastUsableIp).toBe('10.0.0.1');
    expect(res.totalAddresses).toBe(2);
    expect(res.usableHosts).toBe(2);
    expect(res.subnetMask).toBe('255.255.255.254');
    expect(res.wildcardMask).toBe('0.0.0.1');
  });

  it('handles /32 single host route correctly', () => {
    const res = calculateIpv4Subnet('203.0.113.5/32');
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.hostMode).toBe('rfc_host_32');
    expect(res.broadcastAddress).toBeNull();
    expect(res.firstUsableIp).toBe('203.0.113.5');
    expect(res.lastUsableIp).toBe('203.0.113.5');
    expect(res.totalAddresses).toBe(1);
    expect(res.usableHosts).toBe(1);
    expect(res.scope).toBe('documentation');
  });

  it('handles /0 default route using unsigned 32-bit math', () => {
    const res = calculateIpv4Subnet('0.0.0.0/0');
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.subnetMask).toBe('0.0.0.0');
    expect(res.wildcardMask).toBe('255.255.255.255');
    expect(res.networkAddress).toBe('0.0.0.0');
    expect(res.broadcastAddress).toBe('255.255.255.255');
    expect(res.firstUsableIp).toBe('0.0.0.1');
    expect(res.lastUsableIp).toBe('255.255.255.254');
    expect(res.totalAddresses).toBe(4294967296);
    expect(res.usableHosts).toBe(4294967294);
    expect(res.scope).toBe('default_route');
  });

  it('rejects malformed CIDRs, leading zeros, and out-of-range prefixes', () => {
    expect(calculateIpv4Subnet('')).toEqual({ ok: false, errorCode: 'empty' });
    expect(calculateIpv4Subnet('192.168.1.1')).toEqual({ ok: false, errorCode: 'format' });
    expect(calculateIpv4Subnet('192.168.01.1/24')).toEqual({ ok: false, errorCode: 'ip' });
    expect(calculateIpv4Subnet('256.0.0.1/24')).toEqual({ ok: false, errorCode: 'ip' });
    expect(calculateIpv4Subnet('10.0.0.0/33')).toEqual({ ok: false, errorCode: 'prefix' });
    expect(calculateIpv4Subnet('10.0.0.0/-1')).toEqual({ ok: false, errorCode: 'prefix' });
  });
});

describe('IPv4 range classification (IANA special-purpose registry)', () => {
  const scopeOf = (cidr: string) => {
    const res = calculateIpv4Subnet(cidr);
    return res.ok ? res.scope : null;
  };

  it('classifies ranges fully inside special-purpose blocks', () => {
    expect(scopeOf('10.20.0.0/16')).toBe('rfc1918');
    expect(scopeOf('172.31.255.0/24')).toBe('rfc1918');
    expect(scopeOf('100.64.0.0/10')).toBe('cgnat');
    expect(scopeOf('0.1.2.3/32')).toBe('this_network');
    expect(scopeOf('198.19.0.0/16')).toBe('benchmarking');
    expect(scopeOf('240.0.0.1/32')).toBe('reserved');
    expect(scopeOf('255.255.255.255/32')).toBe('limited_broadcast');
    expect(scopeOf('239.1.1.1/32')).toBe('multicast');
  });

  it('marks supernets that only partially cover special blocks as mixed', () => {
    expect(scopeOf('10.0.0.0/7')).toBe('mixed');
    expect(scopeOf('224.0.0.0/3')).toBe('mixed');
    expect(scopeOf('172.0.0.0/8')).toBe('mixed');
  });

  it('classifies ordinary public space as public', () => {
    expect(scopeOf('8.8.8.0/24')).toBe('public');
    expect(scopeOf('172.32.0.0/16')).toBe('public');
  });

  it('handles /30 boundaries and whitespace', () => {
    const res = calculateIpv4Subnet('  10.0.0.5/30  ');
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.networkAddress).toBe('10.0.0.4');
    expect(res.broadcastAddress).toBe('10.0.0.7');
    expect(res.usableHosts).toBe(2);
    expect(calculateIpv4Subnet('10.0.0.0/24/1')).toEqual({ ok: false, errorCode: 'format' });
    expect(calculateIpv4Subnet('1.2.3/24')).toEqual({ ok: false, errorCode: 'ip' });
  });
});
