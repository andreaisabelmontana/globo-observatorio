import assert from 'node:assert/strict';
import test from 'node:test';
import {
  agreementStates,
  count,
  filterRows,
  groupBy,
  interactions,
  summarize,
  total,
  variation,
  years,
} from '../src/data/cooperation.ts';
import type { Interaction } from '../src/data/cooperation.ts';

const all = { year: 0, sector: '', country: '' };
const row = (changes: Partial<Interaction>): Interaction => ({ ...interactions[0], ...changes });

test('every sample ID is unique and marked as a demo', () => {
  assert.equal(new Set(interactions.map(r => r.id)).size, interactions.length);
  assert.ok(interactions.every(r => r.id.startsWith('DEMO-')));
});

test('year, sector and country filters work together', () => {
  const rows = filterRows(interactions, { year: 2026, sector: 'education', country: '724' });
  assert.ok(rows.length > 0);
  assert.ok(rows.every(r => r.year === 2026 && r.sector === 'education' && r.country === '724'));
});

test('yearly totals add up to the total for every year', () => {
  const each = years.map(year => summarize(filterRows(interactions, { ...all, year })).total);
  assert.equal(
    each.reduce((a, b) => a + b, 0),
    summarize(interactions).total,
  );
});

test('totals leave out records that are not approved', () => {
  const rows = [
    row({ status: 'approved', money: 100, inKind: 20 }),
    row({ status: 'review', money: 900, inKind: 0 }),
    row({ status: 'draft', money: 900, inKind: 0 }),
  ];
  const result = summarize(rows);
  assert.equal(result.total, 120);
  assert.equal(result.pending, 2);
});

test('countries, partners and agencies are counted once', () => {
  const result = summarize([row({ status: 'approved' }), row({ status: 'approved' })]);
  assert.deepEqual([result.countries, result.partners, result.agencies], [1, 1, 1]);
});

test('groups keep every record and the full amount', () => {
  const { approved } = summarize(interactions);
  for (const field of ['country', 'partner', 'sector', 'agency', 'sdg'] as const) {
    const sum = (measure: typeof total) => groupBy(approved, field, measure).reduce((n, g) => n + g.value, 0);
    assert.equal(sum(total), total(approved));
    assert.equal(sum(count), approved.length);
  }
});

test('change is empty when there is no earlier value', () => {
  assert.equal(variation(20, 0), null);
  assert.equal(variation(20, 10), 100);
  assert.equal(variation(5, 10), -50);
});

test('an empty selection gives zeros', () => {
  const result = summarize([]);
  assert.deepEqual([result.total, result.countries, result.pending], [0, 0, 0]);
});

test('agreements fall into one state, at the edges of the 90 days', () => {
  const signed = { status: 'approved', type: 'agreement', year: 2025 } as const;
  const states = agreementStates(
    [
      row({ ...signed, endDate: '2026-10-30' }),
      row({ ...signed, endDate: '2026-10-31' }),
      row({ ...signed, endDate: '2027-01-29' }),
      row({ ...signed, endDate: '2027-01-30' }),
      row({ ...signed, endDate: '' }),
    ],
    2026,
  );
  assert.deepEqual(
    [states.expired, states.expiring, states.active, states.undated].map(s => s.length),
    [1, 2, 1, 1],
  );
});

test('agreement states skip assistance, pending records and later years', () => {
  const states = agreementStates(
    [
      row({ type: 'assistance', status: 'approved', year: 2025 }),
      row({ type: 'agreement', status: 'review', year: 2025 }),
      row({ type: 'agreement', status: 'approved', year: 2026 }),
    ],
    2025,
  );
  assert.equal(Object.values(states).flat().length, 0);
});
