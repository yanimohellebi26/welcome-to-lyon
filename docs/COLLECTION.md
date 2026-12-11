# Event collection operations

## Product flow

Home/agenda -> internal event detail -> optional official booking/registration. The organiser directory is not the product.

## Implemented

- Source registry in `lib/events/sources.ts` with daily/weekly cadence and enable switches.
- Ninkasi public JSON-LD; ESN public calendar endpoint discovered in its page; Crous and Ville Morte public Events Calendar APIs.
- Source-bounded requests, no redirect following, 15-second timeout, one retry for transient failures, 3 MB limit, source-specific pagination bounds (Ninkasi: 60 listing pages; venue detail adapters: 80 details), pacing between pages.
- Store factual titles, source URL, date precision, venue/locality and fetch time in D1. No imported descriptions, member information, contact numbers, reviews or downloaded artwork copies. Publisher-hosted image URLs are referenced with provenance; this does not establish a reuse licence.
- Generic schema prices are deliberately not treated as confirmed admission prices. Detailed ticket-tier extraction remains required.
- Transactional per-source upsert and health log. Failed/empty runs preserve prior events. Cancellation metadata recognised when supplied.
- Exact occurrence identity deduplicates reruns. Cross-source merging and changed-date reconciliation remain review work; this is not a completed deduplication/review system.
- Read-time retrieval sees database updates without rebuilding.

## Current evidence (10 September 2026)

- Ninkasi: 72 Lyon/metropolitan event occurrences from 60 structured records over 5 pages; pagination cap reached, coverage incomplete. A rerun updated records without duplication.
- ESN: 2 public upcoming events imported; a later run timed out, existing records retained. Bounded transient retry subsequently added.
- Crous: 1 Lyon event accepted, 2 Saint-Étienne events rejected. All-day festival retained as September 18–19, not UTC-shifted or advertised as a midnight start.
- Ville Morte: public API returned zero upcoming records. Recorded as extraction failure requiring review; no deletion.
- Shotgun: direct server requests returned a Vercel Security Checkpoint. Disabled until an accessible permitted feed/API is available. No checkpoint bypass implemented.
- Lyon Campus: event pages identified, but legal page restricts republication. Investigate permitted feed/permission.

## Scheduling

Local user-systemd unit files are in `ops/systemd/`. The preview service binds only to 127.0.0.1. Daily timer: 07:17 Europe/Paris; missed runs caught up on next user-session activation. The collector skips sources not yet due (24 or 168 hours). The machine must be running with the user service manager available. This is local automation, not a cloud availability guarantee.

GitHub Actions fallback is in `.github/workflows/collect-events.yml`, daily at 05:17 UTC. It is NOT operational until pushed to an enabled GitHub repository with `COLLECTOR_ORIGIN` and `COLLECTOR_SECRET`. Owner-only Sites may additionally block an external scheduler at their access gateway; verify deployed access before relying on this path. Prefer a native Worker scheduled handler for eventual hosted operation.

## Commands

- `npm run collect`: refresh sources that are due.
- `npm run collect -- --force`: authenticated manual refresh (minimum 60 seconds between source attempts).
- `npm run test`: parser/domain regression tests.
- `systemctl --user list-timers welcome-to-lyon-collect.timer`
- `journalctl --user -u welcome-to-lyon-collect.service`
- Stop local automation: `systemctl --user disable --now welcome-to-lyon-collect.timer`
- Stop preview: `systemctl --user stop welcome-to-lyon-preview.service`

The random local secret lives in ignored `.dev.vars`, never in source control. Remote deployment needs a separate secret. Public collection requests without the credential are rejected.

## Remaining gates

Expand beyond initial source coverage, reconcile changed dates/cross-source duplicates, source-specific prices/hours/genres, editorial review and history, source failure alerts, distributed collection locking, complete bilingual taxonomy, browser QA, deployed scheduler/cache proof.

## Erasmus Place and source visibility update
The daily Erasmus Place adapter follows its official event sitemap (maximum 25 Lyon event detail pages), checks the actual displayed venue city, parses the French event date and converts explicitly published local times using Europe/Paris. Overnight end dates are retained, and ambiguous DST hours are not invented. It imports 7 validated events in the latest verified run. Source filters expose ESN, Crous and Erasmus Place separately.

Erasmus Party in Lyon's official ticket page uses a Shotgun embed. Its event is still blocked by the upstream security checkpoint; see SOURCE-REGISTER.md for exact evidence and the supported organiser API route.

A structurally valid calendar API with `events: []` and `total: 0` is logged as `empty`, not as an extraction failure. Malformed or missing structured data continues to fail without removing stored events.

## Extension vérifiée — 16 septembre 2026

À la demande explicite de l’utilisateur : images réelles des événements et élargissement des sources, en priorité étudiantes/internationales. ESN, Erasmus Place, Crous et Lyon 2 passent avant les sources généralistes dans le registre et la collecte. Les cartes et détails affichent les images officielles disponibles, avec attribution et repli sans image en cas d’erreur.

