# Bogotá international cooperation dashboard

A prototype for exploring a city's international cooperation: who it comes from, how much, and what needs follow-up. It works in English and Spanish.

[Open the demo](https://andreaisabelmontana.github.io/globo-observatorio/)

**All the data is made up.** This is an independent prototype. GLOBO is run by the Alcaldía Mayor de Bogotá. This isn't an official product and isn't connected to it.

## What it does

- **Overview:** a world map, monthly comparison, sectors, partners, agencies and Sustainable Development Goals. Selecting a country filters everything.
- **Indicators:** the 17 proposed indicators, each with its purpose, formula and required source.
- **Records:** search, review lists and CSV download.
- **Source check:** compares exports by record ID and keeps both values when they disagree.

The public view shows approved records and public indicators. The internal view adds reviews and alerts. The switch only shows the difference: there is no login, and both views are public.

## Rules behind the numbers

- Totals only count approved records.
- Every year covers January to October, so years can be compared.
- Change is left empty when the earlier value is zero.
- Agreements are counted by their state on 31 October, including those signed in earlier years.
- Linking a record to a Sustainable Development Goal doesn't measure impact.

## Run it

Needs Node.js 22.18 or later.

```bash
npm ci
npm run dev
npm test
npm run build
```

`npm run build` writes to `docs/`, which GitHub Pages serves.

## Code

| File                                         | What it holds                           |
| -------------------------------------------- | --------------------------------------- |
| `src/data/cooperation.ts`                    | Sample records, filters and totals      |
| `src/data/indicators.ts`, `indicatorText.ts` | The 17 indicators and their definitions |
| `src/data/matching.ts`                       | Comparing sources by ID                 |
| `src/i18n.tsx`                               | English and Spanish text                |
| `src/components/`                            | The screens                             |

Built with React, TypeScript, Vite, Recharts and d3-geo. Map shapes come from Natural Earth through world-atlas.
