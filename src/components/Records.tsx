import { useState } from 'react';
import { agreementStates, filterRows, interactions } from '../data/cooperation';
import type { Filters } from '../data/cooperation';
import { useText } from '../i18n';

export type RecordFilter = 'all' | 'pending' | 'expiring' | 'undated';

interface Props {
  filters: Filters;
  internal: boolean;
  filter: RecordFilter;
  onFilter: (filter: RecordFilter) => void;
}

export default function Records({ filters, internal, filter, onFilter }: Props) {
  const t = useText();
  const [query, setQuery] = useState('');
  const rows = filterRows(interactions, filters);
  const agreements = agreementStates(filterRows(interactions, { ...filters, year: 0 }), filters.year);
  const lists = {
    all: rows,
    pending: rows.filter(r => r.status !== 'approved'),
    expiring: agreements.expiring,
    undated: agreements.undated,
  };
  const names = { all: t.all, pending: t.pending, expiring: t.expiring, undated: t.undated };
  const base = internal ? lists[filter] : rows.filter(r => r.status === 'approved');
  const wanted = query.trim().toLocaleLowerCase(t.lang);
  const shown = base
    .filter(r =>
      `${r.id} ${t.countryName(r.country)} ${t.sectors[r.sector]}`.toLocaleLowerCase(t.lang).includes(wanted),
    )
    .toSorted((a, b) => b.year - a.year || b.month - a.month);

  return (
    <>
      <div className="record-tools">
        {internal &&
          (Object.keys(lists) as RecordFilter[]).map(key => (
            <button key={key} aria-pressed={filter === key} onClick={() => onFilter(key)}>
              {names[key]} ({lists[key].length})
            </button>
          ))}
        <input
          type="search"
          value={query}
          placeholder={t.search}
          aria-label={t.search}
          onChange={e => setQuery(e.target.value)}
        />
        <span role="status">{t.found(shown.length)}</span>
      </div>
      <div className="table" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th>{t.id}</th>
              <th>{t.month}</th>
              <th>{t.country}</th>
              <th>{t.sector}</th>
              <th>{t.type}</th>
              {internal && <th>{t.status}</th>}
              <th>{t.ends}</th>
              <th className="end">{t.unit}</th>
            </tr>
          </thead>
          <tbody>
            {shown.map(r => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>
                  {t.monthName(r.month)} {r.year}
                </td>
                <td>{t.countryName(r.country)}</td>
                <td>{t.sectors[r.sector]}</td>
                <td>{t.types[r.type]}</td>
                {internal && (
                  <td>
                    <span className={`tag ${r.status}`}>{t.statuses[r.status]}</span>
                  </td>
                )}
                <td>{r.endDate ? t.date(r.endDate) : '–'}</td>
                <td className="end">{t.number(r.money + r.inKind)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!shown.length && <p className="empty">{t.noRecords}</p>}
      </div>
    </>
  );
}
