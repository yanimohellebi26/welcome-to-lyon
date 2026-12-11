# Welcome to Lyon — Final Product, UI/UX, Motion & Implementation Plan

**Version:** 1.0  
**Prepared:** 7 September 2026  
**Project:** welcome-to-lyon  
**Audience:** Erasmus, exchange and international students preparing for or living in Lyon  
**Creative direction:** Your semester in Lyon — a new city becoming your city.  
**Status:** Build specification; this document does not claim the new site is implemented or deployed.

## Using this document

Save this file as PLAN.md in a new workspace and give Codex CLI the starter instruction in Appendix A. Maintain docs/PROGRESS.md so implementation can continue across sessions.

This consolidated specification includes the eight requested areas, research, design concepts, motion, illustration, data collection, editorial tools, testing and launch.

- **Required:** first complete release.
- **Follow-on:** after the foundation works.
- **Candidate:** source or integration that still needs verification.
- **Research reference:** inspiration, not permission to copy.

Build an independent project. Keep the existing LyonByNight production website running. Present a tested preview before any production cutover.

## Contents

1. Product mission and scope
2. Research and positioning
3. Journeys and navigation
4. Visual identity and design exploration
5. Photography and illustration
6. Motion specification
7. Shared search, filters and maps
8. Page-by-page specification
9. Personalisation and planning
10. Content and translation
11. Data architecture
12. Collection and weekly updates
13. Editorial tools
14. Technical direction
15. Accessibility and performance
16. Implementation phases
17. Operations and handover
18. Resource library
19. Definition of done
20. Appendices: CLI prompt, progress template, test matrix

---

# 1. Product mission and scope

Build a bilingual guide that helps students settle in, discover Lyon, meet people, find current plans and make decisions within budget.

The tone should resemble a knowledgeable local friend: welcoming, culturally curious, practical, social and energetic. This is a functioning guide with real content, search, maps, filters and official links, not primarily a promotional landing page.

## Required areas

| Area | Outcome |
|---|---|
| Discover Lyon | Emblematic sights, neighbourhoods, museums, viewpoints, walks and culture |
| Eat in Lyon | Local specialities, suitable restaurants, transparent prices and review provenance |
| Bars and meeting people | Local institutions, convivial places, Irish/British/international pubs and social activities |
| This week | Erasmus, cultural, sporting, campus, music and other student-relevant events |
| Sport and outdoors | Facilities, activities, routes, costs and participation requirements |
| Support and discounts | Available services, conditions, steps and official contacts |
| Nightlife | Actual parties, clubs and dancing bars filtered by price, music, DJ, time and admission |
| Arrival and FAQ | Housing, transport, practical tasks, everyday questions and newcomer guidance |

An Erasmus hub combines relevant events, community resources and practical advice without duplicating underlying records.

Do not equate international student life exclusively with drinking. Include daytime, cultural, sporting and alcohol-free activities.

## Audience

- Preparing to arrive: housing guidance, budget, university contacts, preparation.
- First days/weeks: orientation, transport, people, language exchange, support.
- Settled student: affordable food, culture, sport, nightlife, new discoveries.
- Group organiser: shared options, voting, meeting points and practical details.

## Boundaries

- Create a separate project and deployment.
- Audit reusable functionality and data from the old repository.
- Do not assume imported information is accurate.
- Do not assign a new verification date merely because data was imported.
- Keep development fixtures separate from production.
- Never invent reviews, attendance, popularity, prices, availability, hours or events.
- Do not collect sensitive documents to provide general guidance.
- Defer in-app ticket sales, public social feeds and a large AI concierge.

# 2. Research and positioning

Observations concern public websites and descriptions, not audited private apps or data systems.

| Product | Relevant offering | Lesson |
|---|---|---|
| Citylife Madrid | Preparation, housing, settling in, culture, travel, savings and nightlife | Closest overall functional reference; organise around the newcomer-to-local journey |
| Studentfy Barcelona | Discounts, events, trips, guest lists, guides and services | Connect information to actions: register, redeem, book, directions |
| Studcasa | Exchange-student city guides, communities and experiences | Welcome people and help them find a community before arrival |
| Erasmus Barcelona / WELOVEBCN | Meetups, parties, trips, accommodation and club entry | Make upcoming activities and admission conditions prominent |
| Happy Student | Housing, health, money, transport and support | Give practical needs equal importance to entertainment |
| Studay | Student services, forums, discounts and plans | Secondary reference for broad student-service organisation |
| UniLife Dubai | Communities, events, accommodation and opportunities | Secondary city-wide discovery reference |
| The Student Life | Pre-arrival community and welcome activities | Connect preparation to participation |
| Unera Madrid guide | Erasmus life and social discovery | Understand fragmented event and community information |

Proposed differentiation: combine practical breadth, detailed trustworthy nightlife, bilingual Lyon discovery and an original visual experience. This is positioning, not proof that no competitor offers similar features.

## Existing-project issues identified

- Many unknown opening hours.
- A malformed location containing “Lyon null”.
- Collectors assigning dates or times when sources provide neither.
- Deduplication retaining old details rather than applying changes.
- A weekly workflow exists, but end-to-end fresh publication was not demonstrated.

Fix data integrity, not merely labels.

# 3. Journeys and navigation

## Primary journeys

1. **I arrived yesterday:** Home → Just arrived → First-week checklist → Transport → Erasmus activities → Save.
2. **Saturday night:** Nightlife → Saturday → House → Maximum entry price → Party details → DJs/admission → Official tickets.
3. **Meet people without partying:** Meet people → Language/sport/culture → Suitable for attending alone → Requirements → Register.
4. **Local meal within budget:** Eat → Specialities → Budget → Dietary information → Menu/reviews → Directions/reservation.
5. **Practical help:** Student life → Topic → Conditions/documents → Official service.
6. **Plan with friends:** Save → Shortlist → Share → Vote → Meeting point/calendar.

No account is required for browsing, filtering or practical information.

## Navigation

Mobile: **Home · Explore · This week · Student life · Saved**

Desktop may additionally expose Nightlife and Erasmus.

Explore contains places, food, culture, bars, nightlife, sport and neighbourhoods. Student life contains arrival, housing, support and FAQ.

