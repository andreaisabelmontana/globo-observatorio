import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { countries } from '../src/data/cooperation.ts';

test('every country in the sample has a name and a shape on the map', () => {
  const names = readFileSync(new URL('../src/i18n.tsx', import.meta.url), 'utf8');
  const map = readFileSync(new URL('../node_modules/world-atlas/countries-110m.json', import.meta.url), 'utf8');
  for (const [code] of countries) {
    assert.ok(names.includes(`'${code}': '`), `name for ${code}`);
    assert.ok(map.includes(`"id":"${code}"`), `shape for ${code}`);
  }
});
