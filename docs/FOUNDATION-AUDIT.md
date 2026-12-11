# Audit de fondation — 14 septembre 2026

## Référence préservée

`Welcome-to-Lyon-Final-Plan.md` est le document demandé, sans modification. Empreinte SHA-256 avant intervention : `f5070f7e6564a4bef2a6f1d1d9617f8bd95504d2bd6b74547e46e6af6cd5acce`.

## Audit de réutilisation

Lecture seule du [dépôt LyonByNight](https://github.com/yanimohellebi26/LyonByNight/tree/2795c25b717486dfd75d547d028decb1a1516bd4), commit `2795c25b717486dfd75d547d028decb1a1516bd4`. Copie de travail temporaire hors du nouveau projet. Aucun script de l’ancien dépôt exécuté ; aucune modification ni commande de déploiement sur l’ancien projet.

| Élément inspecté | Constat | Décision |
|---|---|---|
| scripts/scrape-events.ts, ligne 520 | Heure 20:00 utilisée si extraction absente | Ne pas réutiliser ce comportement ; conserver null et la précision date |
| Même fichier, lignes 1482–1488 | Date calculée à aujourd’hui + 7 si absente | Rejeter une occurrence sans vraie date ; pas d’import aveugle |
| Même fichier, lignes 1521–1535 | Clé titre/date déjà existante ignorée | Ne pas reprendre cette déduplication ; appliquer les changements et préserver la provenance |
| scripts/recalibrate-ratings.ts | Note ajustée selon une confiance dérivée de la richesse de la fiche | Ne pas présenter ces résultats comme des avis externes ; source, échelle, nombre et date nécessaires |
| scripts/generate-fallback-photos.ts | Génération d’images thématiques de remplacement pour des lieux | Ne pas employer comme photographie documentaire d’un établissement |
| app/src/lib/utils/geo.ts | Distance Haversine et boîte géographique | Formules candidates, pas de code copié ; contrôler coordonnées et libeller distance à vol d’oiseau lors de la phase carte |
| .github/workflows, collecte hebdomadaire | Tâche qui pousse un fichier JSON | Référence opérationnelle uniquement ; aucun succès de publication démontré par sa présence |
| README et chemin app/data/merged-geocoded.json | Le chemin indiqué dans les scripts n’existe pas dans le clone consulté | Ne pas reprendre les volumes du README comme inventaire vérifié ; audit complet des données indisponible à ce chemin |

L’audit est ciblé sur les candidats utiles, pas une certification de l’ensemble de l’ancien dépôt. Aucun jeu de données, description, image ou avis de cet ancien dépôt importé dans cette intervention.

## Actifs présents dans Welcome to Lyon

- `public/lyon-panorama.jpg` : source et crédit documentés dans ASSET-CREDITS.md ; exploitable pour introduire la ville, pas pour représenter un événement. Variantes responsives encore à faire en phase 3.
- `public/fonts/dm-sans.ttf` et `fraunces.ttf` : licences OFL présentes ; deux familles déjà utilisées. Sources : [DM Fonts](https://github.com/googlefonts/dm-fonts) et [Fraunces](https://github.com/undercasetype/Fraunces). Vérification visuelle des accents et du grossissement encore requise.
- `public/student-life-illustration.png` : fichier existant sans provenance consignée dans le registre actuel. Ne pas en déduire auteur ou licence ; non utilisé dans les concepts. Régulariser ou remplacer en phase 3.
- Composants UI installés : conservés, pas de remplacement de bibliothèque pour cette reprise.

## Stack conservée

TypeScript 5.9.3, React 19.2.6, Vinext 1.0.0-beta.5, Vite 8.0.13, Drizzle 0.45.2, D1 et Worker Cloudflare via Sites. Versions constatées dans package.json et verrouillage existant. Aucun changement de dépendance. La section 14 autorise des équivalents compatibles lorsque l’environnement d’hébergement l’exige ; D1 remplace ici le PostgreSQL suggéré. Ce choix ne supprime aucune entité ou exigence du plan.

## Reproductibilité et confidentialité

Voir SETUP.md. Démarrage local existant : service utilisateur sur `http://localhost:3000`. Variables privées dans `.dev.vars`, exclu ; clés d’exemple vides. Aucun dépôt Git local avant cette reprise, donc aucune affirmation de secrets « déjà committés » ou d’historique audité. Le fichier d’exemple doit rester versionnable malgré la règle `.env*`.

## Qualité connue

Type checking, tests et build disponibles. Le lint global signale des défauts préexistants dans les composants de bibliothèque et le code applicatif. Ne pas les masquer ni assimiler un lint ciblé au lint global. La phase 1 exige l’outillage et un démarrage reproductible ; l’acceptation visuelle, les parcours complets et la résolution des défauts restent des critères ultérieurs explicites.
