import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { filterRows, interactions, months, summarize, total, years } from '../data/cooperation';
import type { Filters } from '../data/cooperation';
import { useText } from '../i18n';

const axis = { stroke: '#a9b8cb', fontSize: 12.5, tickLine: false, axisLine: false };
const tooltip = {
  contentStyle: { background: '#0a1424', border: '1px solid #33465f', borderRadius: 8, fontSize: 14 },
  labelStyle: { color: '#fff' },
  cursor: { fill: '#ffffff0d' },
};

/** One year: each month next to the same month of the year before. All years: one bar per year. */
export default function Trend({ filters }: { filters: Filters }) {
  const t = useText();
  const { year } = filters;
  const approved = summarize(filterRows(interactions, { ...filters, year: 0 })).approved;
  const within = (y: number, m?: number) => total(approved.filter(r => r.year === y && (!m || r.month === m)));
  const hasBefore = years.includes(year - 1);
  const data = year
    ? Array.from({ length: months }, (_, i) => ({
        name: t.monthName(i + 1),
        now: within(year, i + 1),
        ...(hasBefore && { before: within(year - 1, i + 1) }),
      }))
    : years.map(y => ({ name: String(y), now: within(y) }));
  const summary = data.map(d => `${d.name}: ${t.number(d.now)}`).join('; ');

  return (
    <div className="chart" role="img" aria-label={summary}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="#24364d" />
          <XAxis dataKey="name" {...axis} />
          <YAxis {...axis} width={52} tickFormatter={t.number} tickCount={5} />
          <Tooltip {...tooltip} formatter={value => `${t.number(Number(value))} ${t.unit}`} />
          {year > 0 && hasBefore && <Legend iconSize={12} wrapperStyle={{ fontSize: 13.5 }} />}
          <Bar
            dataKey="now"
            name={year ? String(year) : t.resources}
            fill="#f07a2e"
            radius={[4, 4, 0, 0]}
            maxBarSize={56}
            isAnimationActive={false}
          />
          {year > 0 && hasBefore && (
            <Line
              dataKey="before"
              name={String(year - 1)}
              stroke="#a9b8cb"
              strokeWidth={2}
              dot={{ r: 2.5 }}
              isAnimationActive={false}
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
