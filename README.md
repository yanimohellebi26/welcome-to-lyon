# Welcome to Lyon

[![CI](https://github.com/yanimohellebi26/welcome-to-lyon/actions/workflows/ci.yml/badge.svg)](https://github.com/yanimohellebi26/welcome-to-lyon/actions/workflows/ci.yml)

A bilingual (French/English) guide for international students arriving in Lyon: which steps to take and by when, where to meet people, and what is on this week.

Live site: https://welcome-to-lyon.vercel.app (read-only, see [Public site](#public-site)).

![Home page in English: a photograph of the Rhône banks with the arrival form, then the next steps](docs/screenshots/home.png)

![Settle in page in dark theme: arrival steps by period, with the visa deadline computed from the arrival date](docs/screenshots/steps.png)

Photographs: Andrzej Otrębski ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)) and Chabe01 (CC BY-SA 4.0).

## Features

- **Arrival steps**: 21 steps from the visa to health insurance, housing aid and transport, each with its cost, papers and official page. Nationality and arrival date select the steps and compute the visa deadline. Answers stay on the device.
- **Meet people**: weekly meet-ups by day of the week, and 107 associations by theme, with those reserved for one school hidden by default.
- **Events** in both languages, day by day, with text search and filters by date, theme, organiser and price. Filters live in the URL and survive navigation.
- **Event pages** with every date, address, price, source, collection date and a link to the organiser. Unknown prices and times stay marked as unknown.
- **Saved events** without an account, `.ics` calendar export, and lists to share by link.
- **Light and dark themes**, following the system unless the reader chooses.
- **Editorial desk**, restricted to an allowlist: create, correct, hide or restore events, compare an event with its source, merge duplicates across sources and undo it, with revision checks and an audit log.
- **Collection** from ten enabled sources, with per-source cadence, bounded retries and a record of every run.

## Public site

The public version runs on Vercel from `data/snapshot.json` (events) and `data/groups.json` (associations). Both come from the public data of [LyonByNight](https://github.com/yanimohellebi26/LyonByNight), the city guide by the same author, limited to the sources whose terms allow reuse. Publisher artwork is left out. The editor, collection and report routes answer 404, nothing is stored on a server, and saved events stay on the device.

```bash
npm run snapshot                   # rebuild both files from the published guide
npm run snapshot -- ../guide/data  # or from a local copy
npm run build:public               # build the read-only site
```

A [scheduled workflow](.github/workflows/snapshot.yml) runs the import every Tuesday and Friday, tests it and commits the result.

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
| `lib/arrival/`, `lib/groups/` | Arrival steps and deadlines, meet-ups and associations |
| `demo/` | What the read-only site uses in place of the database |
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
| Home | `/en` (or `/fr`) |
| Arrival steps | `/en/student-life` |
| Meet-ups and associations | `/en/explore` |
| Events | `/en/events`, `/en/nightlife` |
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

- Rules and prices were read on official pages on the date shown under each step. They change every year: the official link prevails.
- Associations announce their meet-ups for the academic year; some stop during the holidays.
- The map, neighbourhood guides and FAQ of the [product plan](PLAN.md) are not built.
- Coverage is partial: some sources are disabled pending permission or a reliable feed. See the [source register](docs/SOURCE-REGISTER.md).
- Duplicates are suggested only when title, day, venue and city match. Other spellings are missed, and a rejected suggestion is not remembered.
- The private version's weekly collection runs on a local machine. Hosted scheduling and hosted editor sign-in are not set up.

Progress and verification notes are in [docs/PROGRESS.md](docs/PROGRESS.md) (mostly in French).

## License

The code is under the [MIT License](LICENSE). It does not cover the images and fonts, which keep their own terms: see [docs/ASSET-CREDITS.md](docs/ASSET-CREDITS.md). Event data and posters belong to their publishers.
