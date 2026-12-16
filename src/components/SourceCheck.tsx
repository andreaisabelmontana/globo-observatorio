import { exampleSources, matchSources } from '../data/matching';
import { useText } from '../i18n';

const { matches, rejected } = matchSources(exampleSources);

export default function SourceCheck() {
  const t = useText();
  const show = (value: unknown) => t.statuses[value as keyof typeof t.statuses] ?? String(value);
  return (
    <>
      <p className="intro">{t.matchingIntro}</p>
      <div className="table" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th>{t.id}</th>
              <th>{t.foundIn}</th>
              <th>{t.result}</th>
              <th>{t.difference}</th>
            </tr>
          </thead>
          <tbody>
            {matches.map(m => (
              <tr key={m.id}>
                <td>{m.id}</td>
                <td>{m.sources.join(', ')}</td>
                <td>
                  <span className={`tag ${m.state}`}>{t.matchStates[m.state]}</span>
                </td>
                <td>
                  {m.conflicts.length === 0
                    ? '–'
                    : m.conflicts.map(c => (
                        <div key={c.field}>
                          {t.fields[c.field]}: {c.values.map(v => `${v.source} = ${show(v.value)}`).join(', ')}
                        </div>
                      ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="note">{t.rejected(rejected.length)}</p>
    </>
  );
}
