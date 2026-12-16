import { years } from '../data/cooperation';
import { growth, visibleIndicators } from '../data/indicators';
import type { Indicator } from '../data/indicators';
import { indicatorText } from '../data/indicatorText';
import { useText } from '../i18n';

function Card({ indicator, year }: { indicator: Indicator; year: number }) {
  const t = useText();
  const { name, purpose, formula, source } = indicatorText[indicator.id][t.lang];
  const change = growth(indicator, year);
  const largest = Math.max(...years.map(y => indicator.values[y]));
  const show = (value: number) => (indicator.kind === 'percent' ? t.percent(value) : t.number(value));

  const isGrowth = indicator.kind === 'growth';
  const main = isGrowth ? (change === null ? '–' : t.percent(change, true)) : show(indicator.values[year]);
  let detail = t.noBase;
  if (isGrowth && change !== null) detail = t.growthOn(year - 1);
  else if (indicator.kind === 'money') detail = t.unit;
  else if (change !== null) detail = t.inYear(show(indicator.values[year - 1]), year - 1);

  return (
    <article className="indicator">
      <header>
        <h3>{name}</h3>
        <span className={`tag ${indicator.audience}`}>{t.audience[indicator.audience]}</span>
      </header>
      <div className="indicator-value">
        <p>
          <strong>{main}</strong>
          <span>{detail}</span>
        </p>
        <div className="years" role="img" aria-label={years.map(y => `${y}: ${show(indicator.values[y])}`).join('; ')}>
          {years.map(y => (
            <span key={y} className={y === year ? 'is-now' : ''}>
              <i style={{ height: `${(indicator.values[y] / largest) * 38}px` }} />
              {y}
            </span>
          ))}
        </div>
      </div>
      <details>
        <summary>{t.definition}</summary>
        <dl>
          <dt>{t.purpose}</dt>
          <dd>{purpose}</dd>
          <dt>{t.formula}</dt>
          <dd>{formula}</dd>
          <dt>{t.source}</dt>
          <dd>{source}</dd>
        </dl>
      </details>
    </article>
  );
}

export default function Indicators({ year, internal }: { year: number; internal: boolean }) {
  const t = useText();
  const items = visibleIndicators(internal);
  return (
    <>
      <p className="intro">{t.indicatorsIntro}</p>
      {t.dimensions.map((title, dimension) => {
        const group = items.filter(i => i.dimension === dimension);
        if (!group.length) return null;
        return (
          <section key={title} className="dimension">
            <h2>{title}</h2>
            <div className="indicator-grid">
              {group.map(i => (
                <Card key={i.id} indicator={i} year={year} />
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}
