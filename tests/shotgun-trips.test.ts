import { isLocal } from '../lib/events/domain.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  shotgunLinks,
  validateShotgunDocument,
  shotgunFacts,
  normalizeShotgunBatch,
} from '../lib/events/shotgun.ts';
import { normalizeEvent } from '../lib/events/collector.ts';
import { esnCalendar } from '../lib/events/esn.ts';
import { parseErasmusTrip } from '../lib/events/erasmus-place.ts';
import { sources } from '../lib/events/sources.ts';
const now = '2026-09-16T12:00:00Z';
const shotgun = sources.find((s) => s.id === 'shotgun')!;
void test('browser discovery follows only Shotgun event and Lyon pagination links, and stops at checkpoints', () => {
  const result = shotgunLinks(
    '<a href="/fr/events/live">x</a><a href="https://evil.example/fr/events/x">x</a><a href="/fr/cities/lyon?page=2">next</a>',
    shotgun.url,
  );
  assert.deepEqual(result.events, ['https://shotgun.live/fr/events/live']);
  assert.equal(result.next, 'https://shotgun.live/fr/cities/lyon?page=2');
  assert.throws(() => shotgunLinks('Vercel Security Checkpoint', shotgun.url));
});
void test('browser imports only event facts, keeps real images and Erasmus category, and validates batches', async () => {
  const url = 'https://shotgun.live/fr/events/live';
  const raw = {
    '@type': 'MusicEvent',
    name: 'Erasmus party',
    url,
    startDate: '2026-10-01T20:00:00Z',
    endDate: '2026-10-02T02:00:00Z',
    image: 'https://res.cloudinary.com/shotgun/event.jpg',
    description: 'Do not copy',
    location: { name: 'Venue', address: { addressLocality: 'Lyon' } },
  };
  const facts = shotgunFacts(
    `<script type="application/ld+json">${JSON.stringify(raw)}</script>`,
    url,
  );
  assert.ok(!JSON.stringify(facts).includes('Do not copy'));
  const result = await normalizeShotgunBatch(
    { events: facts, pages: 2, truncated: false, failedDetails: [] },
    shotgun,
    now,
  );
  assert.deepEqual(result.events[0].categories, ['student', 'nightlife']);
  assert.ok(result.events[0].image);
  await assert.rejects(normalizeShotgunBatch({ events: [] }, shotgun, now));
});
void test('nonlocal trips are accepted only for explicit student trip sources', async () => {
  const esn = sources.find((s) => s.id === 'esn')!;
  const raw = esnCalendar(
    [
      {
        privacy: 0,
        title: 'CosmoTrip',
        dealUrl: '/collect/description/trip',
        start: '2026-09-19T10:00:00+02:00',
        end: '2026-09-19T19:00:00+02:00',
        description: '📍 Lac du Bourget, Chambéry',
      },
    ],
    esn.url,
  ).raw[0];
  const events = await normalizeEvent(raw, esn, now);
  assert.deepEqual(events[0].categories, ['trips', 'student']);
  assert.equal(events[0].city, 'Chambéry');
  assert.equal(
    (await normalizeEvent({ ...raw, trip: false }, esn, now)).length,
    0,
  );
  assert.equal(
    (
      await normalizeEvent(
        { ...raw, url: 'https://shotgun.live/fr/events/trip' },
        shotgun,
        now,
      )
    ).length,
    0,
  );
});
void test('Erasmus Place trips preserve return date, destination and explicit Lyon departure, not ticket price guesses', () => {
  const url = 'https://erasmusplace.com/region/lyon/voyages/trip/';
  const page =
    '<h1>Weekend</h1><div class="elementor-widget-container">Annecy – Aix-les-Bains</div><p>Date de départ : samedi 26 septembre 2026 Date de retour : dimanche 27 septembre 2026 Heure de départ : 09:00 Heure de retour : 20:00 Lieu de départ et de retour : 1 Quai Jean Moulin Prix membre : À partir de 32€</p><p>Départ de Lyon</p>';
  const trip = parseErasmusTrip(page, url)!;
  assert.equal(trip.startDate, '2026-09-26T07:00:00.000Z');
  assert.equal(trip.endDate, '2026-09-27T18:00:00.000Z');
  assert.equal(trip.departureLocation, '1 Quai Jean Moulin · Lyon');
  assert.equal(trip.location.name, 'Annecy – Aix-les-Bains');
  assert.equal(
    parseErasmusTrip(page.replace('Départ de Lyon', 'Départ de Paris'), url),
    null,
  );
  assert.equal(parseErasmusTrip(page, url.replace('/lyon/', '/lille/')), null);
});

void test('metro coverage includes Feyzin and Couzon while a Lyon source does not make Bourgoin local', () => {
  assert.equal(isLocal('Feyzin'), true);
  assert.equal(isLocal('Couzon-Au-Mont-D’or'), true);
  assert.equal(isLocal('Lyon 2e arrondissement'), true);
  assert.equal(isLocal('Bourgoin-Jallieu'), false);
});

void test('a promotional travel subtitle is not published as the destination', () => {
  const page =
    '<h1>Long Weekend Erasmus à Amsterdam</h1><div class="elementor-widget-container">Notre voyagé préféré !</div><p>Date de départ : jeudi 12 novembre 2026 Date de retour : dimanche 15 novembre 2026 Heure de départ : 09:00 Heure de retour : 20:00 Lieu de départ et de retour : Quai Jean Moulin Prix membre : 100€</p><p>Départ de Lyon</p>';
  assert.equal(
    parseErasmusTrip(
      page,
      'https://erasmusplace.com/region/lyon/voyages/amsterdam/',
    )?.destination,
    'Amsterdam',
  );
});

void test('resuming cached Shotgun facts retains their original source observation time', async () => {
  const observedAt = '2026-09-15T10:00:00Z';
  const batch = {
    events: [
      {
        name: 'Concert',
        url: 'https://shotgun.live/fr/events/concert',
        startDate: '2026-10-01T20:00:00Z',
        observedAt,
        location: { name: 'Venue', address: { addressLocality: 'Lyon' } },
      },
    ],
    pages: 1,
    truncated: true,
    failedDetails: [],
  };
  assert.equal(
    (await normalizeShotgunBatch(batch, shotgun, now)).events[0].fetchedAt,
    observedAt,
  );
  await assert.rejects(
    normalizeShotgunBatch(
      {
        ...batch,
        events: [{ ...batch.events[0], observedAt: '2099-01-01T00:00:00Z' }],
      },
      shotgun,
      now,
    ),
  );
});

void test('Chrome offline/error pages are never accepted as collected source documents', () => {
  assert.throws(
    () =>
      validateShotgunDocument(
        '<title>shotgun.live</title><div id="main-frame-error">DNS_PROBE_FINISHED_NO_INTERNET</div>',
        shotgun.url,
      ),
    /network error/,
  );
  assert.throws(
    () => validateShotgunDocument('<title>Error</title>', shotgun.url),
    /no event links/,
  );
});