“Free”, “Meet people” and “Just arrived” are useful cross-category entry points.

## Routes

| Route | Purpose |
|---|---|
| /en, /fr | Home |
| /{locale}/explore | Unified discovery |
| /{locale}/discover | Sights/culture |
| /{locale}/eat | Restaurants/food |
| /{locale}/bars | Bars/social places |
| /{locale}/nightlife | Parties/clubs/dancing bars |
| /{locale}/events | Agenda |
| /{locale}/erasmus | International hub |
| /{locale}/sport | Sport/outdoors |
| /{locale}/student-life | Practical hub |
| /{locale}/student-life/arrival | Checklist |
| /{locale}/student-life/support | Assistance/discounts |
| /{locale}/student-life/housing | Housing guidance |
| /{locale}/faq | Questions |
| /{locale}/places/{slug} | Place |
| /{locale}/events/{slug} | Event |
| /{locale}/neighbourhoods/{slug} | Neighbourhood |
| /{locale}/saved | Saved content |
| /{locale}/plans/{id} | Shared plan |
| /admin | Protected editor |

Use stable slugs and translated visible text. Switching language preserves equivalent pages and filters. The map is a view of results, such as ?view=map, rather than a disconnected catalogue.

# 4. Visual identity and design exploration

## Creative thesis

**Your semester in Lyon: a new city becoming your city.**

Create a contemporary travel journal with cultural-magazine typography and festival energy in nightlife. Use student magazines, postcards, cultural programmes, notebooks, event posters and genuine Lyon photography as a coherent vocabulary.

## Required exploration

1. Create an annotated reference board with roughly 8–12 purposeful references.
2. Group by typography, layout, photography, illustration, interaction and motion.
3. Record source URL and exact lesson.
4. Develop two bounded concepts:
   - A: contemporary travel journal.
   - B: cultural magazine with festival energy.
5. Compare using identical content.
6. Show homepage, event listing and mobile event detail.
7. Recommend one based on brand fit, clarity, usability and mobile performance.
8. Present for feedback; if no preference is provided, proceed with the documented travel-journal/cultural-magazine default.
9. Document selected rules before extending the full site.

Do not build two complete products or reproduce reference sites. Paid prompts and visible images are not automatically reusable.

## Three coordinated treatments

**Daytime:** bright surfaces, deep blue text, cobalt actions, restrained yellow/coral accents, real photography, selected postcard compositions and numbered routes.

**Nightlife:** deep navy, lilac/warm accents, larger artwork and date typography, clear lineups, more expressive transitions.

**Practical:** calm layout, short explanations, numbered steps, official sources, little decorative motion.

Share typography, spacing, navigation and controls. Respect explicit theme preference; do not repeatedly override it.

## Starting tokens

| Role | Colour |
|---|---|
| Main text | #14213D |
| Primary action | #3155E7 |
| Background | #F7F9FC |
| Card | #FFFFFF |
| Discovery | #F2C94C |
| Social | #E75A70 |
| Sport | #17866B |
| Nightlife background | #101426 |
| Nightlife accent | #B49AFF |

Check actual contrast. Decorative accents are not automatically suitable for small text.

Typography:
- At most two main families.
- Expressive display face plus readable sans-serif.
- French accents and required characters.
- Body around 16–18px; regular metadata around 14px.
- Essential prices/times remain prominent.
- Tabular numerals.
- Test long French labels and 200% enlargement.

Layout:
- Desktop width around 1200–1320px.
- Consistent spacing scale, e.g. 4/8/12/16/24/32/48/64px.
- Restrained 12–18px card corners.
- Predictable image ratios.
- Editorial asymmetry on discovery pages; stable density on results.
- Do not repeat one three-card layout everywhere.

Avoid generic dashboard chrome, oversized hero sections, excessive glass/gradients, emoji as primary icons, fake popularity and ornamental passport interfaces that impede navigation.

# 5. Photography and illustration

## Core asset family

| Asset | Purpose |
|---|---|
| Lyon illustration | Recognisable city welcome/orientation |
| Student-life scenes | Arrival, studying, exploring, friendship and participation |
| Neighbourhood artwork | Local editorial identity |
| Small motifs | Tickets, notebooks, bicycles, cameras, cultural details |
| Empty states | Considered no-results and saved-list experiences |

Start with a small coherent set. Keep palette, line weight, texture, perspective and character proportions consistent. Avoid stereotypes.

## Asset standards

- Actual venues/events use factual photography or official artwork.
- Never present generated imagery as documentary evidence.
- Label illustration if confusion is possible.
- Accurate maps handle navigation; illustrated maps can introduce an area.
- Track creator, URL, permission/license, credit and usage.
- Pinterest discovery is not permission to reuse.
- Use responsive variants and reserve dimensions.
- Add useful alternative text; mark purely decorative assets appropriately.
- Keep essential labels and information as HTML rather than baked into artwork.

For each asset brief specify purpose, subject, factual constraints, style, palette, composition, crop, mobile/desktop use, dimensions, format and review status.

Use image-generation tools for appropriate bitmap artwork when available. Use code-native graphics for functional diagrams and simple UI geometry. Do not assume a coding model alone can output image assets without suitable tools.

# 6. Motion specification

Motion must establish personality, preserve context or confirm an action. Content remains accessible when animation is disabled or unavailable.

| Interaction | Motion | Purpose |
|---|---|---|
| Home arrival | Short heading/photo/action sequence | Identity without a loading gate |
| Explore to nightlife | Surface/colour transition | Atmosphere change |
| Card to detail | Shared-image expansion where practical | Context |
| Filter update | Brief result transition, stable controls | Understand change |
| Map selection | Marker/card highlighting together | Connect geography |
| Save | Small confirmation | Success feedback |
| Checklist | Checkmark/progress update | Visible progress |
| Itinerary | Selected stop/route highlight | Exploration |
| Lineup | Restrained introduction | Energy without hiding facts |

Starting timing: feedback 120–200ms; drawers/cards 200–350ms; larger transitions 400–650ms. Tune in the browser.

