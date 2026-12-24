# Welcome to Lyon

[![CI](https://github.com/yanimohellebi26/welcome-to-lyon/actions/workflows/ci.yml/badge.svg)](https://github.com/yanimohellebi26/welcome-to-lyon/actions/workflows/ci.yml)

A bilingual (French/English) event agenda and arrival guide for international students in Lyon. It collects events from local venues, universities and student associations, stores them in one searchable catalogue, and keeps a link to the official source on every event page.

Live site: https://welcome-to-lyon.vercel.app (read-only, see [Public site](#public-site)).

![Home page in English: search form, quick filters and a panorama of Lyon](docs/screenshots/home.png)

![Nightlife page in its dark theme, with the nightlife filter applied](docs/screenshots/nightlife.png)

Panorama photo: Gregd1957, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).

## Features

- **Agenda** in both languages, with text search and filters by date, category, source and price. Filters live in the URL and survive navigation.
- **Event pages** with date, venue, source, collection date and a link to the organiser. Unknown prices and times stay marked as unknown.
- **Saved events** without an account, `.ics` calendar export, and shareable shortlists.
- **Arrival checklist** for the first week, stored on the device.
- **Editorial desk**, restricted to an allowlist: create, correct, hide or restore events, compare an event with its source, merge duplicates across sources and undo it, with revision checks and an audit log.
- **Collection** from ten enabled sources, with per-source cadence, bounded retries and a record of every run.

## Public site

The public version runs on Vercel from `data/snapshot.json`, a dated copy of the upcoming events. The editor, collection and report routes answer 404, nothing is stored on a server, and saved events stay on the device. The snapshot keeps the facts and the organiser's link. It leaves out publisher artwork and Shotgun listings, whose reuse is not authorised.

```bash
npm run snapshot        # rebuild data/snapshot.json from the local database
npm run build:public    # build the read-only site
```

Commit the new snapshot and push `main` to update the site.

## Architecture

```mermaid
flowchart LR
  S[Sources: feeds, structured data, HTML] --> C[Collector<br/>lib/events]
  B[Shotgun via local Chrome<br/>scripts/shotgun-browser.mjs] --> C
  T[Weekly systemd timer<br/>scripts/collect-weekly.mjs] -->|authenticated POST| A[/api/collect/]
  A --> C
  C --> R[Reconcile and upsert]
  R --> D[(Cloudflare D1)]
  E[Editorial desk<br/>/editor] <--> D
  D --> W[FR/EN pages and public API]
```

| Folder | Role |
|---|---|
| `app/` | Pages (`/fr`, `/en`), editorial desk and API routes |
| `lib/events/` | Source adapters, normalisation, reconciliation, queries |
| `lib/editor/` | Editor access, corrections, duplicate detection and merges |
| `db/`, `drizzle/` | Database schema and SQL migrations |
| `scripts/` | Collection, weekly scheduler, test and asset tools |
| `tests/` | Unit tests, and browser tests in `tests/e2e/` |

Stack: React 19, TypeScript, [vinext](https://www.npmjs.com/package/vinext) (the Next.js API on Vite), Tailwind CSS 4, Drizzle ORM, Cloudflare Workers and D1.

A few design choices:

- Manual corrections are locked, so the next collection cannot overwrite them. The new source version is kept for review.
- An event moved to a new date keeps its identifier when the source states the previous date, so saved links still work. Ambiguous cases are reported and left unmerged.
- Duplicates across sources are only suggested; an editor decides. A merge changes neither record: it lists the kept event, redirects links to the other one, and can be undone.

## Installation

Requires Node.js 22.13 or later.

```sh
npm ci
cp .env.example .dev.vars   # then set COLLECTOR_SECRET to a random value

# New local database only: apply the four migrations once, in order
npx wrangler d1 execute DB --local --config wrangler.local.json --file drizzle/0000_normal_ender_wiggin.sql
npx wrangler d1 execute DB --local --config wrangler.local.json --file drizzle/0001_deep_the_santerians.sql
npx wrangler d1 execute DB --local --config wrangler.local.json --file drizzle/0002_odd_mother_askani.sql
npx wrangler d1 execute DB --local --config wrangler.local.json --file drizzle/0003_event_merges.sql

npm run dev                 # http://localhost:3000
```

The catalogue starts empty. With the server running, `npm run collect` fetches the sources that are due. Shotgun also needs Google Chrome installed. No third-party API key is required. See [docs/SETUP.md](docs/SETUP.md) for details.

## Usage

| Page | Address |
|---|---|
| Home and agenda | `/en`, `/en/events` (or `/fr`) |
| Nightlife | `/en/nightlife` |
| Arrival checklist | `/en/student-life` |
| Saved events | `/en/saved` |
| Editorial desk | `/editor` ([setup](docs/EDITORIAL.md)) |

The public API follows the same filters: `GET /api/events?q=jazz&category=music&page=1`.

| Command | Purpose |
|---|---|
| `npm run collect` | Collect the sources that are due |
| `npm run collect -- --force` | Collect now, ignoring the usual cadence |
| `npm run collect:status` | Show the state of the weekly campaign |

## Tests

```sh
npm test                 # unit tests: parsers, dates, reconciliation, editor rules
npm run lint
npx tsc --noEmit
npm run build
npm run test:editorial   # builds, then runs browser tests on a disposable database
npm run test:e2e         # browser tests against a running server with collected data
```

Browser tests need Google Chrome (`COLLECTOR_CHROME` overrides its path).

## Limits

- The map, neighbourhood guides, food, housing and FAQ sections of the [product plan](PLAN.md) are not built.
- Coverage is partial: some sources are disabled pending permission or a reliable feed. See the [source register](docs/SOURCE-REGISTER.md).
- Duplicates are suggested only when title, day, venue and city match. Other spellings are missed, and a rejected suggestion is not remembered.
- Weekly collection runs on a local machine. Hosted scheduling and hosted editor sign-in are not set up.

Progress and verification notes are in [docs/PROGRESS.md](docs/PROGRESS.md) (mostly in French).

## License

The code is under the [MIT License](LICENSE). It does not cover the images and fonts, which keep their own terms: see [docs/ASSET-CREDITS.md](docs/ASSET-CREDITS.md). Event data and posters belong to their publishers.