Nouveaux adaptateurs : Lyon 2 (dates/plages explicites, campus Lyon/Bron), Marché Gare (JSON-LD des détails), Rayonne (date, heure et code postal explicites), Périscope (date/heure et salle officielle). Les programmes hors les murs sans localisation certaine sont exclus. Aucun tarif ni horaire manquant n’est inventé.

Derniers résultats de collecte : Ninkasi 413 occurrences avec image en 40 pages, sans troncature ; Lyon 2 19/19 images ; Périscope 20/19 images ; Rayonne 44/44 images, avec 14 détails en échec et conservation des fiches précédentes. Marché Gare : 26/26 lors du rafraîchissement précédent ; Erasmus Place 7/7 ; ESN 1/1 ; Crous 1/1. Ville Morte : flux explicitement vide. Ces nombres ne sont pas un total dédupliqué entre sources.

Instantané de l’API publique après collecte : 583 occurrences à venir/en cours, 582 références d’image. Il inclut les fiches antérieures conservées et ne représente pas uniquement les résultats du dernier passage. Les disparitions des programmes et changements de date restent à réconcilier.

Le CLI appelle chaque source séparément (180 secondes maximum par source), poursuit les autres sources en cas d’échec et accepte `--source=esn --force`. Le service local autorise 30 minutes pour la séquence complète. La lecture par curseur enlève la coupure silencieuse après 1 000 lignes en base. Les horodatages de récupération d’image seuls ne provoquent pas de faux changement éditorial.

## ESN, voyages et transport navigateur Shotgun — 17 septembre 2026

### Correction ESN et extension voyages demandée par l’utilisateur

L’adaptateur rejetait les adresses structurées vides. Il exploite désormais la ligne explicite de localisation de la description, sans conserver les coordonnées des bénévoles. Place des Terreaux est résolue grâce à la fiche officielle de la mairie du 1er ; une mention de Lyon ailleurs dans un texte ne suffit pas. La fenêtre de découverte couvre 365 jours. Le diagnostic indique les exclusions publiques, sans exposer de contenu privé.

La nouvelle catégorie `trips` s’affiche « Voyages / Excursions » en français et « Trips & excursions » en anglais. À la demande expresse de l’utilisateur, les voyages ESN et Erasmus Place sont acceptés hors métropole, avec leur destination réelle. Pour Erasmus Place, le sitemap `voyage-sitemap.xml` s’ajoute aux événements ; un départ de Lyon doit aussi être explicite sur la fiche. Les dates de départ/retour et le lieu de départ sont conservés, sans déduire un tarif universel d’un prix membre ou d’un tarif « à partir de ».

Résultat vérifié : 5 événements ESN sur 5 publics, tous avec image, dont l’excursion au lac du Bourget/Chambéry. Erasmus Place : 18 fiches avec image, dont 11 voyages. Le filtre Voyages contient donc 12 occurrences. Ce résultat porte sur le programme public observé, pas les groupes privés ou les annonces non datées.

### Shotgun : transport local Chrome

Les requêtes HTTP simples restent bloquées (429), mais Chrome local a pu lire les pages publiques et leur JSON-LD. `npm run collect -- --source=shotgun --force` utilise désormais `scripts/shotgun-browser.mjs`, puis transmet uniquement les faits structurés au point d’import authentifié. Le Worker ne lance pas de navigateur lui-même. `COLLECTOR_CHROME` peut remplacer `/usr/bin/google-chrome`.

Le navigateur utilise un profil temporaire isolé, le sandbox normal et des requêtes espacées. Il ne récupère ni compte utilisateur ni jeton tiers. Une fiche refusée est différée ; le passage s’arrête après trois refus consécutifs ou dix erreurs au total, selon le mécanisme détaillé plus bas. Les liens de l’agenda et des détails sont bornés à Shotgun ; maximum 40 pages d’agenda et 550 détails. L’import valide les dates, lieux, origine et références d’image, avec priorité de catégorie aux soirées Erasmus/étudiantes.

Une interruption après 133 détails a été constatée lors du premier passage. Les pages publiques déjà obtenues ont permis de récupérer 129 événements de la métropole, tous avec image. La couverture est donc partielle ; 404 liens avaient été découverts, ce qui n’est pas un nombre d’événements locaux validés.

La reprise réutilise les documents de `work/shotgun-cache/` pendant au maximum une heure pour les agendas et 48 heures pour les détails. Chaque fiche et image garde l’horodatage réel de son observation, y compris quand elle vient du cache. Les écritures du cache sont atomiques ; les réponses de contrôle d’accès n’y sont jamais enregistrées. Un arrêt géré pendant les détails renvoie le lot partiel pour import et marque le passage tronqué. Une terminaison brutale du processus ne garantit pas cet import ; les pages déjà mises en cache restent disponibles pour la reprise. Les fiches antérieures ne sont pas supprimées. Le service local dispose maintenant d’une heure pour la séquence complète. Une source nécessitant Chrome ne peut pas être collectée par un simple appel HTTP sans lot navigateur.

