# Welcome to Lyon progress

## Current phase

Reprise dans l’ordre du document exact `Welcome-to-Lyon-Final-Plan.md`, conformément à la demande du 14 septembre 2026. Fondation documentée (phase 1) ; comparaison de phase 2 et direction par défaut documentées ; validation ciblée des phases 3/4 réalisée sous Chrome ; parcours central de phase 5 validé en environnement isolé ; phase 6 en cours (collecte et planification), recette globale encore ouverte. Ne pas prendre les anciennes listes « Next work » ci-dessous comme nouvel ordre de réalisation : elles restent un historique des sessions précédentes.

Le plan de référence reste inchangé ; SHA-256 : `f5070f7e6564a4bef2a6f1d1d9617f8bd95504d2bd6b74547e46e6af6cd5acce`.

### État des phases dans l’ordre normatif

| Phase | État au point de reprise |
|---|---|
| 1 — Foundation | Projet indépendant, audit de réutilisation ciblé, stack, installation et cadrage documentés ; tests/typecheck/build vérifiés ; lint global en échec préexistant, sans masquage |
| 2 — Reference board and concepts | 11 références annotées, deux concepts / six vues / même contenu, recommandation par défaut documentée ; revue visuelle et retour à recueillir |
| 3 — Design system and assets | Tokens, images responsives et contrastes vérifiés ; première recette Chrome/mobile simulé et reflow à 200 % effectuée, accessibilité globale encore ouverte |
| 4 — Vertical slice and motion | 10 scénarios Chrome FR/EN bureau/mobile simulé réussis ; limites et captures dans BROWSER-VALIDATION.md |
| 5 — Database and editorial | Parcours création/publication/masquage/restauration validé sur Chrome bureau et mobile simulé, confidentialité et audit vérifiés ; rédaction et recette globale encore ouvertes |
| 6 — Collection and scheduling | Reports explicites réconciliés sous conditions, conflits signalés ; fusion intersources réversible ; preuve du déclenchement naturel/hébergé encore ouverte |
| 7 — Complete required areas | Non terminée |
| 8 — Maps, saves and plans | Favoris/calendrier/sélections existants ; carte et continuité non terminées |
| 9 — Content review and visual refinement | Non terminée |
| 10 — Launch preparation | Non terminée ; aucun basculement de production |

## Owner correction — 10 September 2026

Events must be collected and presented on this website. Directory redirects are not the experience. Prioritise Shotgun and wide coverage of Lyon student events, parties, sport, culture and activities. Daily/weekly source-specific updates. Initial visual execution rejected; agenda now uses student-magazine and nightlife treatments. Full clarification appended to PLAN.md.

## Completed

- Independent project, full PLAN.md, local setup and private unpublished Site registration; LyonByNight untouched.
- D1 event and ingestion-run schema, generated migration applied to local database.
- Three sources imported: Ninkasi (72 local occurrences), ESN (2), Crous (1). Catalogue contains 75 upcoming venue/date occurrences, not 75 unique organisers or a claim of exhaustive coverage.
- Ville Morte adapter reports empty feed; previous records preserved. Shotgun explicitly blocked by security checkpoint.
- Internal bilingual agenda and event detail pages, search, category/free filters, pagination, preserved URL filters, source/fetch provenance and booking link after detail.
- Home now renders the agenda. Arrival checklist retained at /en/student-life and /fr/student-life.
- Bounded fetches, transient retry, geography/date checks, unknown price handling, exact occurrence deduplication, transactional updates, cadence controls and authenticated collection endpoint.
- Daily local systemd timer activated: 07:17 Europe/Paris. First scheduled deadline: 2026-09-11 07:17 CEST. A manual invocation of the timer's service completed successfully; it skipped not-due sources. A natural timed refresh has not yet occurred.
- Systemd-managed local preview at http://localhost:3000/en; timer starts preview when needed. No cloud uptime claim.

## Verification

- 11 parser/domain/cadence tests passed, including the Paris calendar-day scheduling regression.
- TypeScript and production build passed for the collection/agenda implementation.
- New event/API/database code lint passed; generated starter lint issues remain separately outstanding.
- HTTP checks: English/French home, student filter, pagination and both-language event details return 200. Invalid API page returns 400. Unauthenticated collection returns 401.
- Source rerun: Ninkasi remained at 72 stored occurrences; Crous at 1. ESN timed out on subsequent run; its 2 existing events remained present.
- Browser automation unavailable in this session; no claim of visual, mobile, keyboard or interaction QA.

## Decisions and limitations

- Do not import copyrighted descriptions, artwork, volunteer contact details or member records. Source-backed factual metadata only in this slice.
- Ninkasi schema omits actual times and has generic price zero entries; show time/price to confirm until source-specific detail extraction is validated.
- Exact occurrence deduplication works. Cross-source merges, changed-date reconciliation, manual locks, audit history and editorial publishing remain outstanding.
- Current collector cap is 5 pages/source, and retrieval cap is 1,000 rows. These are explicit coverage/scaling limits, not full-catalog guarantees.
- Daily cadence uses Paris calendar days; slower sources can use seven-day cadence.
- Generic title-based category suggestions need editorial/source-category refinement, especially participation versus sports screenings.

## Source expansion

See SOURCE-REGISTER.md for 15 named source rows and a further venue/university discovery queue. Shotgun access and Lyon Campus reuse restrictions are exact source-specific blockers; other sources can proceed independently.

## Next work

1. Increase reliable coverage beyond the first sources; implement incremental page continuation and detail enrichment.
2. Review UI in an available browser; complete design concepts and mobile/nightlife refinement.
3. Source-specific ticket tiers, prices, times, admission restrictions, genres and status updates.
4. Review queue, cross-source/changed-date reconciliation, admin protection, source-health UI and alerts.
5. Saves/calendar/shared shortlist, maps and the remaining required areas.
6. Deploy a complete reviewable preview and prove hosted scheduled publication. GitHub workflow is staged but inactive without repository/origin/secrets; owner-only hosting access must be accounted for.

## Operations

