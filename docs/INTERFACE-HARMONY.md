# Cohérence des pages et mouvements — 19 septembre 2026

Demande : rendre le site plus accueillant et cohérent, en s’inspirant de plateformes de sorties connues, tout en privilégiant l’information. Le plan normatif reste inchangé.

## Références relues

- [Fever Lyon](https://feverup.com/fr/lyon) : entrées par envies/catégories et faits de réservation proches des événements. Application : Explorer comme porte d’entrée lisible, raccourcis de l’agenda et visuels accompagnant les faits.
- [DICE — trouver des événements](https://dicefm.zendesk.com/hc/en-gb/articles/22365220986897-How-to-find-events-you-ll-love-on-DICE) : découverte et recherche d’événements. Application : trajet court de l’envie vers la fiche ; date, lieu et prix maintenus dans les cartes.
- [Eventbrite Lyon aujourd’hui](https://www.eventbrite.fr/d/france--lyon/events--today/) : recherche locale et période. Application : filtres temporels explicites, pagination conservée et retour aux résultats.

Lecture des contenus publics, pas de revue visuelle ou d’animation de ces sites. La page générale Eventbrite a renvoyé une erreur à l’ouverture ; le résultat de recherche a permis d’identifier l’entrée locale temporelle. Aucun actif, code ou contenu promotionnel copié. Aucune mesure de fréquentation vérifiée et aucun classement de popularité affirmé.

## Application

Composant PageIntro partagé par Explorer, Favoris et Sélection partagée ; échelle de titres, espaces et séparation appliquées aussi à l’agenda et à la vie étudiante. Accueil conservé plus expressif et détails centrés sur les faits. Les modes clair/sombre explicites restent prioritaires.

Cartes d’événement : visuel source et date dans une colonne dédiée, titre/lieu/horaire/prix dans une zone stable. Deux colonnes larges, une seule sous 900 px ; titres longs autorisés, aucune information essentielle enfermée dans l’image. Source et crédit conservés ; une image absente ne retire pas la fiche. Pagination à 12 résultats et groupes de dates inchangés.

Explorer intègre aussi Voyages, avec départs de Lyon. Couleurs de bordure décoratives, jamais seul indicateur de catégorie. Ressources, favoris et encart de réservation partagent les surfaces et arrondis des autres pages. Aucune note, popularité ou urgence artificielle ajoutée.

## Mouvement

- Introduction des pages : 320 ms, déplacement court.
- Cartes : retour au survol et au focus, mouvement existant conservé.
- Icônes Explorer et flèches : 180 ms au survol sur périphérique adapté.
- Filtres : apparition locale 160 ms.
- Enregistrement : confirmation visible et annoncée, apparition 160 ms, icône remplie.
- Checklist : changement discret de fond à chaque étape.

Ajouts conditionnés à `prefers-reduced-motion: no-preference`, avec la protection globale existante. Pas de bibliothèque supplémentaire, défilement imposé, animation permanente ou cascade sur les résultats. Les informations sont rendues côté serveur et restent lisibles sans animation.

## Validation

TypeScript, lint ciblé, compilation et contrastes des tokens vérifiés. Routes locales FR/EN vérifiées par HTTP. Aucune validation navigateur visuelle, mobile, zoom ou interaction revendiquée : elle reste à effectuer avant clôture des phases 3/4. Aucun déploiement ni modification de collecte.
