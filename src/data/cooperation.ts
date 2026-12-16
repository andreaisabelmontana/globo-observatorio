/** Every record here is invented. Nothing comes from GLOBO or any city file. */

export type Status = 'approved' | 'review' | 'draft';
export type Sector = 'environment' | 'culture' | 'education' | 'inclusion' | 'health';
export type Kind = 'agreement' | 'memorandum' | 'assistance' | 'exchange';

export interface Interaction {
  id: string;
  year: number;
  month: number;
  sector: Sector;
  country: string;
  partner: string;
  agency: number;
  type: Kind;
  status: Status;
  /** Millions of Colombian pesos. */
  money: number;
  inKind: number;
  sdg: number;
  /** Only agreements and memoranda end. Empty when nobody filled it in. */
  endDate: string;
}

export interface Filters {
  year: number; // 0 means every year
  sector: string;
  country: string;
}

export const years = [2024, 2025, 2026];
export const months = 10; // each year covers January to October
export const sectors: Sector[] = ['education', 'health', 'environment', 'inclusion', 'culture'];
export const agreementTypes: Kind[] = ['agreement', 'memorandum'];

/** ISO 3166 numeric code and where to draw the marker. Earlier countries appear more often. */
export const countries: [code: string, longitude: number, latitude: number][] = [
  ['724', -3.7, 40.4],
  ['276', 10.5, 51.2],
  ['840', -98, 39],
  ['250', 2.3, 46.5],
  ['124', -106, 57],
  ['410', 127.8, 36.4],
  ['392', 138, 37],
  ['076', -51, -11],
  ['528', 5.3, 52.2],
  ['484', -102, 23],
  ['826', -1.8, 52.8],
  ['152', -71, -33],
];

/** Small seeded generator, so the sample is the same on every visit. */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeSample(): Interaction[] {
  const next = random(2026);
  const pick = <T>(items: readonly T[], skew = 1) => items[Math.floor(next() ** skew * items.length)];
  const goals: Record<Sector, number[]> = {
    education: [4, 4, 5, 17],
    health: [3, 3, 5],
    environment: [13, 11, 13],
    inclusion: [5, 16, 11],
    culture: [11, 17, 4],
  };
  return years.flatMap((year, y) =>
    Array.from({ length: 84 + y * 24 }, (_, i) => {
      const type = pick<Kind>(['agreement', 'memorandum', 'assistance', 'exchange']);
      const sector = pick(sectors, 1.3);
      const country = pick(countries, 1.5)[0];
      const month = 1 + Math.floor(next() * months);
      const share = next();
      const late = [0.04, 0.1, 0.28][y];
      const status: Status = share > late ? 'approved' : share > late / 3 ? 'review' : 'draft';
      const end = new Date(Date.UTC(year, month + 5 + Math.floor(next() * 31), 28));
      const missing = next() < 0.06;
      return {
        id: `DEMO-${year}-${String(i + 1).padStart(3, '0')}`,
        year,
        month,
        sector,
        country,
        partner: `${country}-${pick(['A', 'B'], 1.4)}`,
        agency: 1 + Math.floor(next() ** 1.4 * 15),
        type,
        status,
        money: type === 'assistance' ? 0 : Math.round(60 + next() ** 2.2 * 1500 * (1 + y * 0.15)),
        inKind: Math.round(15 + next() ** 2 * 260),
        sdg: pick(goals[sector]),
        endDate: !agreementTypes.includes(type) || missing ? '' : end.toISOString().slice(0, 10),
      };
    }),
  );
}

export const interactions = makeSample();

export const filterRows = (rows: Interaction[], f: Filters) =>
  rows.filter(
    r =>
      (!f.year || r.year === f.year) && (!f.sector || r.sector === f.sector) && (!f.country || r.country === f.country),
  );

const sum = (rows: Interaction[], field: 'money' | 'inKind') => rows.reduce((n, r) => n + r[field], 0);
export const total = (rows: Interaction[]) => sum(rows, 'money') + sum(rows, 'inKind');

/** Totals only ever count approved records. */
export function summarize(rows: Interaction[]) {
  const approved = rows.filter(r => r.status === 'approved');
  const distinct = (field: 'country' | 'partner' | 'agency') => new Set(approved.map(r => r[field])).size;
  return {
    approved,
    pending: rows.length - approved.length,
    money: sum(approved, 'money'),
    inKind: sum(approved, 'inKind'),
    total: total(approved),
    countries: distinct('country'),
    partners: distinct('partner'),
    agencies: distinct('agency'),
  };
}

export const count = (rows: Interaction[]) => rows.length;

/** Adds up records by one field, largest first. */
export function groupBy(
  rows: Interaction[],
  field: 'country' | 'partner' | 'sector' | 'agency' | 'sdg',
  measure: (rows: Interaction[]) => number = total,
) {
  const groups = new Map<string, Interaction[]>();
  for (const row of rows) {
    const key = String(row[field]);
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  return [...groups]
    .map(([key, items]) => ({ key, value: measure(items), items }))
    .sort((a, b) => b.value - a.value || a.key.localeCompare(b.key, 'en', { numeric: true }));
}

/** Percentage change, or null when there is nothing to compare with. */
export const variation = (now: number, before: number) => (before > 0 ? ((now - before) / before) * 100 : null);

/**
 * Approved agreements and memoranda signed up to the chosen year, by state on 31 October.
 * Older agreements still count: what matters is whether they are running on that date.
 */
export function agreementStates(rows: Interaction[], year: number) {
  const last = year || years[years.length - 1];
  const cutoff = `${last}-10-31`;
  const soon = `${last + 1}-01-29`; // 90 days later
  const signed = rows.filter(r => r.status === 'approved' && agreementTypes.includes(r.type) && r.year <= last);
  return {
    active: signed.filter(r => r.endDate > soon),
    expiring: signed.filter(r => r.endDate >= cutoff && r.endDate <= soon),
    expired: signed.filter(r => r.endDate && r.endDate < cutoff),
    undated: signed.filter(r => !r.endDate),
  };
}
