import { describe, expect, it } from 'vitest';
import { decodeBase64Utf8, encodeBase64Utf8 } from '../base64';
import { checkCidrOverlap } from '../cidr-overlap';
import { analyzeCronExpression } from '../cron';
import { calculateIpv4Subnet } from '../ipv4-subnet';

/** Literal acceptance examples from docs/SPEC.md. */
describe('SPEC.md acceptance examples', () => {
  it('NET-01: 192.168.1.10/24 → network .0, broadcast .255, 254 hosts', () => {
    const res = calculateIpv4Subnet('192.168.1.10/24');
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.networkAddress).toBe('192.168.1.0');
    expect(res.broadcastAddress).toBe('192.168.1.255');
    expect(res.usableHosts).toBe(254);
  });

  it('NET-01: /0 computes 4294967296 addresses without overflow', () => {
    const res = calculateIpv4Subnet('10.1.2.3/0');
    expect(res.ok && res.totalAddresses).toBe(4294967296);
  });

  it('NET-01: rejects octets > 255 and invalid prefixes', () => {
    expect(calculateIpv4Subnet('10.0.0.256/24')).toEqual({ ok: false, errorCode: 'ip' });
    expect(calculateIpv4Subnet('10.0.0.0/3a')).toEqual({ ok: false, errorCode: 'prefix' });
    expect(calculateIpv4Subnet('10.0.0.0/')).toEqual({ ok: false, errorCode: 'prefix' });
  });

  it('NET-02: 10.0.0.0/16 vs 10.0.1.0/24 → contained', () => {
    const res = checkCidrOverlap('10.0.0.0/16', '10.0.1.0/24');
    expect(res.ok && res.relation).toBe('a_contains_b');
  });

  it('NET-02: 10.0.0.0/24 vs 10.0.1.0/24 → disjoint', () => {
    const res = checkCidrOverlap('10.0.0.0/24', '10.0.1.0/24');
    expect(res.ok && res.relation).toBe('disjoint');
  });

  it("ENC-01: 'Olá' → T2zDoQ== and back", () => {
    const enc = encodeBase64Utf8('Olá');
    expect(enc.ok && enc.output).toBe('T2zDoQ==');
    const dec = decodeBase64Utf8('T2zDoQ==');
    expect(dec.ok && dec.output).toBe('Olá');
  });

  it('AUT-01: 0 9 * * 1-5 → weekdays at 09:00 UTC', () => {
    // 2026-12-04 is a Friday
    const res = analyzeCronExpression('0 9 * * 1-5', new Date('2026-12-04T10:00:00Z'), 5);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.nextExecutions.map((e) => e.isoUtc)).toEqual([
      '2026-12-07T09:00:00.000Z',
      '2026-12-08T09:00:00.000Z',
      '2026-12-09T09:00:00.000Z',
      '2026-12-10T09:00:00.000Z',
      '2026-12-11T09:00:00.000Z',
    ]);
    expect(res.description.en).toContain('09:00 UTC');
    expect(res.description.en).toContain('Monday');
    expect(res.description.en).toContain('Friday');
    expect(res.domDowOrSemantics).toBe(false);
  });
});
