import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { guideEvents, guideGroups } from '../demo/guide.ts';

const now = new Date('2026-12-24T12:00:00Z');
const state = { sources: [{ id: 'la_rayonne', lu_le: '2026-12-23' }] };
const event = (over: Record<string, unknown> = {}) => ({
  id: 'concert-1',
  titre: 'Concert ',
  type: 'concert',
  categories: ['concert', 'etudiant'],
  date: '2027-01-10',
  heure_debut: '19:00',
  heure_fin: '01:00',
  lieu_nom: 'La Rayonne',
  adresse: '28 avenue des Arts, 69100 Villeurbanne',
  zone: 'villeurbanne',
  source: 'la_rayonne',
  url: 'https://larayonne.org/evenement/x/',
  ...over,
});
const one = (over: Record<string, unknown> = {}) =>
  guideEvents([event(over)], state, now)[0];

void test('an end earlier than the start is the next morning', () => {
  const e = one();
  assert.equal(e.start, '2027-01-10T18:00:00.000Z');
  assert.equal(e.end, '2027-01-11T00:00:00.000Z');
  assert.match(e.id, /^[a-f0-9]{24}$/);
  assert.equal(e.city, 'Villeurbanne');
  assert.equal(e.fetchedAt.slice(0, 10), '2026-12-23');
});

void test('a price nobody gives is never shown as free', () => {
  assert.equal(one().priceCents, null);
  assert.equal(one({ gratuit: true }).priceCents, 0);
  assert.equal(one({ prix_entree: '6 à 12 €' }).priceText, '6 à 12 €');
});

void test('past sessions, past events and shows for children are left out', () => {
  const e = one({
    seances: [
      { date: '2026-12-01', heure_debut: '19:00' },
      { date: '2027-01-12', heure_debut: '19:00' },
      { date: '2027-01-11', heure_debut: '19:00' },
    ],
  });
  assert.deepEqual(
    e.sessions?.map((s) => s.start.slice(0, 10)),
    ['2027-01-11', '2027-01-12'],
  );
  assert.equal(one({ date: '2026-12-01' }), undefined);
  assert.equal(one({ categories: ['famille'] }), undefined);
});

void test('an exhibition under way keeps its whole run', () => {
  const e = one({ du: '2026-11-01', au: '2027-02-01', date: '2026-12-24' });
  assert.deepEqual([e.start, e.end], ['2026-11-01', '2027-02-01']);
});

void test('a town that starts with an accent or a postcode is read correctly', () => {
  const city = (adresse: string) => one({ zone: '', adresse }).city;
  assert.equal(city('1 rue X, 69280 Marcy-l’Étoile'), 'Marcy-l’Étoile');
  assert.equal(city('1 rue X, 69009 Lyon 9e'), 'Lyon');
  assert.equal(city('69009, 69009 LYON'), 'Lyon');
});

void test('groups link to their site, else their account, else the source', () => {
  const group = (over: Record<string, unknown>) =>
    guideGroups([
      {
        id: 'g',
        nom: 'G',
        theme: 'langues',
        description: { fr: 'a', en: 'b' },
        source: 'https://source.example/',
        verifie_le: '2026-12-24',
        ...over,
      },
    ])[0].link;
  assert.equal(group({ site: 'https://g.example/' }), 'https://g.example/');
  assert.equal(group({ instagram: 'g' }), 'https://www.instagram.com/g/');
  assert.equal(group({}), 'https://source.example/');
});

void test('the committed snapshot holds no source that refuses reuse', () => {
  const { events, sources } = JSON.parse(
    readFileSync(new URL('../data/snapshot.json', import.meta.url), 'utf8'),
  );
  assert.ok(events.length > 100);
  assert.doesNotMatch(
    JSON.stringify([events, sources]),
    /shotgun|eventbrite|ninkasi\.fr|marchegare|erasmus-?place|publisher-reference/i,
  );
  const known = new Set(sources.map((s: { id: string }) => s.id));
  for (const e of events) assert.ok(known.has(e.sourceId), e.sourceId);
});
