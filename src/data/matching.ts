/**
 * Compares exports from several systems by record ID. It never picks a winner:
 * when two sources disagree, both values are kept and the record goes to a person.
 */
export interface Source {
  name: string;
  rows: Record<string, unknown>[];
}

export interface Match {
  id: string;
  sources: string[];
  conflicts: { field: string; values: { source: string; value: unknown }[] }[];
  state: 'matched' | 'conflict' | 'repeated' | 'single';
}

export function matchSources(sources: Source[]) {
  const found = new Map<string, { source: string; row: Record<string, unknown> }[]>();
  const rejected: { source: string; row: number }[] = [];
  for (const { name, rows } of sources) {
    rows.forEach((row, index) => {
      // A missing or untidy ID is reported. It is never guessed from the title or row number.
      if (typeof row.id !== 'string' || !row.id || row.id !== row.id.trim()) {
        rejected.push({ source: name, row: index + 1 });
        return;
      }
      found.set(row.id, [...(found.get(row.id) ?? []), { source: name, row }]);
    });
  }
  const matches = [...found].map(([id, items]): Match => {
    const names = [...new Set(items.map(i => i.source))];
    const fields = [...new Set(items.flatMap(i => Object.keys(i.row)))].filter(f => f !== 'id');
    const conflicts = fields.flatMap(field => {
      const values = items
        .filter(i => Object.hasOwn(i.row, field))
        .map(i => ({ source: i.source, value: i.row[field] }));
      return new Set(values.map(v => JSON.stringify(v.value))).size > 1 ? [{ field, values }] : [];
    });
    const state =
      items.length > names.length
        ? 'repeated'
        : conflicts.length
          ? 'conflict'
          : names.length > 1
            ? 'matched'
            : 'single';
    return { id, sources: names, conflicts, state };
  });
  return { matches: matches.sort((a, b) => a.id.localeCompare(b.id)), rejected };
}

/** Invented example rows. */
export const exampleSources: Source[] = [
  {
    name: 'A',
    rows: [
      { id: 'DEMO-001', value: 100, status: 'approved' },
      { id: 'DEMO-002', value: 200, status: 'approved' },
      { id: 'DEMO-003', value: 340, status: 'review' },
      { id: 'DEMO-004', value: 75, status: 'approved' },
      { id: 'DEMO-006', value: 510, status: 'approved' },
    ],
  },
  {
    name: 'B',
    rows: [
      { id: 'DEMO-001', value: 100, status: 'approved' },
      { id: 'DEMO-002', value: 2, status: 'approved' },
      { id: 'DEMO-003', value: 340, status: 'approved' },
      { id: 'DEMO-005', value: 60, status: 'review' },
      { id: 'DEMO-006', value: 510, status: 'approved' },
      { id: 'DEMO-006', value: 510, status: 'approved' },
    ],
  },
  {
    name: 'C',
    rows: [
      { id: 'DEMO-001', value: 100 },
      { id: 'DEMO-002', value: 200 },
      { id: 'DEMO-004', value: 75 },
      { id: ' DEMO-007', value: 90 },
    ],
  },
];
