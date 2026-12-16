export type Cell = string | number;

/** Quotes every cell and stops spreadsheets from running text as a formula. */
export function toCsv(rows: Cell[][]) {
  const cell = (value: Cell) => {
    const risky = typeof value === 'string' && /^\s*[=+\-@]|^[\t\r\n]/.test(value);
    return `"${(risky ? `'${value}` : String(value)).replaceAll('"', '""')}"`;
  };
  return '﻿' + rows.map(row => row.map(cell).join(',')).join('\r\n');
}

export function download(name: string, rows: Cell[][]) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
