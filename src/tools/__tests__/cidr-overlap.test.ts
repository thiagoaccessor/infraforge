import { describe, expect, it } from 'vitest';
import { checkCidrOverlap } from '../cidr-overlap';

describe('CIDR Overlap Checker', () => {
  it('detects normalized equality even when host bits differ', () => {
    const res = checkCidrOverlap('192.168.1.44/24', '192.168.1.9/24');
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.relation).toBe('identical');
    expect(res.overlaps).toBe(true);
    expect(res.overlapCidr).toBe('192.168.1.0/24');
  });

  it('detects when network A contains network B', () => {
    const res = checkCidrOverlap('10.10.0.0/16', '10.10.24.0/22');
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.relation).toBe('a_contains_b');
    expect(res.overlaps).toBe(true);
    expect(res.overlapCidr).toBe('10.10.24.0/22');
  });

  it('detects when network B contains network A', () => {
    const res = checkCidrOverlap('172.16.4.130/25', '172.16.0.0/16');
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.relation).toBe('b_contains_a');
    expect(res.overlaps).toBe(true);
    expect(res.overlapCidr).toBe('172.16.4.128/25');
  });

  it('detects disjoint CIDR ranges', () => {
    const res = checkCidrOverlap('10.0.0.0/16', '10.1.0.0/16');
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.relation).toBe('disjoint');
    expect(res.overlaps).toBe(false);
    expect(res.overlapCidr).toBeNull();
  });

  it('reports validation errors with failing target', () => {
    expect(checkCidrOverlap('invalid', '10.0.0.0/24')).toEqual({
      ok: false,
      target: 'a',
      errorCode: 'format',
    });
    expect(checkCidrOverlap('10.0.0.0/24', '10.0.0.0/99')).toEqual({
      ok: false,
      target: 'b',
      errorCode: 'prefix',
    });
  });
});
