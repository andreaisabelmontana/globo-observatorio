import { useEffect, useState } from 'react';
import { Download, ExternalLink, Printer, RotateCcw } from 'lucide-react';
import Indicators from './components/Indicators';
import Overview from './components/Overview';
import Records, { type RecordFilter } from './components/Records';
import SourceCheck from './components/SourceCheck';
import { countries, filterRows, interactions, sectors, years } from './data/cooperation';
import type { Filters } from './data/cooperation';
import { download } from './data/csv';
import { TextContext, texts } from './i18n';
import type { Lang } from './i18n';

const pages = ['overview', 'indicators', 'records', 'matching'] as const;
type Page = (typeof pages)[number];

const start = new URLSearchParams(location.search);
const browserLang = navigator.language.startsWith('es') ? 'es' : 'en';

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    const asked = start.get('lang');
    return asked === 'en' || asked === 'es' ? asked : browserLang;
  });
  const [internal, setInternal] = useState(start.get('vista') === 'interna');
  const [page, setPage] = useState<Page>(() => {
    const asked = pages.find(p => p === start.get('page')) ?? 'overview';
    return asked === 'matching' && start.get('vista') !== 'interna' ? 'overview' : asked;
  });
  const [filters, setFilters] = useState<Filters>({ year: 2026, sector: '', country: '' });
  const [recordFilter, setRecordFilter] = useState<RecordFilter>('all');
  const t = texts[lang];

  useEffect(() => {
    const url = new URL(location.href);
    url.searchParams.set('vista', internal ? 'interna' : 'publica');
    url.searchParams.set('lang', lang);
    url.searchParams.set('page', page);
    history.replaceState(null, '', url);
    document.documentElement.lang = lang;
    document.title = `${t.title} · ${t[page]}`;
  }, [internal, lang, page, t]);

  const change = (next: Partial<Filters>) => setFilters(now => ({ ...now, ...next }));

  function switchView(next: boolean) {
    setInternal(next);
    setRecordFilter('all');
    if (!next && page === 'matching') setPage('overview');
  }

  function openRecords(filter: RecordFilter) {
    setRecordFilter(filter);
    setPage('records');
    scrollTo(0, 0);
  }

  function exportRows() {
    const rows = filterRows(interactions, filters).filter(r => internal || r.status === 'approved');
    download(`sample-cooperation-${filters.year || 'all'}.csv`, [
      [
        t.id,
        t.year,
        t.month,
        t.country,
        t.sector,
        t.type,
        t.status,
        `${t.money} (${t.unit})`,
        `${t.inKind} (${t.unit})`,
      ],
      ...rows.map(r => [
        r.id,
        r.year,
        r.month,
        t.countryName(r.country),
        t.sectors[r.sector],
        t.types[r.type],
        t.statuses[r.status],
        r.money,
        r.inKind,
      ]),
    ]);
  }

  const countryOptions = countries
    .map(([code]) => ({ code, name: t.countryName(code) }))
    .sort((a, b) => a.name.localeCompare(b.name, lang));

  return (
    <TextContext value={t}>
      <a className="skip" href="#main">
        {t.skip}
      </a>
      <header className="top">
        <div>
          <h1>{t.title}</h1>
          <p>{t.notice}</p>
        </div>
        <div className="top-actions">
          <a href="https://github.com/andreaisabelmontana/globo-observatorio" target="_blank" rel="noreferrer">
            {t.code} <ExternalLink size={14} aria-hidden="true" />
          </a>
          <div className="switch" role="group" aria-label="Language / Idioma">
            {(['en', 'es'] as const).map(l => (
              <button key={l} lang={l} aria-pressed={lang === l} onClick={() => setLang(l)}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="bar">
        <nav aria-label={t.title}>
          {pages
            .filter(p => internal || p !== 'matching')
            .map(p => (
              <button key={p} aria-current={page === p ? 'page' : undefined} onClick={() => setPage(p)}>
                {t[p]}
              </button>
            ))}
        </nav>
        <div className="view">
          <span>{t.viewLabel}</span>
          <div className="switch" role="group" aria-label={t.viewLabel}>
            <button aria-pressed={!internal} onClick={() => switchView(false)}>
              {t.publicView}
            </button>
            <button aria-pressed={internal} onClick={() => switchView(true)}>
              {t.internalView}
            </button>
          </div>
        </div>
      </div>

      <main id="main">
        {page !== 'matching' && (
          <div className="filters">
            <label>
              {t.year}
              <select value={filters.year} onChange={e => change({ year: Number(e.target.value) })}>
                {page !== 'indicators' && <option value={0}>{t.allYears}</option>}
                {years.toReversed().map(y => (
                  <option key={y}>{y}</option>
                ))}
              </select>
            </label>
            {page !== 'indicators' && (
              <>
                <label>
                  {t.sector}
                  <select value={filters.sector} onChange={e => change({ sector: e.target.value })}>
                    <option value="">{t.allSectors}</option>
                    {sectors.map(s => (
                      <option key={s} value={s}>
                        {t.sectors[s]}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t.country}
                  <select value={filters.country} onChange={e => change({ country: e.target.value })}>
                    <option value="">{t.allCountries}</option>
                    {countryOptions.map(c => (
                      <option key={c.code} value={c.code}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                {(filters.sector || filters.country) && (
                  <button className="quiet" onClick={() => change({ sector: '', country: '' })}>
                    <RotateCcw size={15} aria-hidden="true" /> {t.clear}
                  </button>
                )}
                <div className="filters-end">
                  <button onClick={exportRows}>
                    <Download size={15} aria-hidden="true" /> {t.csv}
                  </button>
                  <button onClick={() => print()}>
                    <Printer size={15} aria-hidden="true" /> {t.print}
                  </button>
                </div>
              </>
            )}
          </div>
        )}
        {page === 'overview' && (
          <Overview
            filters={filters}
            internal={internal}
            onCountry={country => change({ country })}
            onRecords={openRecords}
          />
        )}
        {page === 'indicators' && <Indicators year={filters.year || 2026} internal={internal} />}
        {page === 'records' && (
          <Records filters={filters} internal={internal} filter={recordFilter} onFilter={setRecordFilter} />
        )}
        {page === 'matching' && <SourceCheck />}
      </main>
      <footer>
        <p>{t.credit}</p>
      </footer>
    </TextContext>
  );
}
