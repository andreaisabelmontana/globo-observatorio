import { geoNaturalEarth1, geoPath } from 'd3-geo';
import type { KeyboardEvent } from 'react';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import world from 'world-atlas/countries-110m.json';
import { countries } from '../data/cooperation';
import { useText } from '../i18n';

const antarctica = '010';
const topology = world as unknown as Topology<{ countries: GeometryCollection }>;
const shapes = feature(topology, topology.objects.countries);
shapes.features = shapes.features.filter(f => f.id !== antarctica);
const projection = geoNaturalEarth1().fitExtent(
  [
    [2, 2],
    [718, 358],
  ],
  shapes,
);
const path = geoPath(projection);
const [bogotaX, bogotaY] = projection([-74.07, 4.71])!;

interface Props {
  data: { key: string; value: number }[];
  selected: string;
  onSelect: (country: string) => void;
}

export default function WorldMap({ data, selected, onSelect }: Props) {
  const t = useText();
  const largest = Math.max(...data.map(d => d.value), 1);
  const values = new Map(data.map(d => [d.key, d.value]));
  const toggle = (code: string) => onSelect(code === selected ? '' : code);

  return (
    <div className="map">
      <svg viewBox="0 0 720 360" role="group" aria-label={t.map}>
        {shapes.features.map((shape, i) => {
          const code = String(shape.id);
          const value = values.get(code);
          const d = path(shape) ?? '';
          if (value === undefined) return <path key={i} d={d} className="land" />;
          const label = `${t.countryName(code)}: ${t.number(value)} ${t.unit}`;
          return (
            <path
              key={i}
              d={d}
              className="giver"
              style={{ '--share': `${30 + 70 * Math.sqrt(value / largest)}%` } as React.CSSProperties}
              data-dim={selected && selected !== code ? '' : undefined}
              role="button"
              tabIndex={0}
              aria-pressed={code === selected}
              aria-label={label}
              onClick={() => toggle(code)}
              onKeyDown={(e: KeyboardEvent) => {
                if (e.key !== 'Enter' && e.key !== ' ') return;
                e.preventDefault();
                toggle(code);
              }}
            >
              <title>{label}</title>
            </path>
          );
        })}
        {countries
          .filter(([code]) => values.has(code))
          .map(([code, ...at]) => {
            const [x, y] = projection(at)!;
            const width = 0.6 + 2.6 * (values.get(code)! / largest);
            const lift = Math.min(90, Math.abs(x - bogotaX) * 0.3 + 14);
            return (
              <path
                key={code}
                className="route"
                data-dim={selected && selected !== code ? '' : undefined}
                strokeWidth={width}
                d={`M${x},${y} Q${(x + bogotaX) / 2},${Math.min(y, bogotaY) - lift} ${bogotaX},${bogotaY}`}
              />
            );
          })}
        <circle cx={bogotaX} cy={bogotaY} r="5" className="home" />
        <text x={bogotaX - 10} y={bogotaY + 5} className="home-label">
          Bogotá
        </text>
      </svg>
      <ul className="givers">
        {data.slice(0, 9).map(({ key, value }) => (
          <li key={key}>
            <button aria-pressed={key === selected} onClick={() => toggle(key)}>
              <span>{t.countryName(key)}</span>
              <strong>{t.number(value)}</strong>
            </button>
          </li>
        ))}
      </ul>
      <p className="scale">
        {t.less} <i /> {t.more}
      </p>
    </div>
  );
}
