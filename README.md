# Welcome to Lyon

Independent bilingual student guide for Lyon, under active development. Existing LyonByNight production remains unchanged.

## Current local experience

The homepage is an internal event agenda with search, categories and pagination. Internal event details display dates, venues and source provenance before optional official booking links. The local catalogue imports Ninkasi, ESN CosmoLyon, Crous Lyon and Erasmus Place Lyon; counts change as sources refresh and dates expire. An arrival checklist is available under `/en/student-life` and `/fr/student-life`.

## Development

Requires Node.js >=22.13.0. Install with `npm ci`. Use `npm run dev` when the systemd preview service is stopped; otherwise open http://localhost:3000/en. Do not start two servers on the same port.

- `npm run build`: Worker production build.
- `npm run test`: collector/domain/cadence tests.
- `npm run test:editorial`: browser editorial journeys against a disposable local database (build included; installed Chrome required).
- `npm run collect`: collect due sources.
- `npm run collect -- --force`: manual refresh with a one-minute minimum per source.

A local daily timer at 07:17 Europe/Paris has been enabled in this workspace's current user session. This is not cloud hosting; see operations documentation for its lifecycle and stop commands.

## Documents

- `Welcome-to-Lyon-Final-Plan.md`: unchanged authoritative specification requested by the owner.
- `docs/PRODUCT.md`, `docs/FOUNDATION-AUDIT.md`, `docs/SETUP.md`: product scope, reuse audit and reproducible foundation.
- `docs/PROGRESS.md`: verified work, limitations and next actions.
- `docs/COLLECTION.md`: source controls, local timer, authentication and deployment requirements.
- `docs/SOURCE-REGISTER.md`: source coverage and expansion queue.
- `docs/ASSET-CREDITS.md`: image provenance.

This is not the complete release. Shotgun is blocked by a security checkpoint. Broader ingestion, detail enrichment, expanded editorial tools, browser QA and cloud scheduled publication remain outstanding.

## Saves and sharing
Open any event to save it locally or download its calendar entry. Saved events are at `/en/saved` or `/fr/saved`. Share shortlist creates a link containing up to 50 public event IDs; it does not share your account or other saves. Device storage and clipboard failures have visible fallbacks. These features have unit and HTTP checks; browser interaction QA is still pending.

## Editorial desk
Open http://localhost:3000/editor and sign in using the local Sites preview. Inspect collection health, correct titles/venues, hide events and review source changes. Corrections are protected from collection refreshes. See [editorial setup and limitations](docs/EDITORIAL.md). Hosted access requires a real editor allowlist.
