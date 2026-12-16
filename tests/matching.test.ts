import assert from 'node:assert/strict';
import test from 'node:test';
import { exampleSources, matchSources } from '../src/data/matching.ts';

const { matches, rejected } = matchSources(exampleSources);
const find = (id: string) => matches.find(m => m.id === id)!;

test('the same ID in several sources is one record', () => {
  assert.equal(find('DEMO-001').state, 'matched');
  assert.deepEqual(find('DEMO-001').sources, ['A', 'B', 'C']);
});

test('different values are all kept with their source', () => {
  assert.deepEqual(find('DEMO-002').conflicts, [
    {
      field: 'value',
      values: [
        { source: 'A', value: 200 },
        { source: 'B', value: 2 },
        { source: 'C', value: 200 },
      ],
    },
  ]);
});

test('a field missing from one source is not a conflict', () => {
  assert.equal(find('DEMO-004').state, 'matched');
});

test('an ID repeated inside one source goes to review', () => {
  assert.equal(find('DEMO-006').state, 'repeated');
});

test('a record in one source is reported, not removed', () => {
  assert.equal(find('DEMO-005').state, 'single');
});

test('missing, numeric and untidy IDs are rejected, not repaired', () => {
  const result = matchSources([{ name: 'A', rows: [{}, { id: 12 }, { id: ' X ' }, { id: '' }] }]);
  assert.equal(result.matches.length, 0);
  assert.equal(result.rejected.length, 4);
  assert.deepEqual(rejected, [{ source: 'C', row: 4 }]);
});