See COLLECTION.md for source controls, local scheduling, stop commands, environment requirements and remaining release gates. Local secret is ignored in .dev.vars. No production routing, subscriptions, messaging or purchases performed.

## Latest continuation — requested sources

- Erasmus Place is now an enabled daily collector: 7 real upcoming Café Oz Lyon parties imported via public sitemap and detail parser.
- ESN refreshed to 3 upcoming events. Crous remains 1 valid Lyon event. Combined with 72 Ninkasi occurrences, the current catalogue has 83 occurrences.
- Added explicit source filter and ESN/Erasmus Place/Crous shortcuts on the agenda; equivalent source-filter API query is validated.
- Erasmus Party official ticket embed found in its public Wix assets; it points to a Shotgun event whose dated metadata remains inaccessible behind a security checkpoint. The organisation is no longer unidentified, but event ingestion is not complete.
- Shotgun organiser API/widget alternatives researched and documented in SOURCE-REGISTER.md; organiser-authorised API access is still required, and does not imply citywide coverage.
- Added parser-to-publication regression test, overnight Paris time tests, wrong-city rejection and DST ambiguity checks. 16 tests passed. ISO fractional-second validation bug found during live integration was fixed.
- Source-specific HTTP API results verified: ESN 3, Crous 1, Erasmus Place 7.

## Final verification of requested-source continuation
- All enabled collectors completed a final refresh: Ninkasi 72, ESN 3, Crous 1, Erasmus Place 7; Ville Morte returned a valid explicit empty feed. Empty API responses are now distinguished from broken extraction.
- 17 regression tests pass; TypeScript and new source/API/event/test lint pass. Final production build and live detail checks completed in this continuation.
- Erasmus Place party themes retained in titles; no duplicate records on refresh.
- Source shortcuts: `/en/events?source=esn`, `/en/events?source=crous`, `/en/events?source=erasmus-place` (also `/fr`).
- Stored occurrence totals differ from upcoming counts as dates expire; query the API for current counts rather than treating 83 as a permanent live number.

## Continuation — saved events, calendar and shared shortlists
- Added anonymous device-local event saves with a 100-event limit, validated stored identifiers, cross-tab updates, visible storage-failure handling, remove controls and empty states.
- `/en/saved` and `/fr/saved` retrieve current public event records. Past/cancelled events remain saved and display status; deleted/unpublished events show an unavailable state.
- Event details now offer Save, calendar download and Saved navigation. Language switching preserves detail query filters.
- Calendar endpoint `/api/events/{id}/calendar` exports real UTC instants, date-only precision, inclusive source ranges converted to exclusive calendar end dates, cancellation status, source URLs and UTF-8-safe line folding. Unknown end times remain absent.
- Simple shared shortlist at `/{locale}/plans?items=...`: up to 50 validated public event IDs; no account, creator identity, unrelated saves or notes transmitted. Anyone with the link can view the selection. These are public-event selections, not authenticated private plans or server-stored voting plans. Shared pages are noindex.
- Mobile navigation now exposes Saved alongside the existing agenda links.
- Validation: all 24 tests passed; TypeScript, new-code lint and production build passed. HTTP checks verified EN/FR Saved and shared-plan routes (200), event API and calendar download (200), malformed shortlist and unknown event (404). A real Erasmus Place event exported 21:00 UTC–03:00 UTC, corresponding to 23:00–05:00 Paris time.
- Browser availability rechecked: no browsers connected. Save-click persistence, clipboard interaction, mobile layout and keyboard QA remain unverified in a browser. Do not count HTTP checks as visual acceptance.

### Next implementation priorities
1. Editorial access control, review queue, correction reports and audit history.
2. Source-health interface; reconcile changed dates and duplicates across sources.
3. Detail enrichment for genuine times, conditional admission prices and genre/lineup data.
4. Remaining discovery, sport, food, neighbourhood and practical guide journeys.
5. Visual concept comparison and browser acceptance when available, then full hosted deployment and scheduler evidence.

## Continuation — source health and protected editorial review
- Added `/editor`, with server-side stable-user-ID allowlist, Sites sign-in and local development identity configured in ignored `.dev.vars`. Anonymous/non-allowlisted writes are denied. Hosted editor IDs still need configuration before deployment.
- Source table shows enabled/disabled sources, cadence, latest attempts, success/empty/failure counts, overdue status and diagnostics (including extraction limits).
- Paginated event review supports title/venue corrections, hide/republish and restoring latest source facts. The source-change filter prioritises corrected records needing review.
- New migration separates source snapshots from editorial payloads, adds protection/review/revision fields and creates an atomic audit trigger. Collectors preserve corrections and visibility; changed source facts flag protected records. Stale forms return 409.
- Validation: 27 tests pass, including in-memory SQLite migration/upsert/audit tests. TypeScript, scoped lint and production build pass. Local HTTP checks verified sign-in view, authorised review rendering, unauthorised/cross-origin denial, invalid payload rejection, successful correction/restoration, stale conflict and hidden public-event 404. A temporary hidden fixture was removed after testing.
- See EDITORIAL.md for usage and rollout. No browser interaction QA or hosted deployment claimed. Editorial UI is currently English only; richer fields, user reports, notifications and duplicate reconciliation remain open.
- Final live refresh against the migrated D1 database passed: Crous 1, Ninkasi 58, ESN 3, Erasmus Place 7; Ville Morte returned a valid empty response. Ninkasi reached the five-page cap, so this run is explicitly incomplete coverage. Existing stored events are preserved when absent from a bounded refresh. Local preview service and daily timer are active.

## Continuation — 14 September 2026: visitor correction reports