Le périmètre local utilise désormais les 58 communes officielles de la Métropole, et pas seulement une courte liste qui omettait notamment Feyzin et Couzon-au-Mont-d’Or. Source : https://www.grandlyon.com/metropole/les-58-communes-de-la-metropole . Les voyages explicitement catégorisés constituent une exception distincte au filtre local.

Dernière tentative du 17 septembre : erreur réseau Chrome transitoire, puis contrôle d’accès à la page 13 de l’agenda lors d’une nouvelle tentative. Les 129 fiches précédentes sont préservées. Les pages d’erreur Chrome sont maintenant explicitement rejetées avant mise en cache. Le transport est opérationnel par intermittence ; la couverture complète et une exécution quotidienne sans interruption ne sont pas établies. 50 tests, TypeScript, lint ciblé et build validés après ces changements.

### Reprendre les fiches Shotgun connues

`npm run collect -- --source=shotgun --force --resume` autorise la reprise à partir d’agendas validés datant de moins de 48 heures. Cela évite de devoir terminer une nouvelle pagination avant chaque tentative sur les détails connus. Ce mode indique une couverture tronquée si la découverte a plus d’une heure, et ne change jamais les horodatages d’observation des fiches. Le dernier passage a enregistré 134 fiches locales dans son lot ; cumul en base : 140 fiches avec image. Nouveau contrôle d’accès sur un détail : le lot a été sauvegardé sans poursuite des requêtes.

Les occurrences ESN sont désormais réutilisées par URL source et date quand seul le lieu change. Les doublons hérités ne sont plus affichés séparément ; leurs anciens liens continuent à servir les faits canoniques. Les décisions de masquage et les verrouillages éditoriaux restent prioritaires. Cette correction ne fusionne ni sources différentes ni dates différentes.

### Refus ponctuels et statut partiel — suite du 17 septembre

Les détails Shotgun qui présentent un contrôle d’accès sont désormais mis en attente 30 minutes dans un fichier local de reprise. Le collecteur espace les essais suivants et poursuit les autres fiches publiques ; il s’arrête après trois refus d’accès consécutifs ou dix erreurs au total. Une lecture depuis le cache ne remet pas ce compteur à zéro : seule une nouvelle réponse réussie le fait. Aucun profil utilisateur, proxy tournant ni résolution de CAPTCHA n’est utilisé.

Les lots tronqués ou comportant des détails en échec portent maintenant le statut `partial` dans les journaux et le bureau éditorial. Les statuts `success`, `empty` et `failed` restent distincts. Les données valides d’un lot partiel sont enregistrées ; le succès d’écriture ne signifie pas que la source a été entièrement collectée.

### Persistance de la reprise — 18 septembre 2026

Le cache est désormais conservé dans `work/shotgun-cache/`, hors versionnement, plutôt que dans `/tmp`. Le nettoyage des fichiers temporaires ne fait plus perdre les pages validées et les délais de reprise. Les durées de validité et les horodatages originaux restent inchangés ; le profil Chrome reste temporaire et isolé. Les décomptes du 17 septembre ci-dessus sont historiques, pas un inventaire courant.

Passage achevé du 18 septembre : 413 liens découverts, 405 détails extraits, 396 événements locaux importés avec image ; 9 exclusions de validation et 8 détails en échec. Statut `partial`, pagination non tronquée. Après import, le catalogue public Shotgun contient 404 occurrences en cours/à venir avec image, anciennes observations conservées incluses.

## Programmation hebdomadaire — 18 septembre 2026

La programmation active remplace désormais les anciens horaires quotidiens décrits plus haut : lundi 20 h Europe/Paris, reprise horaire des seules sources incomplètes, quatre tentatives maximum et rapport persistant. Voir [WEEKLY-COLLECTION.md](WEEKLY-COLLECTION.md) pour les commandes, la disponibilité réelle et les limites de couverture.

## Réconciliation des reports explicites — 21 septembre 2026

Le collecteur conserve les anciennes dates annoncées pour un événement reprogrammé selon [Schema.org previousStartDate](https://schema.org/previousStartDate) et [EventRescheduled](https://schema.org/EventRescheduled). Une correspondance unique source/URL/lieu/ancienne date réutilise l’identifiant existant. La comparaison utilise le dernier instantané source, indépendamment des corrections éditoriales. Les nouvelles dates se publient sur la même fiche si elle est gérée par la source ; une fiche verrouillée conserve ses corrections et demande une revue.

Les conflits d’identité et observations antérieures sont retenus : aucune mise à jour de ces événements, statut de collecte `partial`, diagnostics `reconciliation.issues` dans le bureau et le rapport du collecteur. Les autres événements du lot sont traités. Les compteurs correspondent aux événements effectivement soumis à l’upsert. Aucune fusion intersources ou suppression de doublons historiques n’est effectuée. Une URL portant plusieurs séances reste plusieurs occurrences sans preuve explicite de report. Le rapprochement lit les instantanés de la source en mémoire ; partitionnement nécessaire si le catalogue atteint une taille incompatible avec les limites D1/Worker.