Constraints:
- Prefer transform/opacity where suitable.
- Stable layout.
- Cancel superseded transitions.
- Do not stagger dozens of cards.
- Stop offscreen motion.
- No continuous animation behind schedules/prices.
- No mandatory intro, custom cursor, background sound or scroll hijacking.
- No heavy 3D solely for decoration.
- Lazy-load substantial effects.
- Respect reduced motion with equal functionality.
- No flashing/strobing.
- Touch and keyboard equivalents for hover.
- Do not animate the whole page for a local state change.

Required prototype: Search → Filter → Event → Save → Return. Test mobile/desktop, FR/EN, errors, reduced motion, rapid inputs and back navigation.

# 7. Shared search, filters and maps

## Components

Build accessible reusable navigation, buttons, chips, badges, search/suggestions, filter bar/sheet, cards, ticket summary, source/freshness line, loading/error/empty states, map toggle, saves, reporting, FAQ disclosures, calendar export and date headers.

Use proven accessible primitives where available.

## Search/filter behaviour

Search names, titles, DJs, organisers, neighbourhoods, categories and relevant keywords. Handle accents and bilingual vocabulary without altering official names.

- URL-persisted filters.
- Removable chips, counts and clear-all.
- Restore scroll/selection/context on return.
- No silent constraint relaxation.
- Specific recovery suggestions for no results.
- Server-side validation.
- Consistent frontend/server semantics.
- Separate event and place filters.

Unknown price is not free. Unknown hours are not open. Unknown accessibility or language support must not satisfy positive filters. Explicit “include unknown” controls can be offered.

## Responsive behaviour

Mobile: search and key chips at top, full-height filter sheet, apply/result count, visible map/list switch, safe areas, no hover-only essentials.

Desktop: suitable sidebar or compact bar, list/grid/map where useful, synchronised selection and keyboard access.

Ask for location only after “Near me”. Offer neighbourhood/address input. Denial must not break discovery. Label straight-line distance and estimates appropriately; use official/provider journey links when live routing is unavailable.

# 8. Page-by-page specification

## 8.1 Home

First viewport: brand/language, short welcome, search, Tonight / This weekend / Free / Meet people / Just arrived, beginning of useful results.

Order:
1. This week.
2. Arrival checklist preview.
3. Meet people.
4. Discover categories.
5. Student-budget ideas.
6. Neighbourhood introduction.

Use a compact photographic composition secondary to actions. Missing events produce honest empty states and verified organiser links, never fictional alternatives.

## 8.2 Discover Lyon

Include sights, museums, viewpoints, parks, riverside walks, neighbourhoods, indoor/rainy-day and free options.

Filters: admission cost, neighbourhood, duration, indoor/outdoor, sourced accessibility, category.

Details: why visit, address/map, editorial duration estimate, published admission/concessions, hours/exceptions, source/check date, nearby places.

Walks show ordered stops and estimated duration; do not represent estimates as live measurements.

## 8.3 Food

Combine local food culture with practical restaurant search. Cover bouchons, specialities, affordable meals, vegetarian options, markets and food halls.

Filters: meal budget, cuisine, specialities, published dietary choices, neighbourhood, service period, reservation, licensed review data.

Separate main-course, set-menu, lunch-offer and total-meal estimates. A cheap main course does not prove a complete meal is within budget.

Ratings show source, scale, count and retrieval date. If access is unavailable, link to external reviews and label editorial choices. Do not promise allergen safety from vague descriptions.

## 8.4 Bars

Organise by purpose: local institutions, Irish/British/international pubs, language exchange, conversation, games/quizzes, live music, cocktails, beer, terraces and dancing.

Show published drink prices, happy-hour conditions, atmosphere, recurring activities versus confirmed dated events, address, hours and links.

Explain “local favourite”. Do not infer international/English-speaking status solely from a name.

## 8.5 Nightlife

Tabs: **Parties & events** and **Clubs & dancing bars**. Default to upcoming parties.

Filters:
- Date/range.
- Maximum entry price.
- Genre and DJ.
- Venue/neighbourhood.
- Start/end/open-at.
- Published dress code.
- Age restrictions.
- Conditional free entry.
- Ticket status.
- Erasmus/student offers.

Details: title/date, venue/organiser, lineup/genres, doors/start/end/last entry, ticket tiers/fees, membership, dress/ID requirements, official tickets, status, source/check time, journey home and correction report.

Unknown dress code: “Not specified by the organiser.”

Separate early-bird, standard, door, student, member and conditional-free offers. A sold-out cheap tier does not satisfy a budget filter. Show conditions beside prices. Distinguish unconditional from conditional budget matches.

## 8.6 Agenda and time semantics

Include Erasmus, parties, concerts, culture, exhibitions, theatre/comedy, sport, campus, workshops and language exchange.

Multiple categories/audiences allowed: an Erasmus football tournament is both.

Periods: Tonight, Tomorrow, This week, This weekend, custom dates. Chronological groups default on mobile; calendar secondary.

Use Europe/Paris consistently. Define labels explicitly:
- “This week”: current Monday–Sunday calendar week.
- “Next 7 days”: rolling interval if offered.
- Suggested Tonight window: 18:00–06:00, with ongoing events discoverable after midnight.
- Daytime events remain accessible through Today/date filters.

Friday 23:00–Saturday 05:00 belongs to Friday's evening programme and remains discoverable while ongoing. Event hours never overwrite regular venue hours.

Exhibitions retain date ranges. Recurrence needs real schedules and exception handling, not invented daily occurrences.

Calendar export preserves date precision, timezone, location and source.

## 8.7 Erasmus

This week's organiser-filtered events, language exchange, buddy programmes, trips, welcome activities, sport/culture, membership, ESNcard information, official communities, first-week guide and suitable-for-solo editorial choices.

Keep ESN, Erasmus Place and Erasmus Party separate. Do not imply affiliation. Identify Erasmus Party's exact official Lyon presence before collecting.

Solo-friendly labels explain the reason rather than promise attendance or friendship.

## 8.8 Sport

University services, pools, courts, running, climbing, yoga/fitness, dance, clubs and outdoor activities.

Filters: sport, facility/activity, cost, student price, indoor/outdoor, equipment, booking, beginner suitability, location.

Show official schedules and restrictions such as university membership or rental.

## 8.9 Student life/arrival

Stages: before arrival, first 48 hours, first week, first month.

Topics: housing, university/international office, transport, connectivity, banking guidance, healthcare, insurance, applicable administration, meeting people.

