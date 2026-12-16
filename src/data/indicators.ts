import { agreementTypes, interactions, total } from './cooperation.ts';

export interface Indicator {
  id: number;
  dimension: number;
  audience: 'public' | 'internal' | 'conditional';
  kind: 'count' | 'percent' | 'growth' | 'money';
  values: Record<number, number>;
}

const approved = (year: number) => interactions.filter(r => r.year === year && r.status === 'approved');
const perYear = (measure: (year: number) => number) => ({
  2024: measure(2024),
  2025: measure(2025),
  2026: measure(2026),
});

/** Invented values, except 14 to 16, which are calculated from the sample records. */
export const indicators: Indicator[] = [
  { id: 1, dimension: 0, audience: 'public', kind: 'count', values: { 2024: 5, 2025: 8, 2026: 12 } },
  { id: 2, dimension: 0, audience: 'public', kind: 'count', values: { 2024: 2, 2025: 4, 2026: 6 } },
  { id: 3, dimension: 0, audience: 'public', kind: 'count', values: { 2024: 9100, 2025: 14200, 2026: 18400 } },
  { id: 4, dimension: 0, audience: 'public', kind: 'count', values: { 2024: 1230, 2025: 1980, 2026: 2760 } },
  { id: 5, dimension: 1, audience: 'conditional', kind: 'count', values: { 2024: 1560, 2025: 2470, 2026: 3120 } },
  { id: 6, dimension: 1, audience: 'public', kind: 'count', values: { 2024: 6, 2025: 9, 2026: 14 } },
  { id: 7, dimension: 1, audience: 'conditional', kind: 'percent', values: { 2024: 76, 2025: 81, 2026: 86 } },
  { id: 8, dimension: 1, audience: 'public', kind: 'count', values: { 2024: 61, 2025: 94, 2026: 128 } },
  { id: 9, dimension: 2, audience: 'internal', kind: 'count', values: { 2024: 3, 2025: 6, 2026: 9 } },
  { id: 10, dimension: 2, audience: 'internal', kind: 'count', values: { 2024: 8, 2025: 14, 2026: 23 } },
  { id: 11, dimension: 3, audience: 'internal', kind: 'growth', values: { 2024: 20, 2025: 32, 2026: 46 } },
  { id: 12, dimension: 3, audience: 'internal', kind: 'count', values: { 2024: 9, 2025: 13, 2026: 18 } },
  { id: 13, dimension: 3, audience: 'internal', kind: 'count', values: { 2024: 24, 2025: 35, 2026: 44 } },
  { id: 14, dimension: 4, audience: 'conditional', kind: 'growth', values: perYear(year => approved(year).length) },
  {
    id: 15,
    dimension: 4,
    audience: 'conditional',
    kind: 'growth',
    values: perYear(year => approved(year).filter(r => agreementTypes.includes(r.type)).length),
  },
  { id: 16, dimension: 4, audience: 'public', kind: 'money', values: perYear(year => total(approved(year))) },
  { id: 17, dimension: 4, audience: 'conditional', kind: 'percent', values: { 2024: 29, 2025: 49, 2026: 68 } },
];

export const visibleIndicators = (internal: boolean) => indicators.filter(i => internal || i.audience === 'public');

/** Change against the previous year. A missing or zero baseline has no growth rate. */
export function growth(indicator: Indicator, year: number) {
  const before = indicator.values[year - 1];
  return before ? ((indicator.values[year] - before) / before) * 100 : null;
}
