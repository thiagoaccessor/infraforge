import { describe, expect, it } from 'vitest';
import { calculateCloudSubnet } from '../cloud-subnet';

describe('Cloud Subnet Calculator', () => {
  it('calculates AWS VPC subnet with 5 reserved IPs and /16-/28 limits', () => {
    const res = calculateCloudSubnet('aws', '10.0.1.0/24');
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.totalAddresses).toBe(256);
    expect(res.reservedCount).toBe(5);
    expect(res.usableAddresses).toBe(251);
    expect(res.firstUsableIp).toBe('10.0.1.4');
    expect(res.lastUsableIp).toBe('10.0.1.254');
    expect(res.reservedIps.map((r) => r.ip)).toEqual([
      '10.0.1.0',
      '10.0.1.1',
      '10.0.1.2',
      '10.0.1.3',
      '10.0.1.255',
    ]);

    const tooSmall = calculateCloudSubnet('aws', '10.0.1.0/29');
    expect(tooSmall.ok).toBe(false);
    if (!tooSmall.ok) {
      expect(tooSmall.errorCode).toBe('prefix_out_of_provider_range');
    }
  });

  it('calculates Azure VNet /29 minimum subnet with 5 reserved and 3 usable IPs', () => {
    const res = calculateCloudSubnet('azure', '172.16.1.0/29');
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.totalAddresses).toBe(8);
    expect(res.reservedCount).toBe(5);
    expect(res.usableAddresses).toBe(3);
    expect(res.firstUsableIp).toBe('172.16.1.4');
    expect(res.lastUsableIp).toBe('172.16.1.6');
  });

  it('calculates GCP primary subnet with 4 reserved IPs (+0, +1, last-1, last)', () => {
    const res = calculateCloudSubnet('gcp', '10.128.0.0/24');
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.reservedCount).toBe(4);
    expect(res.usableAddresses).toBe(252);
    expect(res.firstUsableIp).toBe('10.128.0.2');
    expect(res.lastUsableIp).toBe('10.128.0.253');
    expect(res.reservedIps.map((r) => r.ip)).toEqual([
      '10.128.0.0',
      '10.128.0.1',
      '10.128.0.254',
      '10.128.0.255',
    ]);
  });

  it('calculates OCI VCN /30 minimum subnet with 3 reserved and 1 usable IP', () => {
    const res = calculateCloudSubnet('oci', '192.168.10.0/30');
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.reservedCount).toBe(3);
    expect(res.usableAddresses).toBe(1);
    expect(res.firstUsableIp).toBe('192.168.10.2');
    expect(res.lastUsableIp).toBe('192.168.10.2');

    const tooSmall = calculateCloudSubnet('oci', '192.168.10.0/31');
    expect(tooSmall.ok).toBe(false);
  });
});

describe('Cloud Subnet Calculator — documented limits (reviewed 2026-12-07)', () => {
  it('applies each provider prefix range at both boundaries', () => {
    const cases: [Parameters<typeof calculateCloudSubnet>[0], string, boolean][] = [
      ['aws', '10.0.0.0/16', true],
      ['aws', '10.0.0.0/15', false],
      ['aws', '10.0.0.0/28', true],
      ['aws', '10.0.0.0/29', false],
      ['azure', '64.0.0.0/2', true],
      ['azure', '0.0.0.0/1', false],
      ['azure', '10.0.0.0/29', true],
      ['azure', '10.0.0.0/30', false],
      ['gcp', '16.0.0.0/4', true],
      ['gcp', '32.0.0.0/3', false],
      ['gcp', '10.0.0.0/29', true],
      ['gcp', '10.0.0.0/30', false],
      ['oci', '10.0.0.0/16', true],
      ['oci', '10.0.0.0/15', false],
      ['oci', '10.0.0.0/30', true],
      ['oci', '10.0.0.0/31', false],
    ];
    for (const [provider, cidr, ok] of cases) {
      expect(calculateCloudSubnet(provider, cidr).ok, `${provider} ${cidr}`).toBe(ok);
    }
  });

  it('warns for GCP ranges wider than the recommended /8', () => {
    const wide = calculateCloudSubnet('gcp', '16.0.0.0/6');
    expect(wide.ok && wide.warnings).toEqual(['gcp_wide_range']);
    const normal = calculateCloudSubnet('gcp', '10.0.0.0/8');
    expect(normal.ok && normal.warnings).toEqual([]);
  });

  it('rejects GCP prohibited ranges, including partial overlaps', () => {
    for (const cidr of ['127.0.0.0/24', '169.254.10.0/24', '224.0.0.0/24', '0.0.0.0/29', '0.0.0.0/4']) {
      const res = calculateCloudSubnet('gcp', cidr);
      expect(res.ok, cidr).toBe(false);
      if (!res.ok) expect(res.errorCode).toBe('provider_prohibited_range');
    }
    // AWS does not apply the GCP list
    expect(calculateCloudSubnet('aws', '169.254.10.0/24').ok).toBe(true);
  });

  it('computes the documented reserved offsets on an AWS /28', () => {
    const res = calculateCloudSubnet('aws', '10.0.2.0/28');
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.usableAddresses).toBe(11);
    expect(res.firstUsableIp).toBe('10.0.2.4');
    expect(res.lastUsableIp).toBe('10.0.2.14');
  });

  it('normalizes host bits and propagates parse errors', () => {
    const res = calculateCloudSubnet('azure', '10.0.0.77/24');
    expect(res.ok && res.normalizedCidr).toBe('10.0.0.0/24');
    expect(res.ok && res.hadHostBits).toBe(true);
    const bad = calculateCloudSubnet('oci', '10.0.0/24');
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.errorCode).toBe('ip');
  });
});