Local checklist progress without sign-in. Explain device-local storage. Do not assume nationality, immigration status or benefit eligibility.

## 8.10 Support/discounts

Each record: service, possible audience, conditions, documents, steps, deadlines, official source, editorial review date, contact/appointment.

Do not promise automatic eligibility. Link to official assessment.

## 8.11 Housing/FAQ

Sourced guidance and scam-awareness, not an unmoderated rental marketplace.

Searchable answers about transport, neighbourhoods, housing, people, discounts, booking, admission and everyday French. Link to deeper guides.

## 8.12 Neighbourhoods

Character, reasons to visit, accurate map, representative places, food/culture, relevant events, optional short walk and transport. Avoid unsupported safety rankings or stereotypes.

# 9. Personalisation and planning

Required:
- Anonymous local saves.
- Separate places/events.
- Expired/cancelled status retained.
- Calendar export.
- Public detail sharing.
- Simple shareable shortlist.
- Optional interests/budget/neighbourhood with skip.

Follow-on accounts: cross-device sync, persistent private plans, group voting and opt-in digest.

Plans may include title, items, notes, meeting point, order and votes. Use private/unlisted defaults; enforce access server-side. Unlisted links are shareable secrets, not authenticated privacy.

Never expose creator email or unrelated saves. Browsing and official links remain account-free. Digests require explicit opt-in and unsubscribe.


# 10. Content, translation and recommendations

- Complete FR/EN across core journeys, errors, forms and empty states.
- Preserve names, addresses, numbers and official conditions.
- Translation cannot add facts or remove uncertainty.
- Keep source evidence available to editors where permitted.
- Distinguish facts, editorial estimates, recommendations and community reports.
- Explain curated labels and rating provenance.
- Rank by relevance, dates, filters and data quality.
- Do not call highest-rated places “trending” without evidence.
- Disclose sponsorship if introduced; do not silently mix paid and editorial ranking.
- Practical guides require editorial review, not only a last-fetch date.
- Reporting is reachable from place, event and guide details.
- Events no longer current should retain meaningful detail URLs rather than abruptly becoming broken links.

# 11. Data architecture

## Entities

| Entity | Role |
|---|---|
| places | Physical locations |
| place_categories | Multiple classifications |
| opening_hours | Regular local schedules |
| opening_exceptions | Special hours/closures |
| events | Events, occurrences and ranges |
| organizers | Organisers |
| artists / event_artists | Performers and lineups |
| ticket_offers | Price, conditions and availability |
| sources | Registered sources |
| source_records | External IDs and evidence |
| ingestion_runs | Collection outcomes |
| review_queue | Uncertain/conflicting records |
| guides | Editorial content |
| support_programs | Assistance/discounts |
| translations | Localised content |
| saved_items | Account saves |
| plans / plan_items | Planning |
| reports | Corrections |
| audit_log | Editorial/publication history |

## Modelling rules

- Venues, events and organisers are distinct.
- Multiple sources, audiences and genres.
- Stable IDs, not title-only identity.
- Unknown values use null.
- Money: integer minor units plus currency.
- Preserve date-only precision.
- Precise times retain Europe/Paris context and appropriate UTC storage.
- Explicit date precision and event date ranges.
- Venue schedules remain separate from event times.
- Recurrence includes occurrence identity and exceptions.
- Cancellation, postponement and ticket availability are distinct.
- Store first collected, last fetched, last changed and last editorially verified separately.
- Critical fields retain source provenance.
- A fetch does not verify every fact.
- Publication states: draft, review, published, archived.
- Audit merges and manual corrections.

## Minimum event publication requirements

- Meaningful title.
- Supported real date/range.
- Identifiable venue/location or explicitly online event.
- Source link.
- Correct geographic scope.
- No unresolved critical conflict.
- Approval according to source trust policy.

A precise start time is not mandatory when legitimately unpublished. Show “Time not announced.”

## Public retrieval

- Server-side query validation and pagination.
- Shared filter semantics.
- Cache stable guides appropriately.
- Invalidate event data after updates.
- Prove scheduled collection reaches the published source.
- Avoid permanent caches that hide successful updates.
- If using static JSON, document and test rebuild/redeployment.
- Never send privileged keys or the entire catalogue to the browser.

# 12. Collection, validation and weekly updates

## Source register and coverage

For each source record: name, official URL, type, geography, associated venues/organisers, method, allowed frequency, last attempt, last HTTP success, last extraction success, result count, health and limitations.

Maintain club/dancing-bar coverage states:
1. Venue identified.
2. Official calendar found.
3. Adapter implemented.
4. Adapter validated.
5. Recent successful run.
6. Manual-only.
7. Missing or blocked.

“All clubs” is a measured coverage objective, not a guarantee from unattended scraping.

## Priority of methods

1. Official API/feed.
2. Official calendar export.
3. Structured event metadata.
4. Source-specific public-page extraction where permitted.
5. Organiser submissions.
6. Manual editorial entry.

Verify platform APIs and terms before assuming access. Do not bypass login, CAPTCHA, paywall or collection restrictions.

## Pipeline

Fetch → Extract → Normalise → Validate → Match → Deduplicate → Compare changes → Publish/review → Report health.

Requirements:
- Timeouts, bounded retries, backoff.
- Per-source rate limits.
- Idempotent writes.
- Adapter fixtures/regression tests.
- Strict parsing; never execute imported scripts.
- Safe link/redirect handling.
- Imported markup sanitisation.
- Geographic checks.
- Structured errors/metrics.
- Request/document-size limits.
- Destination controls to prevent submitted URLs reaching internal services.
- Transactional updates or an equivalent strategy preventing half-published data.

## Forbidden shortcuts

- No fallback to today's date.
- No fabricated default hour.
- No missing price converted to free.
- No national news treated as a Lyon event merely for mentioning Erasmus.
- No geography trust based only on a URL category.
- No deletion after one empty run.
- HTTP 200 is not extraction success.
- No publication of unrelated content after a source changes.
- No copying descriptions/images beyond permitted usage.
- No overwriting manually locked corrections without review.

Research caution: an Erasmus Place event under a Lyon URL named a venue elsewhere. A Le Sucre agenda retrieval returned unrelated content despite relevant search snippets. Revalidate event locations and source legitimacy; search results alone are insufficient.