- Added EN/FR event-detail reporting for date/time, venue, price/admission, cancellation and other information. Includes validation, submission/error/confirmation states and guidance to omit personal information.
- Anonymous reports persist in D1; no visitor identity or IP address is stored. Reports never overwrite published facts. Same-origin JSON writes, server validation, an atomic ten-reports-per-event rolling 24-hour cap and duplicate-open-report suppression bound submissions. This is a basic abuse limit, not comprehensive bot protection.
- Protected editorial desk shows up to 50 reports with open reports first, links directly to the affected event's edit form, and supports resolve/dismiss. Resolution retains the report, editor ID and timestamp; competing/stale resolution returns 409. Existing event audit history records actual corrections separately.
- Generated and inspected migration `0002_odd_mother_askani.sql`; applied to local D1 with `wrangler d1 execute` (the local config does not use Wrangler's migration-directory tracking). Generated Drizzle metadata retained for hosted rollout.
- Validation: 29 automated tests passed, including report validation, hidden/missing event rejection, duplicate/limit enforcement, unchanged public payloads and conflicting resolutions. Live HTTP checks: submission 201, duplicate 409, malformed 400, cross-origin 403, unauthorised editor 403, authorised desk and exact-event filter 200, resolution 200 then 409. Both EN/FR event details render reporting controls. Disposable local fixture/report removed after checks.
- Browser tooling returned no connected browsers; interactive, mobile, keyboard and visual acceptance remain unverified.
- Existing private Sites registration was checked: still owner-only, no saved version or deployment. Full-site release requirements and hosted collector/data/editor configuration remain outstanding; no production routing was changed.
- Operational finding: the local collection service log contains a failed 14 September startup/timer run with collector `internal error` responses. The active preview still serves stored events. Do not claim successful fresh scheduled publication from timer activation alone; investigate collector runtime/network failures next.

### Next actions after this increment
1. Diagnose latest scheduled collection failures and demonstrate a successful naturally scheduled refresh.
2. Finish source detail enrichment and changed-date/cross-source reconciliation.
3. Add remaining guide areas and design/browser acceptance from the full plan.
4. Complete hosted data population, editor configuration, scheduled publication and reviewable deployment.


## Reprise conforme au plan exact — 14 septembre 2026

### Phase 1 — livrables complétés

- `docs/PRODUCT.md` : mission, huit domaines obligatoires, parcours, navigation et limites, sans changer les exigences.
- `docs/FOUNDATION-AUDIT.md` : audit en lecture seule de LyonByNight au commit `2795c25b717486dfd75d547d028decb1a1516bd4`. Dates/heures de secours, notes recalculées et déduplication bloquant les mises à jour identifiées et exclues de la réutilisation ; licences et limites des actifs présents consignées.
- `docs/SETUP.md` : installation neuve, migrations locales dans l’ordre, variables et séparation de l’ancien projet. `.env.example` rendu versionnable par exception explicite dans `.gitignore` ; aucune valeur privée ajoutée.
- README oriente maintenant vers le fichier exact demandé comme référence normative. Aucun fichier de plan modifié.

### Phase 2 — livrables préparés pour examen

- `docs/DESIGN.md` et `docs/design/index.html` : planche de 11 références regroupées par leçon, deux propositions bornées, six vues (accueil, liste, détail mobile pour chacune), contrôles A/B et FR/EN.
- Contenu rigoureusement partagé par les deux concepts dans `docs/design/content-snapshot.json` : trois occurrences du catalogue local, dates de collecte originales conservées. Instantané exclu des routes produit ; aucune fausse fraîcheur ni nouvelle source publiée.
- Photo de Lyon existante créditée, fontes locales OFL ; pas de copie de visuels de référence, pas de nouvelle image générée ni de prétention à représenter un événement par le panorama.
- Références publiques relues ; Pinterest carnet et festival renvoient 403. Animation MotionSites non inspectée. Limites indiquées dans la planche et le document.
- Défaut du plan documenté : base carnet de voyage / magazine culturel, déclinaison festival pour la nuit. Recommandation ne vaut pas approbation visuelle de l’utilisateur.

### Vérification et limites

- 29 tests automatisés passent ; TypeScript passe. Contrôle structurel : six vues, onze annotations, identifiants uniques, images avec dimensions/alternatives et fichiers présents, syntaxe du script valide.
- Le lint global a été exécuté et reste en échec sur les défauts préexistants du starter et du code applicatif. Aucune règle désactivée et aucun faux résultat « lint global réussi ».
- Aucun navigateur connecté selon l’inventaire de l’outil ; pas de rendu, de clic, de test clavier, de grossissement ni de mesure de performance revendiqué. Le contrôle de structure ne remplace pas l’acceptation visuelle.
- Le document exact conserve son empreinte initiale. Aucune mutation de données ni de production dans cette reprise ; les concepts sont des documents de revue locaux, pas un déploiement des fonctionnalités incomplètes.

### Prochaine étape dans l’ordre

Examiner les concepts de phase 2 et leurs limites, puis appliquer les règles sélectionnées en phase 3 : système de design, états partagés, trois traitements, actifs légitimes et variantes responsives. Conserver ensuite l’ordre des phases 4 à 10. Les travaux de collecte déjà connus restent à traiter dans leur phase, pas à substituer à cette séquence.

## Demande complémentaire explicite — 16 septembre 2026 : événements et images

L’utilisateur a demandé une recherche web de sources lyonnaises, leur collecte élargie et l’image de chaque événement disponible, en privilégiant Erasmus, internationaux et étudiants. Cet incrément répond à cette précision sans modifier le plan normatif ni déclarer ses phases suivantes terminées.

- Références d’images officielles avec provenance, attribution, domaines contrôlés et repli en cas d’échec, affichées dans les cartes et détails FR/EN. Pas de photographie de remplacement inventée ni de licence libre supposée.
- Quatre nouvelles intégrations : Lyon 2 Culture, Marché Gare, La Rayonne et Le Périscope. ESN, Erasmus Place, Crous et Ninkasi enrichis avec images. Registre ordonné avec sources étudiantes en premier ; filtre Lyon 2 ajouté.
- Ninkasi : 40 pages parcourues, 413 occurrences avec image au dernier passage, sans troncature. Catalogue public local : 583 occurrences en cours/à venir, 582 références d’image ; les fiches précédentes conservées expliquent la différence avec les résultats d’un passage. Déduplication intersources et réconciliation des disparitions restent ouvertes.
- La Rayonne : 44 détails actualisés avec heure, 14 détails en échec ; aucune duplication d’URL constatée. Les anciennes fiches restent disponibles et ne sont pas présentées comme fraîchement récupérées.
- Collecte séquentielle isolée par source avec diagnostic partiel et délai global du service porté à 30 minutes. Lecture paginée par curseur au-delà de 1 000 lignes ; enrichissement d’horaire sans doublon sur La Rayonne et conservation des corrections verrouillées.
- Recherche de sources étudiantes supplémentaires consignée dans SOURCE-REGISTER.md : Lyon 1/3, CIEF, INSA, Sciences Po, Alliance française et échanges linguistiques. Sources candidates non présentées comme intégrées. Shotgun reste bloqué ; Lyon Campus reste désactivé.

Vérifications : 37 tests réussis, TypeScript réussi, lint ciblé réussi, build de production réussi. Test HTTP : fiches FR avec balisage d’image, images ESN/Lyon 2/Périscope HTTP 200 image/jpeg. Aucune validation visuelle navigateur ni disponibilité de toutes les images revendiquée. Aucun déploiement effectué ; l’ancien projet et sa production restent intacts.

Plan original inchangé, SHA256 : `f5070f7e6564a4bef2a6f1d1d9617f8bd95504d2bd6b74547e46e6af6cd5acce`.

## ESN, Voyages / Excursions et Shotgun — 17 septembre 2026

Demande explicite de l’utilisateur : comprendre les omissions ESN, trouver une collecte Shotgun fonctionnelle et conserver les voyages dans une nouvelle catégorie. Le document normatif reste inchangé.

- ESN : correction du rejet des fiches à adresse structurée vide. Extraction de la ligne de lieu explicite, lieu connu vérifié, diagnostics d’exclusion et fenêtre de 365 jours. Les 5 fiches publiques observées le 16 septembre ont été importées avec image ; les fiches terminées disparaissent normalement de la vue « à venir », sans être supprimées de la base.
- Voyages : nouvelle catégorie FR/EN, raccourci dans l’agenda, filtres/API et affichage de destination et de départ/retour. ESN Chambéry inclus ; Erasmus Place étendu aux 11 voyages de son sitemap avec départ de Lyon vérifié. 12 voyages disponibles, tous avec image. Aucun voyage n’est faussement localisé à Lyon ; un sous-titre commercial n’est pas utilisé comme destination.
- Shotgun : transport Chrome local isolé, découverte paginée, extraction des faits JSON-LD et images Cloudinary, import serveur authentifié et validation géographique. Première exploration : 404 liens sur 31 pages ; 133 détails lisibles avant nouveau contrôle d’accès. Récupération des documents déjà lus : 129 événements métropolitains avec image, sans doublon source/URL/date constaté.
- Résilience : cache temporaire réutilisable (1 heure agenda, 48 heures détails), conservation de l’horodatage source original, écritures atomiques, rejet des pages d’erreur réseau Chrome, import partiel si interruption pendant les détails. HTTP 429 n’est plus réessayé après seulement une seconde. Limites, dépendance à Chrome et arrêt sur contrôle d’accès documentés dans COLLECTION.md. Délais d’exécution local/CI portés à 60 minutes ; CI non déployée.
- Périmètre métropolitain complété avec les 58 communes officielles, notamment Feyzin et Couzon-au-Mont-d’Or ; voyages étudiants traités séparément.

Dernière reprise du 17 septembre : une erreur réseau Chrome transitoire a été identifiée, puis une nouvelle tentative a atteint la page 13 avant un nouveau contrôle d’accès. Arrêt de cette tentative ; les 129 fiches demeurent stockées. 122 étaient encore à venir/en cours au contrôle final ; ce nombre évolue avec le temps. Ne pas annoncer une couverture exhaustive de Shotgun ni une fiabilité quotidienne déjà démontrée.

Validation : 50 tests réussis ; TypeScript, lint des modules modifiés et build réussis. Routes Voyages FR/EN HTTP 200 ; import Shotgun non authentifié HTTP 401 ; absence de doublons source/URL/date sur ESN, Erasmus Place et Shotgun. Capture Chrome locale ponctuelle seulement : aucune recette mobile complète revendiquée. Aucun déploiement ni changement de l’ancienne production.

SHA256 du plan original inchangé : `f5070f7e6564a4bef2a6f1d1d9617f8bd95504d2bd6b74547e46e6af6cd5acce`.

## Reprise du 17 septembre 2026, soirée

- Ajout de `npm run collect -- --source=shotgun --force --resume` : réutilisation explicite des pages d’agenda déjà validées jusqu’à 48 heures pour poursuivre les fiches connues malgré une pagination intermittente. Une découverte ancienne marque toujours le passage tronqué ; horodatages des fiches conservés. Le mode habituel conserve sa fenêtre d’une heure pour l’agenda.
- Passage réel : 416 liens connus, 138 détails exploités, 134 occurrences métropolitaines avec image dans ce lot. Nouveau contrôle d’accès sur la fiche « medine-enfants-du-destin-tournee-acoustique » : arrêt et sauvegarde du lot partiel. Le catalogue cumulé atteint 140 fiches Shotgun avec image, contre 129 avant la reprise ; pas de revendication d’exhaustivité ni de données toutes rafraîchies aujourd’hui.
- ESN rafraîchi : 4 occurrences publiques actuelles avec image, dont la nouvelle CosmoTasting - Cheese. Erasmus Place rafraîchi : 17 fiches courantes avec image. Le catalogue conserve les anciennes occurrences ; les 12 voyages restent présents.
- Correction d’un doublon ESN réellement observé : le changement d’adresse de CosmoFrench Party avait produit un nouvel identifiant. La collecte réutilise maintenant l’occurrence existante par URL et date ; l’agenda n’en présente qu’une, et les anciens liens/favoris résolvent les faits actuels. Aucune suppression physique de fiche, d’audit ou de signalement. Un masquage éditorial reste prioritaire et ne peut être contourné par un ancien alias. Les changements de date et la déduplication intersources restent des travaux distincts.
- Le lieu actuel de cette soirée est la Yellow Room, Maison des Étudiants de Lyon, selon le rafraîchissement ESN. Les colonnes de lieu/ville suivent désormais les changements source, sauf verrouillage éditorial. Un simple « Welcome Weekend » n’est plus classé automatiquement comme voyage.
- Validation : 52 tests réussis, TypeScript, lint ciblé et build réussis. Contrôle HTTP de l’agenda ESN sans doublon et des deux anciens liens vers la même fiche actualisée. Plan original inchangé ; aucun déploiement.

## Reprise du 18 septembre 2026

- Cache Shotgun déplacé de `/tmp` vers `work/shotgun-cache/` (hors versionnement), après constat de la perte des fichiers temporaires au redémarrage de l’environnement. Durées de validité et horodatages d’observation inchangés ; profil Chrome toujours temporaire et isolé.
- Les refus ponctuels sont différés 30 minutes ; arrêt après trois refus consécutifs ou dix erreurs. Une lecture du cache ne réinitialise pas le compteur de refus. Les lots incomplets portent le statut `partial`, y compris dans le bureau éditorial.
- Rafraîchissements réels : ESN 3/3 avec image, Erasmus Place 17/17 avec image, Lyon 2 Culture 17/17 avec image, Crous 1 occurrence valide avec image sur 4 entrées brutes. Aucun détail en échec déclaré pour ces passages.
- Contrôle HTTP : 12 voyages, 3 ESN et 17 Erasmus Place actuellement affichés. Les événements passés restent conservés mais sortent de la vue à venir.
- Recherche Lyon 1 précisée dans SOURCE-REGISTER.md : deux détails officiels avec année explicite ; intégration encore à réaliser.
- Validation : 56 tests réussis, TypeScript, lint ciblé et build de production réussis. Plan original inchangé (empreinte vérifiée). Aucun déploiement.

Collecte Shotgun du jour terminée : 413 liens découverts sur 31 pages ; 405 fiches extraites, 396 événements locaux importés avec image, 9 exclusions de date/lieu et 8 détails en échec. Statut `partial`, sans troncature de pagination. Contrôle public après import : 974 occurrences en cours/à venir, dont 973 avec image ; Shotgun 404 occurrences avec image (anciens résultats conservés inclus), contre 189 avant ce passage. Voyages : 12/12 avec image. Le total public cumulé diffère du lot importé et ne prouve pas une couverture exhaustive.

## Automatisation hebdomadaire — 18 septembre 2026

Demande utilisateur : collecte automatique chaque lundi soir et reprise fiable de toutes les ressources intégrées. Horaire retenu : lundi 20 h Europe/Paris, prochain passage le 21 septembre. Timer actif avec rattrapage persistant, reprise horaire ciblée (quatre tentatives maximum), verrou interservices, rapport atomique par source et campagne, archives et distinction explicite des sources non intégrées. Gestionnaire utilisateur maintenu après déconnexion (`Linger=yes`). Aucun hébergement distant ajouté ; machine allumée et réseau nécessaires.

Validation : 58 tests, TypeScript, lint ciblé et unités systemd réussis ; timers actifs, horaire d’hiver vérifié ; test du service de reprise sans campagne ; rapport réel ESN 3 événements/3 images. Pas de preuve anticipée du déclenchement naturel de lundi ni de garantie zéro omission. Mode opératoire : WEEKLY-COLLECTION.md. Plan original inchangé.

## Renforcement de la reprise — 18 septembre 2026

Le lancement ne dépend plus de la réussite du serveur local : systemd tente de démarrer celui-ci, mais le planificateur crée tout de même son rapport si le serveur reste indisponible. Les appels échoués deviennent alors des tentatives à reprendre, au lieu de perdre silencieusement la campagne avant son initialisation.

Si le collecteur a écrit son résultat avant une interruption du planificateur, la reprise relit ce résultat avant de consommer une tentative supplémentaire, y compris après la quatrième tentative. Les sources terminées restent acquises. Validation : 59 tests réussis, TypeScript, lint ciblé et vérification des unités systemd réussis.

## Agenda plus lisible — 18 septembre 2026

Demande utilisateur : simplifier les filtres et éviter la surcharge face au volume d’événements. Un seul formulaire responsive FR/EN avec recherche, période et catégorie au premier niveau ; organisme et gratuité dans une section native repliable, ouverte si un filtre secondaire est actif. Filtres conservés dans l’URL, suppression individuelle et remise à zéro, changement de recherche ramené à la première page et à la zone de résultats. Raccourci Étudiants ajouté.

Agenda limité à 12 cartes par page (accueil toujours 6), résultats regroupés par date parisienne avec titres hiérarchisés, total affiché dans une phrase discrète avec la plage visible, introduction plus courte hors accueil. Aucun événement supprimé ni filtrage implicite ajouté. En cas de zéro résultat, possibilité d’élargir uniquement les dates ou l’organisme. Correction du libellé de période quand la catégorie Voyages est active.

Validation : TypeScript, lint ciblé et build réussis ; réponses HTTP 200 sur les agendas FR et EN avec filtres. Pas de recette visuelle navigateur effectuée. Plan original inchangé. Aucun déploiement ; poursuite du projet local selon l’ordre du plan.

## Reprise du plan — phase 3, 18 septembre 2026

Direction par défaut de phase 2 maintenue, concepts conservés pour retour. Phase 3 : création du référentiel DESIGN-SYSTEM.md, tokens de dimensions/espacement/mouvement, coins partagés, chiffres tabulaires, focus de recherche et zones de texte, cibles mobiles langue/favoris, traitement pratique sans translation décorative. Contrôle automatique des dix couples de contrastes de texte jour/nuit, tous >= 4,5:1.

Illustration étudiante de provenance inconnue retirée de la page et remplacée par une nouvelle création image_gen documentée, identifiée comme IA en FR/EN ; ancien fichier conservé. Dimensions et tailles d’affichage déclarées, aucune optimisation réseau supposée. Navigation anglaise « Events » cohérente avec l’agenda toutes dates. Les phases 3 et 4 restent ouvertes pour leur validation complète ; aucune recette visuelle globale revendiquée.

## Phase 3 — ressources responsives, 19 septembre 2026

Six variantes WebP effectivement générées et intégrées via un composant partagé `EditorialImage`, avec originaux conservés, tailles déclarées, dimensions réservées et chargement approprié. Illustration mobile sans recadrage. Génération reproductible via Pillow, manifeste de dimensions/poids et provenance des dérivés documentés. TypeScript, lint ciblé et compilation réussis. Contrôles clavier/mobile en navigateur et validation globale de la phase 3 restent à réaliser ; pas de clôture prématurée ni de déploiement. Plan original inchangé.

## Préférence d’apparence — 19 septembre 2026

Sélecteur natif FR/EN Auto / Clair / Sombre dans la navigation partagée. Auto conserve le traitement éditorial des rubriques (ce n’est pas une détection du thème système). Clair et Sombre prennent priorité sur les sections, y compris nightlife. Choix conservé un an dans le cookie local `lyon-appearance`, SameSite=Lax et Secure sous HTTPS ; seules les valeurs reconnues sont utilisées. Le serveur lit le choix dès le rendu initial, puis le contrôle client applique les changements immédiatement. Aucune synchronisation de compte ou entre appareils.

Vérifications : TypeScript, lint ciblé et build réussis ; requêtes HTTP avec cookie sombre, clair sur nightlife et valeur invalide (repli Auto), toutes à 200 et attribut racine conforme. Contrastes de référence toujours conformes. Ces contrôles ne constituent pas une recette visuelle des interactions au clavier ou mobile ; phase 3 toujours ouverte pour cette validation. Plan normatif inchangé.

## Harmonie visuelle demandée — 19 septembre 2026

Références publiques Fever/DICE/Eventbrite relues et limites consignées dans INTERFACE-HARMONY.md. Composant d’introduction partagé, échelle de titres harmonisée, surfaces cohérentes entre Explorer/Agenda/Vie étudiante/Favoris/Sélections/Détail. Cartes réorganisées en visuel-date et information, une colonne sous 900 px ; contenu et filtres conservés. Voyages ajouté à Explorer. Mouvements locaux brefs pour filtres, confirmations et survol ; réduction du mouvement respectée, aucune dépendance ajoutée.

Types, lint ciblé, build et contrastes vérifiés. Recette visuelle navigateur encore à réaliser ; pas de clôture des phases de design ni de déploiement. Document normatif inchangé.

## Annulation demandée — 19 septembre 2026

Refonte ivoire/orange annulée à la demande de l’utilisateur. Palette claire cobalt et nuit lilas, typographie Fraunces et mise en page précédentes restaurées. Les améliorations antérieures des filtres, de la navigation et des cartes restent conservées.

## États partagés et planche de contrôle — 19 septembre 2026

Poursuite du plan après annulation de la refonte : thème précédent conservé. Ajout des limites de route locales `loading`, `error` et `not-found`, avec composant commun FR/EN, message annoncé, repli vers l’agenda et relance sans réécrire les paramètres de recherche. Aucun détail technique d’exception exposé. Chargement statique sans mouvement continu.

Planche `/fr/design-system` et `/en/design-system`, non indexable, explicitement présentée comme démonstration de contrôles et non comme catalogue : couleurs des tokens, actions, état désactivé, focus, section repliable et libellé long. Sert à préparer la recette clavier/mobile/zoom ; ne la remplace pas. Types, lint ciblé et compilation réussis ; routes de planche HTTP 200 et événement inexistant HTTP 404 dans les deux langues. Panne réelle et interactions navigateur non simulées. Plan normatif inchangé.

## Validation du parcours et phase 5 — 19 septembre 2026

Suite Playwright ajoutée, 10 scénarios réussis sur Chrome bureau et mobile simulé à mouvement réduit : parcours FR/EN, favoris persistants, URL officielle interceptée, filtres/pagination au retour, absence de résultat, thèmes, 404, focus et zoom CSS 200 %. Correction de la course d’hydratation du sélecteur d’apparence et du débordement de l’en-tête. Captures mobile et zoom inspectées ; limites précises dans BROWSER-VALIDATION.md.

Éditeur enrichi avec dates/précision/ville/prix/catégories/statut, référence et note de vérification ; dates cohérentes et prix inconnus préservés. Colonnes indexées synchronisées lors des corrections et restaurations. Brouillons privés protégés aussi via les alias ESN. Contrôles de révision et audit conservés ; 63 tests unitaires réussis, TypeScript, lint ciblé et build réussis. Contrôle réel de rendu de l’éditeur et refus d’une écriture anonyme, sans modification du catalogue réel.

Phase 5 non clôturée : création de nouvelles fiches et gestion des traductions à poursuivre. Dépendances de test installées ; npm signale 14 vulnérabilités à examiner avant lancement, pas de mise à jour forcée appliquée. Original du plan inchangé, aucun déploiement.

## Phase 5 — création et contenus bilingues, 19 septembre 2026

Création depuis l’administration protégée : référence officielle HTTPS, faits vérifiés et note obligatoires, insertion atomique du brouillon privé et de son audit. Identité stable pour refuser une resoumission identique ; ceci ne garantit pas la déduplication entre sources différentes. Voyages hors métropole acceptés avec catégorie dédiée et départ à Lyon renseigné. Image facultative limitée au domaine de la référence officielle ; aucune image inventée. Les fiches manuelles restent verrouillées et ne proposent pas de restauration depuis un collecteur inexistant.

Introductions originales FR/EN disponibles dans l’éditeur, couverture signalée par fiche, affichage public de la langue demandée uniquement. Aucun texte du catalogue rédigé ou traduit automatiquement pendant cette étape. Formulaire de création repliable, style conservé.

Validation : 66 tests unitaires réussis, dont création, identité, voyages, images, limites des textes et persistance/audit sur SQLite temporaire ; TypeScript, lint ciblé et compilation réussis. Route éditeur HTTP 200. La soumission complète de création dans le navigateur reste à vérifier ; aucun faux événement ajouté à la base réelle. Plan principal inchangé, aucun déploiement.

## Phase 5 — comparaison éditoriale, 20 septembre 2026

La comparaison titre/lieu est remplacée par une comparaison complète de l’enregistrement sauvegardé avec le dernier instantané source : dates/précision, lieu/destination/départ, prix, catégories/statut, références et introductions FR/EN. Écarts signalés par texte ; prix et fin inconnus conservés, catégories comparées indépendamment de leur ordre. Référence officielle, date de collecte et note de vérification consultables. Avertissement explicite sur le remplacement intégral lors d’une restauration, y compris les textes éditoriaux ; logique de restauration inchangée.

Validation : 66 tests existants réussis, TypeScript, lint ciblé et build réussis. Aucune mutation du catalogue, aucun déploiement. Plan normatif inchangé. Cette étape ne clôture pas la phase 5 : recette navigateur complète de création/publication/restauration et gestion éditoriale globale encore ouvertes.

## Phase 5 — recette éditoriale isolée, 21 septembre 2026

Ajout de `npm run test:editorial` : build puis lancement du Worker réel avec une base D1 temporaire distincte, migrations complètes, identité de test et port loopback disponible. Aucune lecture de `.dev.vars` du projet, aucune mutation du catalogue habituel ; serveur arrêté et base temporaire supprimée en fin de parcours. La suite éditoriale est ignorée par le lancement E2E ordinaire et requiert explicitement ce contexte isolé.

Six scénarios réussis sur Chrome bureau et mobile simulé : création depuis le formulaire, brouillon privé (détail/API/calendrier 404), refus d’une création identique (409), publication et introductions FR/EN distinctes, prix inconnu préservé, calendrier public, refus d’une ancienne révision (409), masquage et trois entrées d’audit. Comparaison prix gratuit/inconnu, restauration du titre/prix/textes avec conservation du brouillon privé ; refus des écritures anonymes et interorigines, validation d’une création incomplète. Contrôle de largeur sans débordement et capture de la comparaison mobile inspectée.

Un premier passage a reçu 503 au lieu de 400 pour la création incomplète ; cause non déterminée. Deux passages suivants ont réussi sans modification du code applicatif. Aucun retry masquant les assertions. TypeScript et lint ciblé réussis ; build réussi. Empreinte du plan original inchangée, aucun déploiement.

Le jalon fonctionnel central de phase 5 est vérifié localement : publication sans code, brouillons privés, provenance obligatoire et audit. Cela ne valide ni la configuration d’authentification hébergée, ni tous les parcours clavier/lecteurs d’écran, ni les contenus réels. Prochaine étape normative : phase 6, réconciliation des changements de date et dédoublonnage intersources, suivi des échecs et preuve de publication issue du déclenchement hebdomadaire naturel.

## Phase 6 — reports explicites, 21 septembre 2026

Les données structurées `EventRescheduled` / `previousStartDate` sont conservées par la normalisation, y compris l’import navigateur Shotgun. Une ancienne date explicite peut retrouver une occurrence unique de la même source, de la même URL et du même lieu. L’identifiant d’origine est conservé : liens, favoris, signalements et audit ne sont pas déplacés ou supprimés. Les répétitions de collecte retrouvent cette identité par les faits source, même si `previousStartDate` disparaît ensuite. La date corrigée manuellement ne sert pas d’identité source ; verrouillage, visibilité et indicateur de revue restent gérés par l’upsert existant.

Identités concurrentes, anciennes et nouvelles occurrences présentes dans le même lot, ou observations source plus anciennes : mise à jour retenue, motif dans `reconciliation.issues`, collecte `partial`. Aucun rapprochement automatique entre organisateurs ou sur simple similarité du titre. Les changements sans ancienne date explicite, changements simultanés de lieu, URL modifiée et doublons historiques ambigus restent à résoudre. Cette étape n’équivaut pas à une réconciliation universelle.

Validation : 72 tests unitaires réussis ; TypeScript, lint ciblé et build réussis. Sur Worker isolé, import d’un lot de report puis vérification de l’agenda/API et du calendrier sous l’ancien identifiant : réussi. Suite isolée : sept scénarios réussis, un scénario de collecte volontairement ignoré sur mobile pour respecter la cadence de la source commune. Aucun appel externe de collecte ni mutation du catalogue réel dans cette recette.

Le 503 transitoire de la recette précédente a été identifié comme un redémarrage du Worker pendant une requête POST (message Wrangler). Le lanceur copie désormais le build dans son répertoire temporaire pour isoler aussi les fichiers surveillés ; aucune répétition automatique d’une écriture n’est ajoutée.

À 00 h 44 Europe/Paris, rapport hebdomadaire `not-started` et deux timers actifs ; prochain passage principal lundi 21 septembre à 20 h. La preuve du déclenchement naturel ne peut pas être anticipée. Pas de déploiement ; plan normatif inchangé.

## Phase 6 — revue des doublons intersources, 21 septembre 2026

Nouvelle page protégée `/editor/duplicates`, reliée au bureau. Regroupement des fiches publiées à venir/en cours de sources différentes sur titre normalisé, jour parisien, lieu et ville. Comparaison des dates brutes avec fuseau, fin, statut, prix inconnu/gratuit et date d’observation ; liens vers les références officielles et les fiches éditoriales. Distinction entre même instant annoncé, horaires divergents et horaire non confirmé. Suggestions uniquement : aucun masquage, fusion, alias ou changement public automatique.

Lecture seule du catalogue à 00 h 55 Europe/Paris : 962 enregistrements examinés, 14 groupes candidats ; sept avec horaires divergents et sept avec au moins un horaire inconnu. Ces résultats ne sont donc pas quatorze doublons confirmés. Comparaison bornée à 5 000 fiches, dépassement explicitement signalé ; pagination de dix groupes. Variantes importantes de titres/lieux et dates différentes peuvent rester non détectées.

Validation : 77 tests unitaires réussis, TypeScript, lint ciblé et build réussis. Neuf scénarios d’intégration réussis, un scénario de collecte ignoré sur mobile comme précédemment. Accès anonyme sans faits privés, liens vers l’édition, prix inconnus préservés, absence de mutation et largeur mobile contrôlés ; capture mobile inspectée. Une exécution intermédiaire a encore rencontré un redémarrage Wrangler pendant un POST malgré l’isolation des fichiers ; la stabilité du serveur de test reste à surveiller, sans retry automatique des écritures.

Aucune mutation du catalogue réel, aucun déploiement, plan normatif inchangé. Prochain travail de phase 6 : décision de rapprochement persistante et réversible, résolution des anciens liens, puis preuve du déclenchement hebdomadaire naturel. La revue seule ne clôture pas le dédoublonnage.

## Stabilisation de la revue intersources — 21 septembre 2026

La dernière variante utilisant la navigation client Vinext échouait encore à ouvrir la comparaison dans les tests, malgré le succès d’une variante précédente. Les liens éditoriaux concernés utilisent désormais un composant `EditorLink` à navigation documentaire complète, avec nouvelle vérification serveur de l’identité et des données. Aucune règle de lint désactivée.

Le lanceur abandonne le serveur CLI à rechargement automatique pour `unstable_dev` de la version Wrangler installée, en mode test avec `watch: false` et registre de développement désactivé. Build copié, base et identité restent isolés. Arrêt via l’API dans `finally`, puis suppression de la base jetable. Aucune répétition automatique des POST ; API expérimentale à revalider lors d’une mise à jour de Wrangler.

Validation sur cette version : TypeScript et lint ciblé réussis, build produit réussi ; neuf scénarios isolés réussis et un scénario de collecte volontairement ignoré sur mobile. Les erreurs réseau de récupération des métadonnées `Request.cf` ont utilisé le repli local de Wrangler sans faire échouer les tests ; les métadonnées du réseau Cloudflare réel ne sont pas testées. Le succès de ce passage ne constitue pas une garantie générale d’absence de panne.

La comparaison intersources est utilisable ; la décision persistante de fusion et la résolution réversible des anciens liens restent à implémenter. Aucun rapprochement appliqué au catalogue réel, aucun déploiement.

## Phase 6 — panne DNS du passage hebdomadaire, 25 septembre 2026

Contrôle du déclenchement désormais écoulé : campagne démarrée par systemd le 21 septembre à 22 h 52, quatre tentatives épuisées pour chacune des dix sources le 24 septembre, `needs-attention`. Les journaux du Worker identifient une résolution DNS temporairement indisponible ; les messages « internal error » seuls masquaient ce diagnostic. Les deux timers restent actifs, prochain passage principal le 28 septembre à 20 h.

Contrôle préalable DNS ajouté dans le planificateur : attente bornée, rapport `waiting-network`, diagnostic et compteur de reports, temporisation d’une heure, aucune tentative source consommée si le DNS est indisponible avant lancement. Les anciens échecs restent conservés ; ni réinitialisation du budget épuisé ni maquillage de la campagne historique. Une panne après le contrôle DNS peut toujours faire échouer une tentative. Pas de modification de la configuration réseau du système.

Le réseau fonctionne au contrôle actuel. Rafraîchissement manuel ESN réussi, une occurrence/une image ; deux autres entrées exclues pour lieu non vérifié. Vérification indépendante de l’API publique : CosmoHike Mont Thou du 27 septembre, collecte du 25 septembre à 13:23:08 UTC. Il s’agit d’une preuve de récupération manuelle, pas de réussite du passage hebdomadaire.

Validation : suite `npm test` réussie (17 fichiers rapportés par le runner de cette session), quatre tests ciblés exécutés directement réussis, dont panne DNS, temporisation, absence de consommation du budget, retour du réseau, limites de tentatives et récupération d’un reçu interrompu. TypeScript et lint ciblé réussis. Changement du planificateur local uniquement, aucune modification du Worker livré ni déploiement. La fusion réversible des doublons reste à réaliser après cette correction prioritaire de la collecte. Plan original inchangé.

## Phase 6 — fusion réversible des doublons, 23 décembre 2026

`/editor/duplicates` enregistre désormais une décision de fusion entre deux fiches de sources différentes et permet de l’annuler. Nouvelle table `event_merges` (migration `0003_event_merges.sql`, une seule décision active par doublon), écrite par `/api/editor/merges`. Les deux fiches restent intactes : l’agenda masque le doublon, son ancienne page redirige vers la fiche gardée, et l’API, le calendrier et les favoris résolvent l’ancien identifiant. Les alias ESN sont résolus avant et après la fusion. Audit de la fusion et de l’annulation par déclencheurs SQL, dans l’historique existant.

Contrôles côté serveur : correspondance recalculée sur les faits actuels, révisions des deux fiches, note obligatoire, confirmation si les horaires diffèrent, refus des chaînes. Une fusion dont les fiches ont divergé est signalée, sans annulation automatique.

Validation : 84 tests unitaires réussis dont six nouveaux, TypeScript, lint et build réussis. Onze scénarios isolés réussis, un scénario de collecte ignoré sur mobile ; fusion, ancien lien et annulation couverts sur bureau et mobile, captures inspectées. Dix scénarios visiteur réussis sur la prévisualisation locale. Les 503 intermittents de la suite avaient une cause précise : un POST refusé avant lecture de son corps ferme la connexion, que le proxy de Wrangler réutilise. Les requêtes refusées partent maintenant sans corps : trois passages sur trois en échec avant, cinq sur cinq réussis après, sans relance automatique.

Migration appliquée à la base locale après sauvegarde ; aucune fusion enregistrée dans le catalogue réel, aucun déploiement, plan original inchangé. Restent ouverts en phase 6 : preuve d’un passage hebdomadaire naturel réussi, mémorisation des suggestions rejetées, affichage public des sources fusionnées. Les phases 7 à 10 suivent la feuille de route produit.
