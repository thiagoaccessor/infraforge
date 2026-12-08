export type CronErrorCode =
  | 'empty'
  | 'field_count'
  | 'invalid_minute'
  | 'invalid_hour'
  | 'invalid_dom'
  | 'invalid_month'
  | 'invalid_dow'
  | 'unreachable_schedule';

export interface ParsedCronFields {
  raw: string;
  minuteExpr: string;
  hourExpr: string;
  domExpr: string;
  monthExpr: string;
  dowExpr: string;
  minutes: number[];
  hours: number[];
  doms: number[];
  months: number[];
  dows: number[];
  domWildcard: boolean;
  dowWildcard: boolean;
}

export interface CronExecution {
  isoUtc: string;
  formattedUtc: string;
  timestampMs: number;
}

export interface CronAnalysisResult {
  ok: true;
  fields: ParsedCronFields;
  description: {
    en: string;
    'pt-BR': string;
  };
  domDowOrSemantics: boolean;
  nextExecutions: CronExecution[];
}

export type CronAnalysisOutput =
  | CronAnalysisResult
  | {
      ok: false;
      errorCode: CronErrorCode;
      detail?: string;
    };

const MONTH_NAMES: Record<string, number> = {
  JAN: 1,
  FEB: 2,
  MAR: 3,
  APR: 4,
  MAY: 5,
  JUN: 6,
  JUL: 7,
  AUG: 8,
  SEP: 9,
  OCT: 10,
  NOV: 11,
  DEC: 12,
};

const DOW_NAMES: Record<string, number> = {
  SUN: 0,
  MON: 1,
  TUE: 2,
  WED: 3,
  THU: 4,
  FRI: 5,
  SAT: 6,
};

const DOW_LABELS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DOW_LABELS_PT = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