## Deduplication and corrections

Prefer official external IDs. Across sources compare title, venue, organiser, date/time and canonical URL.

Do not merge same-name recurring nights or multiple sessions. Queue uncertainty.

Update changed time, price, lineup and cancellation in the existing record. Preserve provenance/history. Prefer authoritative organiser evidence over stale secondary listings, but review unresolved contradictions.

A disappeared listing is not automatically a cancellation. Preserve evidence and review according to source behaviour.

## Cadence

- Weekly full refresh.
- Daily checks of near-term events.
- More frequent checks close to an event where permitted and justified.
- Automatic removal from upcoming recommendations after the relevant end.
- Archived details for saved records.
- Stale flags when sources fail.
- Different thresholds for volatile tickets versus stable place descriptions.
- Periodic editorial review of student support, plus review on detected changes.

Use a server-side scheduler, not a visitor's browser. Configure retry/alerts and prove a scheduled run updates the public experience.

## Initial integrations

Start with one verified Erasmus organiser, one nightlife source and one cultural source, plus official practical resources through editorial workflow. Expand after update, duplicate and failure cases work.

Do not reactivate every old collector blindly.

# 13. Editorial tools

Provide protected tools to:
- Edit places and guides.
- Review/publish events.
- Compare sources and old/new values.
- Merge/reject duplicates.
- Correct venue associations.
- Review translations.
- Monitor source health.
- Handle reports.
- Preview publication.
- Inspect audit history.
- Disable a malfunctioning source.

Roles: administrator and editor; restricted organiser accounts are follow-on.

Enforce access in server/database policies where appropriate. Test that public visitors cannot read drafts or invoke editor actions. Rate-limit reporting/submission endpoints.

# 14. Technical direction

## Suggested stack

A familiar default:
- TypeScript.
- Next.js/React.
- Accessible shared components.
- PostgreSQL, potentially Supabase.
- Optional authentication.
- Replaceable map integration.
- Separate scheduled ingestion.
- Suitable storage for approved media.

Verify supported versions and compatibility in official docs before installing. Pin dependencies and commit the lockfile.

If the execution environment requires another hosting framework, preserve requirements using compatible equivalents. Do not replace the old production project merely to scaffold the new one.

## Suggested structure

    welcome-to-lyon/
      app/
      components/
        ui/
        navigation/
        search/
        places/
        events/
        student-life/
        plans/
      lib/
        data/
        filters/
        dates/
        pricing/
        sources/
        auth/
        i18n/
      ingestion/
        adapters/
        validation/
        normalization/
        matching/
        fixtures/
      content/guides/
      database/
        migrations/
        seeds/
      tests/
        unit/
        integration/
        e2e/
      docs/
        PRODUCT.md
        DESIGN.md
        MOTION.md
        ASSETS.md
        SOURCES.md
        OPERATIONS.md
        PROGRESS.md

Adapt without unnecessary layers.

## Workflow

- Read applicable repository instructions.
- Establish reproducible setup.
- Decide routine details autonomously.
- Keep progress current.
- Build one vertical slice early.
- Isolate fixtures; prevent production seeding.
- Meaningful tests for time, price, data and access control.
- Browser inspection for visual acceptance.
- Fix observed defects.
- Document credentials/blockers without exposing secrets.
- Do not claim a mocked feature or untested schedule is operational.

# 15. Accessibility, performance and quality

## Accessibility

Target WCAG 2.2 AA as a design/testing objective:
- Semantic structure.
- Keyboard navigation and visible focus.
- Accessible names and form errors.
- Dialog focus management/return.
- Contrast checks.
- Comfortable touch targets around 44px where practical.
- Reduced-motion equivalent.
- Useful alt text.
- No colour-only status.
- 200% zoom/text enlargement.
- Accessible map alternative.
- Readable translations.
- No hover-only essential information.

Automated checks alone do not establish certification.

## Performance

- Responsive images and reserved dimensions.
- Lazy maps.
- Pagination.
- Avoid redundant animation libraries.
- No autoplay video by default.
- Stable loading layouts.
- Measure under mobile conditions.
- Suggested field targets when measurable: LCP ≤2.5s, INP ≤200ms, CLS ≤0.1.
- Record conditions and limitations rather than claiming targets without measurement.
- Responsive motion during navigation/filtering.
- Graceful fallback for map, image and service failure.

## Quality scorecard

For each major page assess:
1. Brand fit.
2. Immediate usefulness.
3. Information hierarchy.
4. Mobile readability.
5. Motion purpose.
6. Accessibility.
7. Performance.
8. Source transparency.
9. Empty/error states.
10. Language consistency.

An impressive hero cannot compensate for unreliable facts or unusable filters.

# 16. Implementation phases and acceptance gates

## Phase 1 — Foundation

Tasks:
1. Create independent project.
2. Audit reusable data/assets.
3. Record stack decision.
4. Environment examples.
5. Formatting, type checking and tests.
6. Progress/product documents.

Gate: local startup works; no secrets committed; old site unaffected; reproducible setup.

## Phase 2 — Reference board and concepts

Tasks:
1. Revisit resource library.
2. Annotate references.
3. Build two bounded concepts using identical content.
4. Compare home, listing and mobile detail.
5. Recommend one direction.

Gate: source links and lessons recorded; limitations visible; concepts fit Erasmus/discovery/culture; no copied assets or fake live data; direction selected or documented default used.

## Phase 3 — Design system and assets

Tasks:
1. Tokens/typography/layout.
2. Shared controls and states.
3. Day/night/practical treatments.
4. Core illustration style.
5. Genuine photography with provenance.
6. Responsive variants.

Gate: consistent vocabulary; keyboard/mobile controls; legitimate imagery; useful first screen.

## Phase 4 — Vertical slice and motion prototype

Build Search → Filter → Event → Official tickets → Save → Back.

Include server retrieval, both languages, error/empty states and an end-to-end test.

Gate: full journey works; motion inspected on mobile/desktop; reduced motion works; genuine data or honest empty state; filters survive navigation.

## Phase 5 — Database and editorial foundation

Tasks:
1. Migrations/models.
2. Publication states.
3. Editorial CRUD.
4. Evidence/provenance.
5. Audit history.
6. Translation management.

