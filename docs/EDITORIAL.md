# Editorial desk

Open http://localhost:3000/editor and choose **Sign in with ChatGPT**. The Sites development plugin simulates a local identity; `.dev.vars` allows that identity only in this workspace. The local preview is bound to loopback.

For hosted use, configure `EDITOR_USER_IDS` with the comma-separated stable IDs of actual authorised ChatGPT users on this Site. Missing/empty configuration denies editor access. Do not deploy `local_seedy` as an authorised identity. Production must use the Sites gateway, which supplies authenticated identity headers; never expose an origin that trusts arbitrary caller-supplied identity headers.

## Available controls

- Source health: each registered source, enabled/disabled state, cadence, latest attempt, result, count, source notes and raw collection diagnostics. Enabled sources are marked overdue after two cadence intervals without an attempt. A recent failed attempt is still shown as failed. Counts are collection totals, not upcoming-only counts. Truncation remains visible in diagnostics.
- Review events in pages of 20, or filter source changes requiring review.
- Correct titles and venues, hide or republish an event. A saved correction protects the event payload from source refreshes.
- Latest source facts remain separate. A changed source payload flags a protected event for review; changes only to fetchedAt do not create review flags.
- Use latest source facts to restore the source payload and remove manual protection. Visibility follows the form selection, so restoration does not automatically republish a hidden event.
- Recent audit history records editor ID, timestamp, before and after facts/visibility/protection. The database trigger records successful editorial updates atomically. Collection refreshes do not create editorial audit entries.

Every write verifies editor identity and same-origin JSON requests. An event revision prevents a form opened before another edit or collection from overwriting newer data. Reload after saving or a conflict.

## Database rollout

Apply generated migrations in order. Existing local databases already have 0000; this increment applies `drizzle/0001_deep_the_santerians.sql`, which backfills source snapshots and installs the audit trigger. Hosted schema migrations must be included in the deployment archive.

## Remaining work

The editorial desk is English only. Audit search, notifications and separate editorial roles remain planned. Cross-source duplicates are merged by an editor (see below). Without an explicit previous date, a source date change can produce a new occurrence rather than a review flag on the old one. Full editorial browser interaction/accessibility review is still pending.

## Comparaison des sources — 20 septembre 2026

Chaque fiche collectée propose une comparaison repliable entre l’enregistrement sauvegardé et le dernier instantané source : titre, lieu, ville, départ, dates et précision, prix, statut, catégories, références officielle et image, introductions FR/EN. Les écarts sont signalés textuellement, sans dépendre d’une couleur. Les dates brutes conservent leur fuseau explicite ; une fin ou un prix inconnu reste inconnu. La date de collecte, le lien officiel et la dernière note de vérification sont disponibles.

La comparaison ne reflète pas les saisies non sauvegardées. Un écart peut être une correction volontaire, pas nécessairement une nouveauté de la source. Restaurer reprend tout l’instantané source, y compris l’absence de textes éditoriaux et de note de vérification ; l’avertissement explicite ce comportement préexistant. Les fiches manuelles n’affichent pas de comparaison avec un collecteur inexistant.

## Visitor reports (14 September 2026)

Event details now include bilingual anonymous reporting. The desk lists up to 50 reports, prioritising open reports, and links **Review this event** to its edit form. Verify the claim using official information, save any required event correction, then mark the report resolved. Dismiss unsupported or duplicate reports. Resolution does not itself alter an event. Closed reports retain the original submission, status, reviewer ID and timestamp; conflicting resolutions require reloading.

Report submission is restricted to published event IDs, same-origin JSON and 10–1,500 characters of detail. Identical open reports are suppressed and each event accepts at most ten submissions in a rolling 24-hour window. No reporter identity, email or IP address is collected. This limit is intentionally simple; stronger spam prevention and report pagination remain follow-on work. All report contents are untrusted claims and rendered as text.

Apply `drizzle/0002_odd_mother_askani.sql` after prior migrations before running this version. This migration is already applied locally. User-submitted reporting is no longer part of the remaining-work list above; richer editorial fields and reconciliation remain outstanding.

## Édition enrichie — 19 septembre 2026

Le formulaire permet maintenant de corriger début/fin, précision date ou horaire, ville, prix EUR, catégories et statut. Les dates avec horaire exigent un fuseau explicite ; le serveur rejette les formats incohérents et les fins antérieures au début. Prix vide = inconnu, zéro = gratuit confirmé. Référence HTTPS et note de vérification obligatoires pour le formulaire enrichi. Identité, source originale et date de collecte restent inchangées ; la référence de correction et sa date apparaissent séparément dans le détail public, la note reste dans le bureau/historique.

