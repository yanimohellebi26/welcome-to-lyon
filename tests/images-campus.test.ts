import { test } from 'node:test';
import assert from 'node:assert/strict';
import { eventImage, pageImage } from '../lib/events/images.ts';
import { lyon2Events, rayonneEvent, frenchDate } from '../lib/events/campus.ts';
import { normalizeEvent } from '../lib/events/collector.ts';
import { sources } from '../lib/events/sources.ts';
import { isSourceDue } from '../lib/events/domain.ts';
void test('event artwork is restricted to publisher and declared CDN, with provenance', () => {
  const base = 'https://www.esnlyon.org/event';
  for (const raw of [
    'http://www.esnlyon.org/a.jpg',
    'https://evil.example/a.jpg',
    'data:image/png;base64,abc',
    'https://www.esnlyon.org/a.svg',
  ])
    assert.equal(eventImage(raw, base, 'ESN', '2026-09-14'), null);
  const img = eventImage(
    { url: 'https://app.assoconnect.com/image.jpg' },
    base,
    'ESN',
    '2026-09-14',
    ['app.assoconnect.com'],
  );
  assert.equal(img?.sourcePage, base);
  assert.equal(img?.rights, 'publisher-reference');
  assert.equal(
    pageImage(
      '<meta content="https://example.com/a.jpg?x=1&amp;y=2" property="og:image">',
    ),
    'https://example.com/a.jpg?x=1&y=2',
  );
});
void test('campus listing requires an event date and recognised campus, never publication date', async () => {
  const card = (date: string, venue: string) =>
    `<li class="actualites__item"><div class="media-actualite__photo" style="background-image: url(https://www.univ-lyon2.fr/image.jpg);"></div><div class="media-actualite__dates">${date}</div><a class="media-actualite__titre lien_interne" href="https://www.univ-lyon2.fr/event">Concert</a><div class="media-actualite__lieu">${venue}</div></li>`;
  assert.equal(
    lyon2Events(
      card('Publié le 14 septembre 2026', 'Campus PDA'),
      'https://www.univ-lyon2.fr',
    ).length,
    0,
  );
  assert.equal(
    lyon2Events(
      card('le 17 septembre 2026', 'Paris'),
      'https://www.univ-lyon2.fr',
    ).length,
    0,
  );
  const raw = lyon2Events(
    card('le 17 septembre 2026', 'Forum - Campus PDA'),
    'https://www.univ-lyon2.fr',
  );
  const e = await normalizeEvent(
    raw[0],
    sources.find((s) => s.id === 'lyon2-culture')!,
    '2026-09-14T10:00:00Z',
  );
  assert.equal(e[0].start, '2026-09-17');
  assert.equal(e[0].city, 'Bron');
  assert.ok(e[0].image);
  assert.ok(e[0].categories.includes('student'));
  assert.equal(frenchDate('31 février 2026'), null);
});
void test('Rayonne rejects offsite venues and retains published Paris time', () => {
  const fixture = (place: string) =>
    `<h1>Concert</h1><div class="event-quand"><strong>samedi 19 septembre 2026</strong><div class="event-horaires">à partir de 19h</div></div><div class="event-lieu"><a>La Rayonne</a><div>${place}</div></div><div class="event-modalite">`;
  assert.equal(
    rayonneEvent(fixture('Hors-les-murs'), 'https://larayonne.org/event'),
    null,
  );
  assert.equal(
    rayonneEvent(fixture('69100 Villeurbanne'), 'https://larayonne.org/event')
      ?.startDate,
    '2026-09-19T17:00:00.000Z',
  );
});
void test('explicit refresh can recover from a future run timestamp after clock correction', () => {
  assert.equal(
    isSourceDue(
      24,
      '2026-09-14T14:00:00Z',
      new Date('2026-09-14T12:00:00Z'),
      true,
    ),
    true,
  );
  assert.equal(
    isSourceDue(
      24,
      '2026-09-14T11:59:30Z',
      new Date('2026-09-14T12:00:00Z'),
      true,
    ),
    false,
  );
});

void test('Rayonne time enrichment retains occurrence identity', async () => {
  const source = sources.find((s) => s.id === 'rayonne')!;
  const raw = {
    name: 'Concert',
    url: 'https://larayonne.org/evenement/concert/',
    startDate: '2026-09-19',
    location: {
      name: 'La Rayonne',
      address: { addressLocality: 'Villeurbanne' },
    },
  };
  const before = await normalizeEvent(raw, source, '2026-09-16T08:00:00Z');
  const after = await normalizeEvent(
    { ...raw, startDate: '2026-09-19T17:00:00.000Z' },
    source,
    '2026-09-16T09:00:00Z',
  );
  assert.equal(before[0].id, after[0].id);
  assert.equal(after[0].precision, 'datetime');
});
