# Phase 2 — Références et comparaison des concepts

Référence inchangée : sections 4 et 16 de Welcome-to-Lyon-Final-Plan.md. Livrable visuel : [planche et six vues comparées](design/index.html). Date : 14 septembre 2026.

## Méthode et limites

Pages publiques relues via extraction web ; aucun achat, prompt verrouillé, vidéo ou comportement animé revendiqué comme inspecté. Les enseignements ci-dessous sont nos décisions d’application, pas des copies des sites. Les références visuelles externes ne sont pas réutilisées comme actifs. Pinterest renvoie 403 ; les pistes restent signalées comme non inspectées. Un navigateur connecté reste nécessaire pour la revue visuelle finale.

## Planche annotée — 11 références

| Groupe | Référence et source | Observation vérifiable / limite | Leçon et application précise |
|---|---|---|---|
| Mise en page / parcours | [Citylife Madrid](https://www.citylifemadrid.com/) | Entrées préparation, logement, installation, loisirs et économies visibles dans le contenu public | Organiser les raccourcis de l’accueil selon la situation du nouvel arrivant ; donner une place comparable au pratique et aux sorties |
| Interaction / information | [Studentfy FAQ](https://www.studentfy.com/barcelona/faq) | FAQ séparant public, services, conditions et procédures | Réponses courtes, conditions d’accès proches des actions ; appliquer aux aides et admissions, sans reprendre les offres de Barcelone |
| Mise en page / culture | [Visiter Lyon](https://www.visiterlyon.com/) | Catégories culture, gastronomie, événements et crédits photographiques | Introduire les quartiers et découvertes par photographie locale créditée ; pas de photos de tourisme utilisées comme affiche d’événement |
| Interaction / pratique | [Lyon Campus](https://www.lyoncampus.com/) | Recherche, accès par besoins, agenda et aides | Recherche utilisable dès le premier écran, accès « Juste arrivé » ; ne pas faire du pratique une rubrique secondaire |
| Interaction / communauté | [ESN CosmoLyon](https://linktr.ee/cosmolyon) | Agenda et liens de communauté/membre distincts, dont liens historiques | Distinguer événement daté, adhésion et communauté ; ne pas traiter un ancien lien comme un événement à venir |
| Typographie | [Fraunces — Undercase Type](https://fraunces.undercase.xyz/) | Spécimen et histoire d’une famille de titrage expressive | Titres de découverte avec personnalité ; limiter aux titres, laisser dates/prix et formulaires dans la sans-serif |
| Typographie | [DM Fonts — Google Fonts](https://github.com/googlefonts/dm-fonts) | Dépôt de la famille et licence ; page Google Fonts peu exploitable sans JS | Corps, métadonnées, contrôles et chiffres lisibles avec une seule sans-serif ; fichiers OFL locaux conservés |
| Photographie | [Panorama of Lyon — Gregd1957](https://commons.wikimedia.org/wiki/File:Panorama_of_Lyon.jpg) | Photo depuis Fourvière, source et CC BY-SA 3.0 identifiées ; photographie ancienne | Bande photographique secondaire aux actions, crédit visible, aucune prétention à représenter un lieu/événement actuel |
| Mouvement | [MotionSites](https://motionsites.ai/) | Galerie et Aetheris Voyage identifiés ; animation non visionnée | Piste pour une entrée courte titre/photo/actions ; proposition à tester en phase 4, aucune animation de référence copiée |
| Illustration / carnet | [Travel journal — Roxana Ulici](https://ro.pinterest.com/roxanaulici/travel-journal/) | Accès 403, visuels non inspectés | Piste du plan conservée pour textures et composition de carnet ; ne justifie aucun actif ni décision visuelle « observée » |
| Affiche / festival | [Festival website — Marjulia](https://au.pinterest.com/marjulia2002/festival-website/) | Accès 403, visuels non inspectés | Piste du plan pour hiérarchie date/titre ; concept B original, sans récupération d’affiches |

## Deux concepts bornés, contenu identique

Le fichier `design/content-snapshot.json` conserve le même instantané pour les deux propositions. Trois occurrences provenant du catalogue existant : ESN, Crous et Erasmus Place quand disponibles. Les dates de collecte originales sont conservées ; cet instantané ne vaut pas vérification officielle et n’est pas servi dans l’agenda de production.

Chaque concept montre : accueil, liste d’événements, détail mobile de la même occurrence. Même ordre des informations et mêmes actions. La comparaison est un document de conception, pas deux sites complets. Les liens « fiche » ouvrent le parcours existant ; les vignettes statiques n’imitent pas une sauvegarde fonctionnelle.

### A — Carnet de voyage contemporain

Fond clair #F7F9FC, texte #14213D, actions cobalt #3155E7, titres Fraunces et corps DM Sans. Photo panoramique compacte, rubrique d’arrivée numérotée, lignes d’événements régulières et prix lisibles. La personnalité vient de la typographie et des compositions, pas de décorations de passeport.

### B — Magazine culturel à énergie de festival

Même contenu, DM Sans plus affirmée, hiérarchie de date et filets éditoriaux ; marine #101426 et lilas #B49AFF pour l’atmosphère nocturne. Titres plus denses, moins d’arrondis et composition évoquant un programme culturel. Ni animation continue ni affiche synthétique présentée comme documentaire.

## Comparaison argumentée (hypothèses de conception, pas résultats de tests utilisateurs)

| Critère | A | B |
|---|---|---|
| Erasmus / arrivée | Accueillant et polyvalent ; pratique facile à intégrer | Énergique mais risque de surreprésenter la fête |
| Clarté | Bon contraste et hiérarchie stable | Dates fortes ; titrage à surveiller sur titres longs |
| Découverte / culture | Photo et titre apportent un repère de ville | Identité de programmation culturelle plus forte |
| Mobile | Colonne simple et détail calme | Accent sur la date utile, densité à vérifier |
| Performance envisagée | Une photo réutilisée, deux polices locales | Mêmes ressources, aucun moteur d’animation supplémentaire |
| Pratique | Traitement naturellement sobre | Prévoir une variante claire/calme avec les mêmes composants |

## Recommandation et règles avant extension

Retenir le défaut explicitement prévu au plan : base carnet de voyage / magazine culturel (A), énergie de B pour la vie nocturne. Il s’agit de la recommandation documentée en l’absence d’un nouveau choix, pas d’une approbation visuelle de l’utilisateur. Les deux concepts restent disponibles pour retour.

Règles à appliquer en phase 3 : deux familles maximum ; corps 16–18 px ; métadonnées utiles 14 px ; trois traitements coordonnés jour/nuit/pratique ; actions avant grande image ; dates/prix jamais uniquement dans une image ; mêmes composants et états FR/EN ; aucune information inconnue transformée en certitude. Durées de mouvement et variantes sans mouvement suivent la section 6, à vérifier en phase 4.

## Acceptation

Références et leçons documentées ; accès restreints déclarés ; six vues avec contenu partagé ; défaut recommandé documenté. Revue visuelle réelle, mobile, clavier et retour utilisateur restent à recueillir. Les performances ne sont pas mesurées. La présence d’un document HTML ne clôture pas à elle seule l’acceptation visuelle.