Gate: editors can publish without code; drafts private; key facts sourced.

## Phase 6 — Collection and scheduling

Tasks:
1. Verify initial organiser/nightlife/culture sources.
2. Adapters and regression fixtures.
3. Geography checks.
4. Duplicates and updates.
5. Health reporting.
6. Scheduler and real run.

Gate: no duplicates on rerun; changes apply; unknown stays unknown; failures visible; scheduled data reaches the public path.

## Phase 7 — Complete required areas

Build Discover, Food, Bars, Agenda, Sport, Support, Nightlife, Arrival/FAQ, Erasmus and Neighbourhoods. Add category-specific filtering and sourced content.

Gate: routes work bilingually; no dead buttons; meaningful content or actionable empty states; no mandatory section reduced to “coming soon”.

## Phase 8 — Maps, saves and plans

Tasks:
1. Map/list continuity.
2. Local saves.
3. Calendar export.
4. Shortlist sharing.
5. Optional sync when access permits.

Gate: location permission optional; calendar dates correct; privacy enforced; expired saves understandable.

## Phase 9 — Content review and visual refinement

Tasks:
1. Audit imports.
2. Verify official links.
3. Image/translation review.
4. Price/rating provenance.
5. Full mobile/desktop journeys.
6. Refine observed visual defects.

Gate: no falsely fresh imports; no fabricated claims; gaps documented; consistency beyond homepage.

## Phase 10 — Launch preparation

Tasks:
1. Test matrix.
2. Production build.
3. Preview deployment.
4. Deployed scheduler/cache verification.
5. Backups/alerts/rollback.
6. Metadata, sitemap, canonicals and hreflang.
7. Old URL redirect plan.
8. Operating documentation.

Gate: usable preview; refresh demonstrated; critical defects resolved; external blockers identified; production cutover only after owner authorisation.

# 17. Operations and handover

## Weekly routine

- Failed-source review.
- Upcoming Erasmus/nightlife coverage.
- Resolve conflicts/duplicates.
- User reports.
- Conditional-price checks.
- Next-week editorial selection.

## Periodic routine

- Practical-support conditions.
- Source legitimacy/terms.
- Image rights/broken links.
- Venue/restaurant freshness.
- Club coverage gaps.
- Language parity.

## Costs and external services

Document hosting, database, maps, images, email and ingestion requirements. Verify prices before choosing paid services. Do not buy subscriptions or send notifications silently.

## Launch/rollback

- Keep old production until replacement is ready.
- Present preview.
- Confirm domains, redirects and rollback.
- Separate staging and production data/secrets.
- Monitor jobs and errors.
- Back up data and test restoration.
- Provide a source-disable switch.

## Handover deliverables

1. Working preview.
2. Feature checklist.
3. Source register/health.
4. Coverage gaps.
5. Setup/deployment instructions.
6. Environment variables.
7. Scheduler evidence.
8. Test results/limitations.
9. Editorial guide.
10. Asset credits.
11. Backup/rollback.
12. Remaining credentials/decisions.


# 18. Resource and inspiration library

**Research baseline:** 7 September 2026. Recheck before implementation.

Status:
- **Reviewed:** public page/description opened and read.
- **Gallery inspected:** gallery presentation viewed; not a complete demo audit.
- **Discovered:** found through search; deeper review required.
- **Candidate:** potential factual source; access/adapter not validated.
- **Caution:** conflicting, redirected or unrelated content observed.
- **Documentation:** consult current official guidance during implementation.

## 18.1 Existing project