const MONTH_LABELS_EN = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_LABELS_PT = ['', 'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

function parseAtom(
  raw: string,
  min: number,
  max: number,
  names?: Record<string, number>,
  mapSevenToZero = false
): number | null {
  const upper = raw.trim().toUpperCase();
  if (!upper) return null;

  let val: number;
  if (names && upper in names) {
    val = names[upper];
  } else if (/^\d+$/.test(upper)) {
    val = Number(upper);
  } else {
    return null;
  }

  if (val < min || val > max) return null;
  if (mapSevenToZero && val === 7) return 0;
  return val;
}

function parseCronField(
  expr: string,
  min: number,
  max: number,
  names?: Record<string, number>,
  mapSevenToZero = false
): { ok: true; values: number[]; isWildcard: boolean } | { ok: false } {
  const trimmed = expr.trim();
  if (!trimmed) return { ok: false };

  // cronie/Vixie semantics (src/entry.c): a field whose first character is '*'
  // (e.g. '*' or '*/2') is a "star" field for the DOM/DOW combination rule.
  const isWildcard = trimmed.startsWith('*');
  const resultSet = new Set<number>();
  const segments = trimmed.split(',');

  for (const seg of segments) {
    if (!seg) return { ok: false };

    const slashParts = seg.split('/');
    if (slashParts.length > 2) return { ok: false };

    const [rangePart, stepPart] = slashParts;
    let step = 1;
    if (stepPart !== undefined) {
      if (!/^\d+$/.test(stepPart)) return { ok: false };
      step = Number(stepPart);
      if (step <= 0 || step > max + 1) return { ok: false };
    }

    if (rangePart === '*') {
      for (let v = min; v <= max; v += step) {
        resultSet.add(mapSevenToZero && v === 7 ? 0 : v);
      }
      continue;
    }

    const dashParts = rangePart.split('-');
    if (dashParts.length === 1) {
      const start = parseAtom(dashParts[0], min, max, names, false);
      if (start === null) return { ok: false };
      // cronie rejects a step after a single number (e.g. '5/15').
      if (stepPart !== undefined) return { ok: false };
      resultSet.add(mapSevenToZero && start === 7 ? 0 : start);
    } else if (dashParts.length === 2) {
      const start = parseAtom(dashParts[0], min, max, names, false);
      const end = parseAtom(dashParts[1], min, max, names, false);
      if (start === null || end === null || start > end) return { ok: false };
      for (let v = start; v <= end; v += step) {
        resultSet.add(mapSevenToZero && v === 7 ? 0 : v);
      }
    } else {
      return { ok: false };
    }
  }

  const values = Array.from(resultSet).sort((a, b) => a - b);
  if (values.length === 0) return { ok: false };
  return { ok: true, values, isWildcard };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatUtcDisplay(date: Date): string {
  const y = date.getUTCFullYear();
  const m = pad2(date.getUTCMonth() + 1);
  const d = pad2(date.getUTCDate());
  const hh = pad2(date.getUTCHours());
  const mm = pad2(date.getUTCMinutes());
  return `${y}-${m}-${d} ${hh}:${mm}:00 UTC`;
}

function describeCron(fields: ParsedCronFields): { en: string; 'pt-BR': string } {
  const {
    minuteExpr,
    hourExpr,
    monthExpr,
    domExpr,
    dowExpr,
    minutes,
    hours,
    doms,
    months,
    dows,
    domWildcard,
    dowWildcard,
  } = fields;

  const isEveryMinute =
    minuteExpr === '*' &&
    hourExpr === '*' &&
    domExpr === '*' &&
    monthExpr === '*' &&
    dowExpr === '*';
  if (isEveryMinute) {
    return {
      en: 'Every minute (UTC)',
      'pt-BR': 'A cada minuto (UTC)',
    };
  }

  const partsEn: string[] = [];
  const partsPt: string[] = [];

  if (minuteExpr.startsWith('*/') && hourExpr === '*') {
    const step = minuteExpr.slice(2);
    partsEn.push(`Every ${step} minutes`);
    partsPt.push(`A cada ${step} minutos`);
  } else if (minuteExpr === '*' && hourExpr === '*') {
    partsEn.push('Every minute');
    partsPt.push('A cada minuto');
  } else if (minutes.length === 1 && hours.length === 1) {
    const hh = pad2(hours[0]);
    const mm = pad2(minutes[0]);
    partsEn.push(`At ${hh}:${mm} UTC`);
    partsPt.push(`Às ${hh}:${mm} UTC`);
  } else if (minutes.length === 1 && hourExpr === '*') {
    partsEn.push(`At minute ${pad2(minutes[0])} of every hour`);
    partsPt.push(`No minuto ${pad2(minutes[0])} de cada hora`);
  } else if (minutes.length === 1 && hourExpr.startsWith('*/')) {
    const step = hourExpr.slice(2);
    partsEn.push(`At minute ${pad2(minutes[0])} every ${step} hours`);
    partsPt.push(`No minuto ${pad2(minutes[0])} a cada ${step} horas`);
  } else {
    const minStr = minuteExpr === '*' ? 'every minute' : `minute(s) ${minuteExpr}`;
    const hrStr = hourExpr === '*' ? 'every hour' : `hour(s) ${hourExpr}`;
    partsEn.push(`At ${minStr} past ${hrStr} UTC`);
    const minStrPt = minuteExpr === '*' ? 'todo minuto' : `minuto(s) ${minuteExpr}`;
    const hrStrPt = hourExpr === '*' ? 'toda hora' : `hora(s) ${hourExpr}`;
    partsPt.push(`No(s) ${minStrPt}, ${hrStrPt} UTC`);
  }

  if (!domWildcard && !dowWildcard) {
    const domStr = doms.join(', ');
    const dowEn = dows.map((d) => DOW_LABELS_EN[d]).join(', ');
    const dowPt = dows.map((d) => DOW_LABELS_PT[d]).join(', ');
    partsEn.push(`on day ${domStr} of the month OR on ${dowEn}`);
    partsPt.push(`no(s) dia(s) ${domStr} do mês OU em ${dowPt}`);
  } else if (domExpr !== '*') {
    partsEn.push(`on day ${doms.join(', ')} of the month`);
    partsPt.push(`no(s) dia(s) ${doms.join(', ')} do mês`);
  }
  if ((domWildcard || dowWildcard) && dowExpr !== '*') {
    partsEn.push(`on ${dows.map((d) => DOW_LABELS_EN[d]).join(', ')}`);
    partsPt.push(`em ${dows.map((d) => DOW_LABELS_PT[d]).join(', ')}`);
  }

  if (monthExpr !== '*') {
    partsEn.push(`in ${months.map((m) => MONTH_LABELS_EN[m]).join(', ')}`);
    partsPt.push(`em ${months.map((m) => MONTH_LABELS_PT[m]).join(', ')}`);
  }

  if (!partsEn.some((p) => p.includes('UTC'))) {
    partsEn.push('(UTC)');
    partsPt.push('(UTC)');
  }

  return {
    en: partsEn.join(', ').replace(', (UTC)', ' (UTC)'),
    'pt-BR': partsPt.join(', ').replace(', (UTC)', ' (UTC)'),
  };
}

function daysInUtcMonth(year: number, month1Based: number): number {
  return new Date(Date.UTC(year, month1Based, 0)).getUTCDate();
}

function hasAnyValidCalendarDay(fields: ParsedCronFields): boolean {
  const { doms, months, dows, domWildcard, dowWildcard } = fields;

  // Both fields restricted => OR semantics: the weekday side is always reachable.
  if (!domWildcard && !dowWildcard) {
    return dows.length > 0 && months.length > 0;
  }
  // AND semantics: at least one listed day-of-month must exist in a listed month.
  // (Weekday alignment is then resolved by the bounded search below.)
  {
    for (const m of months) {
      const maxDays = m === 2 ? 29 : daysInUtcMonth(2024, m);
      if (doms.some((d) => d <= maxDays)) {
        return true;
      }
    }
    return false;
  }
}

export function analyzeCronExpression(
  expression: string,
  fromDate: Date = new Date(),
  count = 5
): CronAnalysisOutput {
  const trimmed = expression.trim();
  if (!trimmed) {
    return { ok: false, errorCode: 'empty' };
  }

  const tokens = trimmed.split(/\s+/);
  if (tokens.length !== 5) {
    return { ok: false, errorCode: 'field_count', detail: `${tokens.length}` };
  }

  const [minuteExpr, hourExpr, domExpr, monthExpr, dowExpr] = tokens;

  const minRes = parseCronField(minuteExpr, 0, 59);
  if (!minRes.ok) return { ok: false, errorCode: 'invalid_minute', detail: minuteExpr };

  const hourRes = parseCronField(hourExpr, 0, 23);
  if (!hourRes.ok) return { ok: false, errorCode: 'invalid_hour', detail: hourExpr };

  const domRes = parseCronField(domExpr, 1, 31);
  if (!domRes.ok) return { ok: false, errorCode: 'invalid_dom', detail: domExpr };

  const monthRes = parseCronField(monthExpr, 1, 12, MONTH_NAMES);
  if (!monthRes.ok) return { ok: false, errorCode: 'invalid_month', detail: monthExpr };

  const dowRes = parseCronField(dowExpr, 0, 7, DOW_NAMES, true);
  if (!dowRes.ok) return { ok: false, errorCode: 'invalid_dow', detail: dowExpr };

  const fields: ParsedCronFields = {
    raw: tokens.join(' '),
    minuteExpr,
    hourExpr,
    domExpr,
    monthExpr,
    dowExpr,
    minutes: minRes.values,
    hours: hourRes.values,
    doms: domRes.values,
    months: monthRes.values,
    dows: dowRes.values,
    domWildcard: domRes.isWildcard,
    dowWildcard: dowRes.isWildcard,
  };

  if (!hasAnyValidCalendarDay(fields)) {
    return { ok: false, errorCode: 'unreachable_schedule' };
  }

  const minuteSet = new Set(fields.minutes);
  const hourSet = new Set(fields.hours);
  const domSet = new Set(fields.doms);
  const monthSet = new Set(fields.months);
  const dowSet = new Set(fields.dows);

  // Start strictly at the next UTC minute boundary
  const startMs = Math.floor(fromDate.getTime() / 60000) * 60000 + 60000;
  const cursor = new Date(startMs);
  const maxYear = cursor.getUTCFullYear() + 8;

  const nextExecutions: CronExecution[] = [];

  while (nextExecutions.length < count && cursor.getUTCFullYear() <= maxYear) {
    const month = cursor.getUTCMonth() + 1;

    if (!monthSet.has(month)) {
      cursor.setUTCMonth(cursor.getUTCMonth() + 1, 1);
      cursor.setUTCHours(0, 0, 0, 0);
      continue;
    }

    const dom = cursor.getUTCDate();
    const dow = cursor.getUTCDay();

    let dayMatches: boolean;
    if (!fields.domWildcard && !fields.dowWildcard) {
      dayMatches = domSet.has(dom) || dowSet.has(dow);
    } else {
      // At least one field is a star field: both sets must match (cronie AND rule).
      dayMatches = domSet.has(dom) && dowSet.has(dow);
    }

    if (!dayMatches) {
      cursor.setUTCDate(dom + 1);
      cursor.setUTCHours(0, 0, 0, 0);
      continue;
    }

    const hour = cursor.getUTCHours();
    if (!hourSet.has(hour)) {
      cursor.setUTCHours(hour + 1, 0, 0, 0);
      continue;
    }

    const minute = cursor.getUTCMinutes();
    if (!minuteSet.has(minute)) {
      cursor.setUTCMinutes(minute + 1, 0, 0);
      continue;
    }

    nextExecutions.push({
      isoUtc: cursor.toISOString(),
      formattedUtc: formatUtcDisplay(cursor),
      timestampMs: cursor.getTime(),
    });

    cursor.setUTCMinutes(minute + 1, 0, 0);
  }

  if (nextExecutions.length === 0) {
    return { ok: false, errorCode: 'unreachable_schedule' };
  }

  return {
    ok: true,
    fields,
    description: describeCron(fields),
    domDowOrSemantics: !fields.domWildcard && !fields.dowWildcard,
    nextExecutions,
  };
}
