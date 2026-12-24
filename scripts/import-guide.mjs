// Writes data/snapshot.json and data/groups.json, the catalogue of the public read-only site,
// from the open data of Lyon Night Guide (sources and conditions: its data/etat-agenda.json).
// Usage: npm run snapshot [-- path/or/url/of/its/data/folder]
import { readFile, writeFile } from 'node:fs/promises';
import { guideEvents, guideGroups } from '../demo/guide.ts';

const from =
  process.argv[2] ??
  'https://raw.githubusercontent.com/yanimohellebi26/LyonByNight/master/data';
async function read(name) {
  if (!from.startsWith('https://'))
    return JSON.parse(await readFile(`${from}/${name}`, 'utf8'));
  const response = await fetch(`${from}/${name}`);
  if (!response.ok) throw new Error(`${name}: ${response.status}`);
  return response.json();
}
const [events, state, associations] = await Promise.all(
  ['events.json', 'etat-agenda.json', 'associations.json'].map(read),
);
const now = new Date();
const kept = guideEvents(events, state, now);
const groups = guideGroups(associations);
// A broken source must not empty the site.
if (kept.length < 200 || groups.length < 60)
  throw new Error(
    `Only ${kept.length} events and ${groups.length} groups: refusing to write.`,
  );
const names = new Map(state.sources.map((s) => [s.id, s]));
const sources = [...new Set(kept.map((e) => e.sourceId))]
  .map((id) => names.get(id))
  .filter(Boolean)
  .map((s) => ({ id: s.id, name: s.nom, homepage: s.page }));
const json = (value) => `${JSON.stringify(value, null, 1)}\n`;
await writeFile(
  'data/snapshot.json',
  json({ collectedAt: state.genere_le, sources, events: kept }),
);
await writeFile('data/groups.json', json(groups));
console.log(
  `${kept.length} events, ${groups.length} groups, collected on ${state.genere_le}`,
);