- [Current LyonByNight](https://barslyon.vercel.app/fr) — reviewed homepage.
- [LyonByNight repository](https://github.com/yanimohellebi26/LyonByNight) — inspected for reuse and data issues.

Preserve the existing deployment. Reuse only audited data/logic.

## 18.2 Product benchmarks

| Resource | Status | Use |
|---|---|---|
| [Citylife Madrid](https://www.citylifemadrid.com/) | Reviewed | Closest complete functional benchmark |
| [Studentfy Barcelona FAQ](https://www.studentfy.com/barcelona/faq) | Reviewed | Discounts, practical actions and events |
| [Studcasa](https://www.studcasa.com/) | Reviewed | Exchange-student community and city guides |
| [Erasmus Barcelona / WELOVEBCN](https://www.erasmusbarcelona.org/?lang=en) | Reviewed | Social events and admission conditions |
| [Happy Student](https://happystudent.app/) | Reviewed | Practical support organisation |
| [Studay](https://www.studay.es/en) | Discovered | Secondary student-service reference |
| [UniLife Dubai](https://unilife.ae/) | Discovered | City-wide student platform |
| [The Student Life](https://jointhestudentlife.com/) | Discovered | Pre-arrival community |
| [Unera: Erasmus Madrid](https://unera.app/erasmus-madrid) | Discovered | Social-discovery problem framing |
| [BCN Erasmus](https://bcnerasmus.com/) | Discovered | Newcomer-content reference |
| [Erasmus Madrid](https://erasmusmadrid.org/) | Discovered | Additional student-life reference |

Public descriptions do not prove current service quality. Do not copy promotional statistics, reviews or affiliation claims.

## 18.3 MotionSites

- [MotionSites gallery](https://motionsites.ai/) — public gallery and Travel category inspected.
- [Animated backgrounds](https://motionsites.ai/backgrounds) — navigation resource; not audited.
- [Academy](https://motionsites.ai/academy) — navigation resource; not audited.
- [MotionSites MCP](https://motionsites.ai/mcp) — discovered; optional capability to investigate, not a required integration.
- [Design Rocket](https://designrocket.io/) — linked educational resource; not audited or purchased.

Travel examples identified:
- Mostar Guide.
- Travel Journal.
- Places Organizer.
- Place Saver.
- AI Trip Planner.
- Wanderful Hero.
- Frostbound.
- Mountain Retreat.
- Travel Explorer.

Aetheris Voyage appeared in the initial gallery information. No stable individual URLs were verified, so locate these by title through the gallery rather than inventing links.

Lessons to study:
- Strong photography.
- Confident hierarchy.
- Carefully framed imagery.
- Layering/depth.
- Consistent atmosphere.
- Context-preserving transitions.

Limitations: several embedded media previews did not play. Some prompts were locked. No claim is made that every animation or implementation was inspected.

Use original compositions and assets. Do not copy a locked prompt or imply a paid resource was acquired.

## 18.4 Pinterest moodboard starting points

Pinterest redirected an attempted pin and required login for further exploration. These were discovered publicly; their complete visual contents were not reviewed.

### Editorial and travel

- [Travel journal / editorial layout board](https://ro.pinterest.com/roxanaulici/travel-journal/)
- [Travel Journal — Design](https://za.pinterest.com/peacock96/travel-journal-design/)
- [Travel journal theme](https://au.pinterest.com/at9036565/travel-journal-theme/)
- [Travel journal / magazine layout](https://ca.pinterest.com/esthernzh/travel-journal/)
- [Trip Travel Website Design](https://www.pinterest.com/pin/trip-travel-website-design--462604192981041045/)
- [Creative travel website design](https://www.pinterest.com/pin/design-of-travel-website-tourism-web-design-creative--104497653839430731/)
- [Modern travel agency landing page](https://in.pinterest.com/pin/607986018479448682/)
- [Travel Landing Page / Website](https://in.pinterest.com/pin/travel-landing-page-website--368661919514300302/)
- [Travel agency landing page reference](https://id.pinterest.com/pin/602849100157255304/)
- [Travel web layout reference](https://in.pinterest.com/pin/822188475756815959/)

### Festivals and nightlife

- [Festival website / graphic design](https://au.pinterest.com/marjulia2002/festival-website/)
- [Festival website design board](https://in.pinterest.com/jamescoull240/festival-website-design/)
- [Music Festival Website board](https://au.pinterest.com/17boatc/music-festival-website/)
- [Festival website landing page](https://in.pinterest.com/pin/festival-website-landing-page--590956782369354721/)
- [Festival website / poster references](https://au.pinterest.com/suanu8/festival-website/)

Suggested phrases:
- contemporary travel journal website
- Erasmus student visual identity
- cultural magazine web design
- music festival website typography
- city guide mobile interaction
- illustrated city guide
- editorial travel photography layout

Organise the board into:
1. Study abroad/travel journals.
2. Contemporary cultural magazines.
3. Festival posters.
4. Useful travel products.

For every selected reference record the exact lesson and intended component. Pinterest images are inspiration, not a licensed asset collection.

## 18.5 Erasmus and international-student sources

| Resource | Status/use |
|---|---|
| [ESN CosmoLyon official links](https://linktr.ee/cosmolyon) | Reviewed; official agenda/community/membership starting point |
| [ESN CosmoLyon](https://www.esnlyon.org/) | Candidate organiser source |
| [ESN agenda used by old collector](https://www.esnlyon.org/page/2334789-nos-evenements) | Candidate; verify current URL and extraction |
| [Erasmus Place Lyon](https://erasmusplace.com/en/nord/lyon/events/) | Reviewed; validate each event's actual location |
| [Study in France: ESN CosmoLyon](https://www.studyinfrance.org/our-community/student-associations/esn-cosmolyon) | Discovered; buddy/community context |
| [Lyon Campus: international students](https://www.lyoncampus.com/etudier/etudiants-internationaux) | Official candidate identified in research |
| [Students Welcome Desk](https://www.universite-lyon.fr/nos-domaines-d-action/accueil-des-publics-internationaux/accueillir-les-etudiants-internationaux-students-welcome-desk--383528.kjsp) | Reviewed official information; refresh dates/hours |
| [University international contacts](https://www.universite-lyon.fr/nos-domaines-d-action/accueil-des-publics-internationaux/contacts-des-services-relations-internationales-dans-les-etablissements-br-du-site-lyon-saint-etienne-383564.kjsp) | Official contacts candidate |
| [Crous Lyon: 2025 Welcome Desk article](https://www.crous-lyon.fr/2025/09/15/students-welcome-desk-le-dispositif-daccueil-des-etudiants-internationaux-de-lacademie-de-lyon/) | Historical reference; not current schedule evidence |

**Erasmus Party:** exact official Lyon account/site remains unresolved. Identify before claiming integration.

Do not scrape private student groups or collect member information. Use official public community links.

## 18.6 Lyon food, culture and nightlife

- [Visiter Lyon: all events](https://www.visiterlyon.com/sortir/l-agenda/tous-les-evenements) — candidate calendar referenced by existing collector; adapter not validated.
- [Lyon specialities](https://en.visiterlyon.com/taste-the-finest/bons-plans/lyon-s-specialities) — official tourism food reference.
- [Restaurants and gastronomy](https://en.visiterlyon.com/taste-the-finest/restaurants-and-gastronomy) — candidate directory.
- [Joseph Viola / Daniel et Denise](https://www.visiterlyon.com/se-regaler/portraits-de-chefs/joseph-viola-daniel-et-denise) — food-culture reference.
- [Faire un mâchon à Lyon](https://www.visiterlyon.com/se-regaler/bons-plans/faire-un-machon-a-lyon) — local food-culture reference.
- [Restaurants on Monday](https://www.visiterlyon.com/se-regaler/bons-plans/ou-manger-le-lundi-a-lyon) — contextual reference; recheck opening details.
- [Le Sucre agenda](https://le-sucre.eu/agenda/) — **caution:** relevant search snippets but opened content was unrelated gambling material. Do not enable blindly.
- [Le Sucre archive](https://le-sucre.eu/agenda-archives/) — search-discovered; historical events are not upcoming.

The old collector referenced Lyon city, museums, universities, Petit Bulletin and ticket platforms. Treat them as discovery targets, not validated adapters. Recheck each official origin and available extraction method.

For student benefits, healthcare, transport and administrative guidance, identify the responsible official organisation and current page during content production. Do not infer current entitlements from old articles.

## 18.7 OpenAI and technical resources

- [Official model catalogue](https://developers.openai.com/api/docs/models) — reviewed.
- [Official model guidance](https://developers.openai.com/api/docs/guides/latest-model) — research reference; recheck.
- [Image generation](https://developers.openai.com/api/docs/guides/image-generation) — reviewed documentation entry.

At the research date, documentation distinguished GPT-6 Astra and GPT-5.6 Sol. “GPT-5.6 Astra” was not the verified model name. Availability and names can change; verify in the actual CLI environment.

Model capability helps implement code and motion, while bitmap illustrations require suitable image tools. The product architecture must not depend on one model or paid prompt library.

Consult official current documentation for framework, database, maps, animation, scheduler and hosting when implementing. Record selected versions and decisions.

# 19. Definition of done

## Required first complete release

- [ ] New project; old production preserved.
- [ ] Annotated research board.
- [ ] Bounded concepts compared and direction documented.
- [ ] Original coherent identity.
- [ ] Core illustration/photography with provenance.
- [ ] Working motion prototype and reduced-motion equivalent.
- [ ] All eight required content areas.
- [ ] Erasmus and neighbourhood hubs.
- [ ] Complete core FR/EN journeys.
- [ ] Search and meaningful category filters.
- [ ] Map/list continuity.
- [ ] Place/event details.
- [ ] Source-backed facts and truthful unknown values.
- [ ] Collection with updates, deduplication and failure handling.
- [ ] Demonstrated weekly scheduled publication.
- [ ] Editorial admin/review queue.
- [ ] Source/freshness and correction reporting.
- [ ] Anonymous saves/calendar.
- [ ] Arrival checklist.
- [ ] Simple shareable shortlist.
- [ ] Mobile/desktop/keyboard checks.
- [ ] Meaningful automated tests and production build.
- [ ] Preview and operating handover.

## Follow-on

More sources, account sync, group voting, opt-in digest, organiser submissions, additional itineraries/languages, evidence-based recommendations.

## Deferred

Large AI concierge, public social feed, in-app ticket sales, unmoderated rental marketplace, unmoderated public reviews, complex personalisation without sufficient data.

A credential-blocked requirement is not complete. State the exact blocker and finish independent work. Visual polish does not substitute for missing data or scheduling.

---

# Appendix A — Codex CLI starter instruction

Place this file as PLAN.md in the new workspace, then paste:

> Read PLAN.md completely and create a new Welcome to Lyon project using it as the implementation specification.
>
> Inspect the workspace and applicable instructions first. Preserve the existing LyonByNight production deployment. Maintain docs/PROGRESS.md with completed work, decisions, evidence, remaining work and blockers.
>
> Start with an annotated reference board and two bounded design concepts using the same content. Recommend one direction; use the documented default if no preference is provided. Do not build two full websites.
>
> The design must reflect Erasmus life, studying abroad, culture, discovery, friendship and nightlife. Build a coherent system with appropriate original illustration, genuine venue/event imagery and purposeful motion.
>
> Implement a complete event journey early: search, filters, details, official tickets, save and return. Then implement the database, collection pipeline, editorial tools and all required sections.
>
> Make routine decisions autonomously. Use current official documentation and verified content sources. Never invent dates, events, hours, prices, reviews, popularity or availability. Keep fixtures out of production.
>
> Use browser inspection and interaction testing for mobile/desktop, French/English, keyboard, reduced motion and critical journeys. Test timezones, conditional prices, source failures, duplicates and access control.
>
> Continue beyond the homepage until required work is implemented. Document exact external blockers and finish independent work. Never mark mocks or untested schedules as operational.
>
> Prepare a reviewable preview, source register, test results and operating guide. Do not purchase services, subscribe users, contact organisers or change production routing without relevant owner authorisation.

# Appendix B — Progress template

    # Welcome to Lyon progress

    ## Current phase
    Phase and intended outcome.

    ## Completed
    - Requirement, implementation and verification evidence.

    ## Decisions
    - Decision, reason, date and consequences.

    ## Source integrations
    - Source, status, latest successful run and limitations.

    ## Design
    - Direction, reference lessons and unresolved visual issues.

    ## Tests
    - Checks, results and failures.

    ## Blockers
    - Exact missing input/access, affected feature and independent work.

    ## Next actions
    - Concrete ordered steps.

    ## Handover
    - Preview, setup, environment, deployment and rollback.

# Appendix C — Verification matrix

| Case | Expected result |
|---|---|
| Friday 23:00–Saturday 05:00 | Friday programme association and ongoing discovery after midnight |
| Daylight-saving transition | Correct local display/calendar |
| Date without time | Real date with time unknown |
| Unknown price | Not an unconditional free/budget match |
| Free before midnight | Condition visible |
| Sold-out cheapest tier | Does not determine current budget eligibility |
| Cancellation | Marked and removed from ordinary upcoming recommendations |
| Postponement | Updated identity/history/status |
| Duplicate sources | One record when match is reliable, with provenance |
| Same-title recurring nights | Distinct occurrences |
| Wrong city | Rejected/reviewed despite URL category |
| Multi-week exhibition | Correct range |
| Empty collection run | Existing records preserved; health/freshness handled |
| Unrelated source content | Validation failure; no publication |
| Missing translation | Controlled fallback/editorial flag |
| Geolocation denied | Manual discovery works |
| Rapid filters | Latest result wins |
| Browser back | Context restored |
| No results | Honest recovery options |
| Expired saved event | Retained with status |
| Private plan | Unauthorised access prevented |
| Public request for draft | Access denied |
| Calendar | Correct precision/timezone/location/link |
| Keyboard | Essential actions reachable |
| Reduced motion | Equal content/functionality |
| Small screen/long French | No clipped controls or hidden essentials |
| Broken image/map | Useful fallback |
| Scheduled refresh | Updated content visible through deployed data/cache path |

# Appendix D — Design acceptance checklist

- [ ] The first screen helps users act immediately.
- [ ] Discovery, nightlife and practical pages feel related but appropriate to their purpose.
- [ ] Typography is distinctive and readable.
- [ ] Cards show the information needed to decide.
- [ ] Motion has a stated purpose and a reduced-motion alternative.
- [ ] No animation blocks input or reading.
- [ ] Touch, keyboard and browser-back behaviour are polished.
- [ ] Images are factual where required and licensed/attributed.
- [ ] Illustration style is consistent.
- [ ] French and English receive equal design care.
- [ ] Loading, empty, failure and stale-data states look intentional.
- [ ] The full product, not just the homepage, has been visually reviewed.
- [ ] Performance has been measured under stated conditions.
- [ ] Design choices can be traced to the product's audience and needs.

---

**End of consolidated implementation plan.**
