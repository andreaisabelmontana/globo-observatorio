import { useText } from '../i18n';

interface Props {
  data: { key: string; value: number }[];
  name: (key: string) => string;
}

export default function Ranking({ data, name }: Props) {
  const t = useText();
  const largest = data[0]?.value || 1;
  return (
    <ol className="ranking">
      {data.map(({ key, value }) => (
        <li key={key}>
          <span>{name(key)}</span>
          <strong>{t.number(value)}</strong>
          <div className="track" style={{ width: `${(value / largest) * 100}%` }}>
            <i className="money" style={{ flexGrow: 1 }} />
          </div>
        </li>
      ))}
    </ol>
  );
}
