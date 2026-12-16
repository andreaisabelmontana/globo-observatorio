import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { agreementStates, count, filterRows, groupBy, interactions, summarize, variation } from '../data/cooperation';
import type { Filters, Sector } from '../data/cooperation';
import { useText } from '../i18n';
import Ranking from './Ranking';
import type { RecordFilter } from './Records';
import Trend from './Trend';
import WorldMap from './WorldMap';

const sdgColors: Record<number, string> = {
  3: '#4C9F38',
  4: '#C5192D',
  5: '#FF3A21',
  11: '#FD9D24',
  13: '#3F7E44',
  16: '#00689D',
  17: '#19486A',
};

function Panel({ title, note, area, children }: { title: string; note?: string; area: string; children: ReactNode }) {
  return (
    <section className="panel" style={{ gridArea: area }}>
      <h2>{title}</h2>
      {note && <p className="note">{note}</p>}
      {children}
    </section>
  );
}

interface Props {
  filters: Filters;
  internal: boolean;
  onCountry: (country: string) => void;
  onRecords: (filter: RecordFilter) => void;
}

export default function Overview({ filters, internal, onCountry, onRecords }: Props) {
  const t = useText();
  const { year } = filters;
  const rows = filterRows(interactions, filters);
  const now = summarize(rows);
  const before = year ? summarize(filterRows(interactions, { ...filters, year: year - 1 })) : null;
  const compare = before?.approved.length ? before : null;

  // The map keeps every country visible, so another one can be picked while a filter is on.
  const everyCountry = summarize(filterRows(interactions, { ...filters, country: '' })).approved;
  const byCountry = groupBy(everyCountry, 'country');
  const bySector = groupBy(now.approved, 'sector');
  const largestSector = bySector[0]?.value ?? 1;
  const goals = groupBy(now.approved, 'sdg', count);

  const agreements = agreementStates(filterRows(interactions, { ...filters, year: 0 }), year);
  const agreementTotal = Object.values(agreements).reduce((n, list) => n + list.length, 0);

  const change = variation(now.total, compare?.total ?? 0);
  const figures = [
    {
      name: t.resources,
      value: t.number(now.total),
      unit: t.unit,
      then: compare && change !== null && t.change(t.percent(change, true), year - 1),
    },
    ...(
      [
        [t.approved, now.approved.length, compare?.approved.length],
        [t.countriesCount, now.countries, compare?.countries],
        [t.partnersCount, now.partners, compare?.partners],
        [t.agenciesCount, now.agencies, compare?.agencies],
      ] as const
    ).map(([name, value, then]) => ({
      name,
      value: t.number(value),
      unit: '',
      then: then !== undefined && t.inYear(t.number(then), year - 1),
    })),
  ];

  return (
    <>
      <dl className="figures">
        {figures.map(f => (
          <div key={f.name}>
            <dt>{f.name}</dt>
            <dd>
              <strong>{f.value}</strong> {f.unit}
            </dd>
            <dd className="then">{f.then || (year ? t.noBase : t.allYears)}</dd>
          </div>
        ))}
      </dl>

      {now.approved.length === 0 ? (
        <p className="empty">{t.empty}</p>
      ) : (
        <div className={`panels ${internal ? 'is-internal' : ''}`}>
          <Panel title={t.map} note={t.mapHint} area="map">
            <WorldMap data={byCountry} selected={filters.country} onSelect={onCountry} />
          </Panel>

          <Panel title={year ? t.byMonth : t.byYear} note={`${t.unit} · ${t.period}`} area="trend">
            <Trend filters={filters} />
          </Panel>

          <Panel title={t.bySector} note={t.unit} area="sector">
            <ul className="sectors">
              {bySector.map(({ key, value, items }) => {
                const money = items.reduce((n, r) => n + r.money, 0);
                return (
                  <li key={key}>
                    <span>{t.sectors[key as Sector]}</span>
                    <strong>{t.number(value)}</strong>
                    <div className="track" style={{ width: `${(value / largestSector) * 100}%` }}>
                      <i className="money" style={{ flexGrow: money }} title={`${t.money}: ${t.number(money)}`} />
                      <i
                        className="kind"
                        style={{ flexGrow: value - money }}
                        title={`${t.inKind}: ${t.number(value - money)}`}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="legend">
              <span className="money">
                {t.money} <b>{t.number(now.money)}</b>
              </span>
              <span className="kind">
                {t.inKind} <b>{t.number(now.inKind)}</b>
              </span>
            </p>
          </Panel>

          <Panel title={t.topPartners} note={t.unit} area="partners">
            <Ranking data={groupBy(now.approved, 'partner').slice(0, 6)} name={t.partnerName} />
          </Panel>

          <Panel title={t.topAgencies} note={t.interactions} area="agencies">
            <Ranking data={groupBy(now.approved, 'agency', count).slice(0, 6)} name={t.agency} />
          </Panel>

          <Panel title={t.goals} note={t.goalsHint} area="goals">
            <ul className="goals">
              {goals.map(({ key, value }) => (
                <li key={key}>
                  <i style={{ background: sdgColors[Number(key)] }}>{key}</i>
                  <span>{t.sdg[Number(key)]}</span>
                  <strong>{value}</strong>
                </li>
              ))}
            </ul>
          </Panel>

          {internal && (
            <>
              <Panel title={t.attention} area="attention">
                <ul className="tasks">
                  {(
                    [
                      ['pending', t.pending, now.pending],
                      ['expiring', t.expiring, agreements.expiring.length],
                      ['undated', t.undated, agreements.undated.length],
                    ] as const
                  ).map(([id, name, value]) => (
                    <li key={id}>
                      <button onClick={() => onRecords(id)}>
                        <strong>{value}</strong>
                        <span>{name}</span>
                        <ChevronRight size={18} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </Panel>
              <Panel title={t.states} area="states">
                <div className="track is-states" aria-hidden="true">
                  {(['active', 'expiring', 'undated', 'expired'] as const).map(s => (
                    <i key={s} className={s} style={{ flexGrow: agreements[s].length }} />
                  ))}
                </div>
                <ul className="states">
                  {(
                    [
                      ['active', t.active],
                      ['expiring', t.expiringShort],
                      ['undated', t.undatedShort],
                      ['expired', t.expired],
                    ] as const
                  ).map(([s, name]) => (
                    <li key={s} className={s}>
                      <span>{name}</span>
                      <strong>{agreements[s].length}</strong>
                      <small>{t.percent((agreements[s].length / (agreementTotal || 1)) * 100)}</small>
                    </li>
                  ))}
                </ul>
              </Panel>
            </>
          )}
        </div>
      )}
    </>
  );
}
