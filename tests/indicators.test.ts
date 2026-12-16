import assert from 'node:assert/strict';
import test from 'node:test';
import { filterRows, interactions, summarize } from '../src/data/cooperation.ts';
import { growth, indicators, visibleIndicators } from '../src/data/indicators.ts';
import { indicatorText } from '../src/data/indicatorText.ts';

test('all 17 indicators are defined in English and Spanish', () => {
  assert.deepEqual(
    indicators.map(i => i.id),
    Array.from({ length: 17 }, (_, i) => i + 1),
  );
  for (const { id } of indicators)
    for (const lang of ['en', 'es'] as const)
      for (const part of ['name', 'purpose', 'formula', 'source'] as const) assert.ok(indicatorText[id][lang][part]);
});

test('the public view only shows public indicators', () => {
  assert.ok(visibleIndicators(false).every(i => i.audience === 'public'));
  assert.equal(visibleIndicators(true).length, 17);
});

test('indicator 16 matches the total on the overview', () => {
  const rows = filterRows(interactions, { year: 2026, sector: '', country: '' });
  assert.equal(indicators[15].values[2026], summarize(rows).total);
});

test('growth needs an earlier year above zero', () => {
  const base = { ...indicators[10], values: { 2024: 0, 2025: 10, 2026: 15 } };
  assert.equal(growth(base, 2024), null);
  assert.equal(growth(base, 2025), null);
  assert.equal(growth(base, 2026), 50);
});
