# Phase 3 — Système visuel

Direction retenue par défaut, conformément à la phase 2 : carnet de voyage contemporain / magazine culturel ; énergie nocturne réservée aux sorties. Les concepts comparatifs demeurent dans `docs/design/index.html`. La sélection par défaut ne constitue pas une recette visuelle validée.

## Vocabulaire partagé

Deux familles locales : Fraunces pour le titrage, DM Sans pour les textes, contrôles et données. Corps 16 px, chiffres tabulaires. Espacement de référence : 4, 8, 12, 16, 24, 32, 48 et 64 px. Coins des contrôles 10 px, cartes 14 px. Variables centralisées dans `app/lyon.css` ; migration des anciennes valeurs d’espacement progressive.

Jour : papier clair, encre marine, action cobalt. Nuit : papier marine, surfaces ardoise, action lilas. Pratique : vocabulaire clair partagé, informations courtes et ordonnées, pas de translation décorative sur les cartes de ressources. Les couleurs de catégorie ne suffisent jamais à transmettre une information.

Contrôles partagés : lien/bouton à focus visible, formulaire responsive unique, listes déroulantes natives, case de gratuité native, section de filtres secondaire repliable, états désactivés, retour de recherche annoncé. Les zones langue/favoris disposent de cibles de 44 px sur petits écrans. Les zones de texte ont le même focus que les autres champs. La recherche signale le focus autour de son groupe pour éviter une bordure interne peu lisible.

## Contrastes vérifiés

`scripts/check-design-contrast.mjs` lit les couleurs CSS réelles et vérifie les couples de texte essentiels à 4,5:1 minimum. Jour : encre/papier 15,15 ; encre/surface 15,97 ; secondaire/surface 6,35 ; texte/action 5,86 ; accent/papier 5,56. Nuit : respectivement 16,62 ; 14,63 ; 9,02 ; 7,83 ; 7,83. Ce contrôle ne remplace pas l’inspection de tous les états et images en navigateur.

## Ressources et compositions

Photographie réelle de Lyon : crédit visible et source CC BY-SA consignés dans ASSET-CREDITS.md. Illustration de vie étudiante : nouvelle création générée, explicitement identifiée, sans valeur cartographique ni documentaire. Dimensions réservées 1536 × 1024 et indications `sizes` pour les mises en page mobile/bureau. Le fichier original non documenté n’est plus référencé par l’application ; il est conservé sans lui attribuer une provenance inventée.

Brief de la nouvelle illustration : accueil et rencontres entre quatre étudiants adultes, berge lyonnaise imaginée, carnet et vélo, encre marine, cobalt, jaune et corail discrets, grain de papier et perspective éditoriale. Sans noms, logos, textes, personnes réelles ni informations essentielles intégrées à l’image. Composition horizontale 3:2 ; image entière privilégiée sur mobile. Génération le 18 septembre 2026 avec l’outil image_gen ; contrôle visuel de l’actif effectué. Référence de génération et fichier dans ASSET-CREDITS.md.

Les images d’événements restent les références officielles des éditeurs. Elles ne sont jamais remplacées par des scènes générées. Le panorama de l’accueil et l’illustration utilisent `sizes` ; la production effective de formats optimisés par l’hébergement reste à vérifier, aucune réduction de poids réseau n’est revendiquée.

## État de validation

Tokens, contrastes et provenance progressent ; la phase 3 n’est pas déclarée intégralement validée. Restent notamment : revue à 200 %, contrôles clavier/mobile réels, cohérence de toutes les rubriques, variantes d’images optimisées et famille complète de petits motifs/états vides. Phase 4 : parcours de bout en bout et mouvements à examiner avant validation. Aucun déploiement ni modification du plan normatif.

## Variantes responsives livrées — 19 septembre 2026

Le composant EditorialImage utilise désormais `picture`/`source` avec trois variantes WebP par actif, `srcset`, `sizes`, dimensions réservées et repli original. Pas de dépendance à un proxy d’images. Panorama : 20 046 à 181 914 octets ; illustration : 48 910 à 304 036 octets. Ces poids sont mesurés sur disque ; le fichier choisi dépend de l’écran et de sa densité, sans mesure réseau navigateur revendiquée. Illustration entière conservée sur mobile ; chargement différé pour la rubrique pratique, prioritaire pour le panorama d’accueil.

## Préférence d’apparence — 19 septembre 2026

Sélecteur natif FR/EN Auto / Clair / Sombre dans la navigation partagée. Auto conserve le traitement éditorial des rubriques (ce n’est pas une détection du thème système). Clair et Sombre prennent priorité sur les sections, y compris nightlife. Choix conservé un an dans le cookie local `lyon-appearance`, SameSite=Lax et Secure sous HTTPS ; seules les valeurs reconnues sont utilisées. Le serveur lit le choix dès le rendu initial, puis le contrôle client applique les changements immédiatement. Aucune synchronisation de compte ou entre appareils.

Vérifications : TypeScript, lint ciblé et build réussis ; requêtes HTTP avec cookie sombre, clair sur nightlife et valeur invalide (repli Auto), toutes à 200 et attribut racine conforme. Contrastes de référence toujours conformes. Ces contrôles ne constituent pas une recette visuelle des interactions au clavier ou mobile ; phase 3 toujours ouverte pour cette validation. Plan normatif inchangé.

## Contrôle des états — 19 septembre 2026

La refonte V2 décrite dans l’historique a été annulée à la demande de l’utilisateur ; le style cobalt/lilas et Fraunces est conservé. Planche de contrôle : `/fr/design-system` et `/en/design-system`, non indexables, données de démonstration identifiées. Les états de route chargement/erreur/introuvable partagent les tokens et des messages accessibles. La validation interactive et à 200 % reste ouverte.
