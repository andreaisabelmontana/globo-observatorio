import assert from 'node:assert/strict';
import test from 'node:test';
import { toCsv } from '../src/data/csv.ts';

test('quotes, commas and line breaks stay inside their cell', () => {
  assert.equal(toCsv([['a "b", c\nd', 5]]), '﻿"a ""b"", c\nd","5"');
});

test('text that looks like a formula is made safe, and negative numbers stay numbers', () => {
  assert.equal(toCsv([['=1+1', '@x', -3]]), `﻿"'=1+1","'@x","-3"`);
});
