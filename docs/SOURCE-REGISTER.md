# Source register and expansion queue

Status reviewed 10 September 2026. A candidate is not a live integration. Runtime source switches and cadence are in `lib/events/sources.ts`.

| Source                                                                                                 | Areas                                                            | Planned cadence                | Current evidence / next work                                                                                                       |
| ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| [Ninkasi](https://www.ninkasi.fr/agenda/)                                                              | Concerts, parties, quizzes, social activities, sports screenings | Daily                          | Live collector: 72 local venue/date occurrences; 5-page cap reached. Add continuation and explicit times/ticket conditions.        |
| [ESN CosmoLyon](https://www.esnlyon.org/page/2334789-nos-evenements)                                   | Erasmus, newcomers, walks, social activities                     | Daily                          | Live collector: public calendar endpoint, 2 upcoming local events. Latest subsequent attempt timed out; prior events retained.     |
| [Crous Lyon](https://www.crous-lyon.fr/evenement/freestival-2026-le-festival-de-la-rentree-lyonnaise/) | Student festivals, culture, support activities                   | Daily                          | Live public calendar adapter: 1 Lyon event, 2 Saint-Étienne records excluded.                                                      |
| [Ville Morte](https://villemorte.fr/agenda/)                                                           | Independent concerts, underground culture                        | Daily                          | Public API adapter implemented; feed returned zero upcoming events. New agenda mechanism needs investigation.                      |
| [Shotgun Lyon](https://shotgun.live/fr/cities/lyon)                                                    | Clubs, DJs, parties, festivals                                   | Daily; later near-event checks | Priority integration blocked by server-request security checkpoint. Obtain permitted accessible API/feed. Do not claim integrated. |
| [Lyon Campus](https://www.lyoncampus.com/sortir/agenda)                                                | Students, sport, cultural discounts, practical activities        | Daily                          | Calendar HTML identified; legal page restricts copying/republication. Seek authorised feed.                                        |
| [ONLYLYON tourism](https://www.visiterlyon.com/sortir/l-agenda/tous-les-evenements)                    | Exhibitions, visits, festivals, sport, culture                   | Daily                          | Investigate licensed APIDAE/DATAtourisme access and exact Lyon geography.                                                          |
| [Erasmus Place Lyon](https://erasmusplace.com/en/nord/lyon/events/)                                    | Erasmus, social, parties                                         | Daily                          | Validate actual venues; a Lyon category URL alone is insufficient.                                                                 |
| [Office des sports de Lyon](https://oslyon.com/)                                                       | Sport participation, clubs, activities                           | Weekly; dated events daily     | Identify a current permitted feed and preserve booking/equipment conditions.                                                       |
| [Transbordeur](https://www.transbordeur.fr/)                                                           | Concerts, club nights                                            | Daily                          | Official homepage inspected; event-detail adapter not yet built.                                                                   |
| [Ville de Lyon agenda](https://www.lyon.fr/agenda)                                                     | Culture, neighbourhood events, sport                             | Daily                          | Official listing inspected; find structured detail/API access.                                                                     |
| [Lyon 1 student agenda](https://etu.univ-lyon1.fr/activites/agenda-et-actualites)                      | Campus, associations, culture, sport                             | Daily                          | Discovered official page; adapter pending.                                                                                         |
| [Lyon 3 agenda](https://www.univ-lyon3.fr/agenda-1)                                                    | University, culture, student life                                | Daily                          | Discovered official page; adapter pending.                                                                                         |
| [UCLy rentrée](https://www.ucly.fr/preparez-votre-rentree-2026/)                                       | Arrival and campus activities                                    | Weekly; events daily           | Discovered official page; extract only real dated events with geography.                                                           |
| [Lyon 2 international student resources](https://cief.univ-lyon2.fr/scolarite/culture-sante-sport)     | Culture, wellbeing, university sport                             | Weekly                         | Discovery reference for responsible university services; not a dated-event feed.                                                   |

## Further discovery priorities (URLs and rights not yet verified)

Le Marché Gare; La Rayonne/CCO; Le Périscope; Le Sonic; Le Petit Salon; Le Sucre (prior unrelated-content warning); HEAT/H7; Les SUBS; Le Rize; Bibliothèque municipale de Lyon; Musée des Confluences; Musée des Beaux-Arts; Institut Lumière; SUAPS Lyon 1/2/3; university student associations; Lyon4Water; public language exchanges; official festivals and running/sport organisers.

Secondary editorial discovery: Lyon CityCrunch, Le Petit Paumé, Le Bonbon Lyon, Petit Bulletin. Do not bulk-copy editorial descriptions or images; locate primary event evidence and assess permitted reuse.

## Coverage rules

Measure enabled/validated sources and events by category, including daytime and alcohol-free participation. Sports screenings must not masquerade as opportunities to play sport. Separate weekly recurring activity schedules from confirmed occurrences. Preserve student/membership/age restrictions, access conditions, source freshness and cancellations when the adapter can substantiate them. Never fill a missing field just to make a card look complete.

## Verified refresh — 10 September 2026, later session

- **ESN CosmoLyon:** refreshed successfully; 3 upcoming local events, including CosmoCafé des langues at AlternatiBar. Source filter: `/en/events?source=esn`.
- **Erasmus Place Lyon:** enabled source-specific sitemap adapter. Public `evenement-sitemap.xml` exposes 7 Lyon event URLs; all 7 detail pages parsed and validated, with explicit Café Oz Lyon venue, real dates and overnight Europe/Paris conversion. Conditional free entry is not converted into unconditional zero price. Source filter: `/en/events?source=erasmus-place`.
- **Crous Lyon:** refreshed successfully; 1 local festival, non-Lyon events excluded. Source filter: `/en/events?source=crous`.
- **Erasmus Party in Lyon:** exact official site identified as https://www.erasmuspartyinlyon.com/tickets. Public Wix page assets reference `https://shotgun.live/events/white-party-erasmus-international-students-loftclub-lyon?utm_source=website`. The linked page returns Vercel Security Checkpoint; no date invented from the URL. Organisation registered separately; event import remains blocked.
- **Shotgun supported route:** official organiser API documentation: https://support-pro.shotgun.live/hc/en-us/articles/33561354477970-Find-your-Organizer-id-and-API-token. Requires authorised organiser credentials. It is not evidence of a public citywide API. The Events API documentation link currently returns 404 through the research browser. Official widgets are documented at https://pro.shotgun.live/en/blog/updated-organizer-page. No access-control bypass, token guessing, proxy rotation or challenge solving implemented.

## Recherche et intégrations — 16 septembre 2026 (état actuel)

Les chiffres historiques ci-dessus ne décrivent plus la couverture actuelle. Voir COLLECTION.md pour les derniers résultats et limites.

| Source | État actuel |
| --- | --- |
| [Lyon 2 Culture](https://www.univ-lyon2.fr/vie-des-campus/culture-lyon2/agenda) | Intégrée, priorité étudiante ; dates/plages, campus et images. |
| [Marché Gare](https://marchegare.fr/agenda) | Intégré, agenda et JSON-LD des fiches avec images. |
| [La Rayonne](https://larayonne.org/agenda/) | Intégrée, heures explicites et images ; dernier passage partiel, 14 détails en échec. |
| [Périscope](https://www.periscope-lyon.com/concerts/) | Intégré ; salles vérifiées sur la page officielle du lieu ; une image manquante. |
| [Sciences Po Welcome Days](https://www.sciencespo-lyon.fr/welcome-days-2026/) | Priorité de recherche : 14–18 septembre, accueil incluant internationaux ; adaptateur restant à créer avec validation du campus. |
| [Lyon 1](https://etu.univ-lyon1.fr/activites/agenda-et-actualites) | Source étudiante pertinente ; détail requis, pas d’année déduite d’une date de publication. |
| [Lyon 3](https://www.univ-lyon3.fr/agenda-1) | Agenda mêlant annonces et événements ; qualification et localisation nécessaires. |
| [CIEF Lyon 2](https://cief.univ-lyon2.fr/scolarite/programmation) | Public international ; programme/inscriptions mensuelles, pas encore de flux daté intégré. |
| [INSA](https://www.insa-lyon.fr/fr/agenda) | Données datées présentes ; filtrer notamment soutenances et vérifier les lieux. |
| [Alliance française](https://www.aflyon.org/espace-culturel/) | Public international pertinent ; adapter les publications culturelles datées. |
| [Toc Toc Ici](https://www.talktalkici.fr/) | Échanges linguistiques ; agenda renvoyant vers Meetup, pas d’import des membres. |
| [Les SUBS](https://www.les-subs.com/agenda/) | Plusieurs séances par événement : adaptateur par séance nécessaire. |
| [Transbordeur](https://www.transbordeur.fr/) | Requête directe refusée (403), non intégré. |
| [Shotgun Lyon](https://shotgun.live/fr/cities/lyon) | Dernière requête directe 429 après checkpoint antérieur ; source désactivée, aucun contournement. |

ESN, Erasmus Place et Crous restent prioritaires et récupèrent désormais les références d’image. Lyon Campus reste désactivé en attente de voie de réutilisation autorisée. Le calendrier cafés culturels du Périscope ne publie actuellement aucun événement ; les anciens liens ne constituent pas une programmation actuelle.

## Mise à jour — 17 septembre 2026

- **ESN CosmoLyon :** défaut des adresses vides corrigé ; 5 fiches publiques récupérées avec image, voyage à Chambéry compris. La ligne de lieu explicite complète le champ structuré. La place des Terreaux est vérifiée sur https://mairie1.lyon.fr/lieu/contemporaine-19eme-20eme/place-des-terreaux .
- **Erasmus Place Lyon :** intégration du sitemap officiel https://erasmusplace.com/voyage-sitemap.xml ; 11 voyages au départ de Lyon s’ajoutent aux 7 événements. Dates de départ/retour, destinations et images ; exemple https://erasmusplace.com/region/lyon/voyages/journee-erasmus-a-annecy-et-aix-les-bains-ann260926ly/ .
- **Shotgun :** statut désormais activé avec transport navigateur local ; l’ancien diagnostic « désactivé » est historique. Chrome a lu agenda paginé et JSON-LD des fiches, là où HTTP simple reçoit 429. La protection peut réapparaître : 133 détails lus avant interruption initiale, 129 occurrences métropolitaines récupérées avec leurs images et horodatages. Reprise partielle prise en charge ; aucune couverture exhaustive revendiquée. Ni CAPTCHA résolu, ni session privée utilisée. Voir COLLECTION.md pour l’exploitation et ses limites.

### Vérification Lyon 1 — 18 septembre 2026

Deux détails officiels confirment des dates avec année explicite : [soirée de rentrée à La Rayonne](https://etu.univ-lyon1.fr/agenda/soiree-de-rentree-rendez-vous-a-la-rayonne-le-24-septembre), le 24 septembre 2026 de 18 h à 23 h 59 dans la liste des horaires, au 7 rue Henri Legay à Villeurbanne ; [table ronde Arqus](https://etu.univ-lyon1.fr/actualites/le-reseau-electrique-de-demain-une-table-ronde-participative-pour-toutes-et-tous), le 21 septembre 2026 de 16 h à 18 h au Théâtre Astrée. La première impose une carte étudiante Lyon 1 : ne pas annoncer une gratuité inconditionnelle. Cette source reste candidate, sans adaptateur intégré ; extraire les horaires du détail, vérifier les lieux et les images avant import, sans déduire l’année de la publication.