État Brouillon ajouté aux états Publié/Masqué. Les brouillons sont privés, y compris via les alias ESN. La restauration depuis la source resynchronise aussi les colonnes de date, précision et ville ; la visibilité choisie reste respectée. Les écritures conservent le contrôle de révision et l’audit atomique existants. Aucun changement de schéma nécessaire pour ces champs JSON et la colonne de publication déjà textuelle.

Validation : tests en base temporaire des colonnes/payload, conflits, provenance, restauration et audit ; rejet de faits invalides et distinction gratuit/inconnu ; isolation des brouillons/alias. Formulaire rendu avec l’identité de développement locale et écriture anonyme refusée (403), sans mutation du catalogue réel.

Restent : création de nouvelles fiches, workflow éditorial plus complet, traduction du bureau et gestion des contenus FR/EN, comparisons source enrichies. Les anciens paragraphes qui classent date/prix/catégorie comme non éditables sont historiques.

## Manual creation and bilingual introductions

The protected editorial desk offers a collapsible creation form. Creation always saves a locked **private draft**, together with an audit entry in a single D1 batch. Publishing requires opening that draft and explicitly changing its visibility. The official HTTPS reference, complete verified facts and a verification note are required. The evidence URL defaults to the official URL on creation. Unknown prices and times remain unknown.

A stable identity rejects repeated submissions with the same URL, start and venue; cross-source duplicate detection still needs editorial review. Trips outside Lyon require the trips category and a declared departure location containing Lyon, which the editor must verify against the reference. Optional image URLs must share the official event host; externally hosted publisher CDNs are not accepted by this manual form yet.

French and English introductions are optional, limited to 1,200 characters per language, and rendered as plain text only in the requested language. Write original factual summaries from verified references. Missing translations remain absent; the editor shows coverage. No automatic translation or catalogue backfill is implemented. Manual events have no collector snapshot to restore.

Creation validation and SQL persistence are tested against temporary SQLite. A full browser submission against D1 remains to be verified without contaminating the real catalogue with fixtures.

## Recette reproductible

`npm run test:editorial` exécute les parcours création/publication/masquage, conflits, traductions, audit et restauration sur le Worker compilé avec une base D1 jetable, sans modifier le catalogue local. Six scénarios Chrome bureau/mobile simulé réussis le 21 septembre 2026. Voir BROWSER-VALIDATION.md pour les limites et l’erreur transitoire observée au premier passage. L’authentification réelle hébergée et l’accessibilité exhaustive restent à vérifier.

## Revue des doublons intersources

Depuis le bureau, **Possible duplicates across sources** ouvre `/editor/duplicates`, avec le même contrôle d’accès. Les suggestions partagent titre normalisé, jour parisien, lieu et ville entre sources différentes. Comparez références, heures, prix et statut avant d’ouvrir **Review this record**. Un prix inconnu n’est pas gratuit ; deux horaires distincts peuvent correspondre à des séances distinctes.

La page compare les fiches publiées à venir/en cours, par groupes de dix. Jusqu’à 5 000 fiches sont examinées ; une limite atteinte est annoncée. Les différences de titre, d’adresse ou de date ne sont pas rapprochées approximativement.

### Fusionner et annuler

Appliquer d’abord `drizzle/0003_event_merges.sql`, après les migrations précédentes.

1. Ouvrir **Merge two of these events** sous un groupe, choisir la fiche à garder et le doublon, puis noter la vérification faite (10 caractères au moins). Si les horaires diffèrent, confirmer qu’il s’agit d’une seule séance.
2. Seule la fiche gardée reste dans l’agenda. L’ancienne page redirige vers elle (redirection temporaire). L’API, le calendrier, les favoris et les sélections partagées qui utilisent l’ancien identifiant reçoivent les faits de la fiche gardée. Le filtre par source la trouve aussi par la source du doublon.
3. **Active merges**, en bas de page, liste les décisions en cours. **Undo merge** rétablit les deux fiches ; la décision annulée reste en base et une nouvelle fusion est possible.

Aucune des deux fiches n’est modifiée et la collecte continue de les actualiser. Fusion et annulation figurent dans l’historique du bureau, sous l’identifiant du doublon. Une fusion est refusée si une fiche a changé depuis l’affichage, si l’une est déjà fusionnée, ou si d’autres fiches ont été fusionnées dans le doublon : annuler d’abord ces décisions.

Si les fiches ne correspondent plus après une collecte ou une correction, la décision est signalée mais reste active jusqu’à son annulation. Masquer la fiche gardée masque aussi l’ancien lien.

Limites : le rejet d’une suggestion n’est pas mémorisé, la page publique ne cite que la source de la fiche gardée, et un favori enregistré sous les deux identifiants apparaît deux fois.
