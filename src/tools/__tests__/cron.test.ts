import { describe, expect, it } from 'vitest';
import { analyzeCronExpression } from '../cron';

describe('Cron Generator (Unix 5-field UTC)', () => {
  it('computes next 5 executions in UTC deterministically', () => {
    const ref = new Date('2026-01-15T10:07:30.000Z');
    const res = analyzeCronExpression('*/15 * * * *', ref, 5);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.nextExecutions.map((r) => r.isoUtc)).toEqual([
      '2026-01-15T10:15:00.000Z',
      '2026-01-15T10:30:00.000Z',
      '2026-01-15T10:45:00.000Z',
      '2026-01-15T11:00:00.000Z',
      '2026-01-15T11:15:00.000Z',
    ]);
    expect(res.description.en).toContain('Every 15 minutes');
    expect(res.description['pt-BR']).toContain('A cada 15 minutos');
  });

  it('supports named months, named weekdays, and 7 mapped to Sunday', () => {
    const ref = new Date('2026-01-01T00:00:00.000Z');
    const res = analyzeCronExpression('0 12 * JAN 7', ref, 2);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    // January 2026 Sundays: Jan 4 and Jan 11
    expect(res.nextExecutions.map((r) => r.isoUtc)).toEqual([
      '2026-01-04T12:00:00.000Z',
      '2026-01-11T12:00:00.000Z',
    ]);
  });

  it('applies standard Vixie OR semantics when both DOM and DOW are restricted', () => {
    const ref = new Date('2026-03-01T00:00:00.000Z');
    // 15th of month OR Monday (2026-03-02 is Monday, 2026-03-09 is Monday, 2026-03-15 is Sunday)
    const res = analyzeCronExpression('0 0 15 * MON', ref, 3);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.domDowOrSemantics).toBe(true);
    expect(res.nextExecutions.map((r) => r.isoUtc)).toEqual([
      '2026-03-02T00:00:00.000Z',
      '2026-03-09T00:00:00.000Z',
      '2026-03-15T00:00:00.000Z',
    ]);
  });

  it('rejects invalid field counts, out-of-bounds values, and unreachable calendar dates', () => {
    expect(analyzeCronExpression('')).toEqual({ ok: false, errorCode: 'empty' });
    expect(analyzeCronExpression('* * * *')).toEqual({
      ok: false,
      errorCode: 'field_count',
      detail: '4',
    });
    expect(analyzeCronExpression('60 * * * *').ok).toBe(false);
    expect(analyzeCronExpression('0 24 * * *').ok).toBe(false);
    expect(analyzeCronExpression('0 0 30 2 *')).toEqual({
      ok: false,
      errorCode: 'unreachable_schedule',
    });
  });
});

describe('Cron — cronie (Vixie) compatibility', () => {
  it('treats a */n day-of-month field as a star field (AND with day-of-week)', () => {
    // cronie: '*'-prefixed DOM sets DOM_STAR, so DOM and DOW must BOTH match.
    const res = analyzeCronExpression('0 0 */2 * MON', new Date('2026-03-01T00:00:00Z'), 3);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.domDowOrSemantics).toBe(false);
    // Every result must be a Monday that is also an odd day of the month (1, 3, 5, ...).
    for (const e of res.nextExecutions) {
      const d = new Date(e.isoUtc);
      expect(d.getUTCDay()).toBe(1);
      expect(d.getUTCDate() % 2).toBe(1);
    }
    expect(res.description.en).toContain('Monday');
  });

  it('rejects a step after a single number, zero steps and reversed ranges', () => {
    expect(analyzeCronExpression('5/15 * * * *').ok).toBe(false);
    expect(analyzeCronExpression('*/0 * * * *').ok).toBe(false);
    expect(analyzeCronExpression('0 0 * * FRI-MON').ok).toBe(false);
    expect(analyzeCronExpression('0-59/15 * * * *').ok).toBe(true);
  });

  it('accepts range steps, names and Sunday as 0 or 7', () => {
    const res = analyzeCronExpression('0 8-18/2 * * MON-FRI', new Date('2026-01-05T07:00:00Z'), 2);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.nextExecutions.map((e) => e.isoUtc)).toEqual([
      '2026-01-05T08:00:00.000Z',
      '2026-01-05T10:00:00.000Z',
    ]);
    const sun0 = analyzeCronExpression('0 0 * * 0', new Date('2026-01-01T00:00:00Z'), 1);
    const sun7 = analyzeCronExpression('0 0 * * 7', new Date('2026-01-01T00:00:00Z'), 1);
    expect(sun0.ok && sun7.ok && sun0.nextExecutions[0].isoUtc === sun7.nextExecutions[0].isoUtc).toBe(true);
  });

  it('finds Feb 29 in the next leap year and rejects impossible dates', () => {
    const res = analyzeCronExpression('0 0 29 2 *', new Date('2026-03-01T00:00:00Z'), 1);
    expect(res.ok && res.nextExecutions[0].isoUtc).toBe('2028-02-29T00:00:00.000Z');
    expect(analyzeCronExpression('0 0 31 4,6,9,11 *')).toEqual({ ok: false, errorCode: 'unreachable_schedule' });
    expect(analyzeCronExpression('* * * * * *')).toEqual({ ok: false, errorCode: 'field_count', detail: '6' });
  });
});
