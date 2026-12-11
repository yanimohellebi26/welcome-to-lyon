# Validation du parcours — 19 septembre 2026

Suite : `npm run test:e2e`, configuration `playwright.config.ts`, scénarios `tests/e2e/journey.spec.ts`. Serveur local existant requis sur http://localhost:3000 (ou `E2E_ORIGIN`). Chrome installé requis : `/usr/bin/google-chrome`, remplaçable par `COLLECTOR_CHROME`. Aucun profil personnel ni compte réel utilisé. Tests de navigateur basés sur [Playwright](https://playwright.dev/docs/test-configuration).

## Résultats

10 scénarios réussis : FR/EN, Chrome bureau 1280 × 900, Chrome mobile simulé 390 × 844 avec mouvement réduit. Recherche sur un événement ESN réel du catalogue, filtre source, ouverture de fiche, enregistrement, persistance après rechargement, lien officiel, retour avec filtres, consultation des favoris ; absence de résultat et effacement ; apparence persistante et prioritaire sur la rubrique Nuit ; largeurs des pages Explorer/Vie étudiante/planche ; événement inexistant 404 ; focus initial du lien d’évitement ; retour à la page 2 ; reflow à zoom CSS 200 % sur bureau. Pas de requête d’achat : l’URL officielle est vérifiée puis interceptée par une page de test lors du clic.

Deux défauts observés et corrigés : sélecteur d’apparence utilisable avant hydratation (choix perdu), et en-tête débordant lors de l’agrandissement. Le sélecteur attend maintenant son initialisation ; l’en-tête peut revenir à la ligne.

Rapport HTML : `work/browser-report/index.html`. Captures et traces d’échec : `work/browser-tests/`. Capture complémentaire : `work/mobile-agenda-review.png`. Captures de l’agenda mobile et du contrôle à 200 % inspectées. Les affiches externes différées peuvent ne pas être chargées au moment de la capture ; leur disponibilité individuelle n’a pas été validée.

## Limites

Chrome uniquement ; mobile simulé, pas un téléphone réel. Le zoom CSS vérifie le reflow, sans prétendre couvrir toutes les variantes du zoom natif. Pas de lecteur d’écran, Safari ou Firefox testés. Tous les contrôles n’ont pas fait l’objet d’un parcours clavier exhaustif. Les erreurs de backend et réseaux externes ne sont pas systématiquement injectées. Les tests attendent un événement ESN public encore à venir ; ils échouent explicitement si le catalogue ne le fournit pas. Aucune donnée serveur modifiée par la suite, les favoris restent dans les profils de test isolés.

La validation est un jalon concret des phases 3/4, pas la recette finale de toutes les rubriques ni une clôture globale de l’accessibilité.

## Parcours éditorial — 21 septembre 2026

Commande dédiée : `npm run test:editorial`. Le script construit le site, applique toutes les migrations dans une base jetable et démarre le Worker sur un port loopback distinct. Les données fictives et l’identité injectée ne servent qu’à ce Worker ; aucune authentification hébergée n’est validée ainsi. Le serveur et la base sont supprimés à la fin. Le lancement E2E ordinaire ignore ces scénarios pour éviter les écritures sur le catalogue de développement.

Six scénarios réussis (trois parcours par format, bureau et mobile simulé) : création privée, doublon refusé, publication FR/EN, prix inconnu, calendrier, conflit de révision, masquage, audit ; comparaison et restauration source conservant la confidentialité ; refus des écritures anonymes/interorigines et validation d’entrée. Une première exécution a rencontré deux réponses 503 au lieu de 400 sur la saisie incomplète. Cause inconnue ; les deux passages suivants réussissent sans modification applicative ni retry d’assertion.

Le contrôle de débordement de l’éditeur passe dans les deux formats. Capture de comparaison mobile inspectée ; pas de recette visuelle exhaustive de tous les formulaires ni de lecteurs d’écran. Rapport de la dernière suite : `work/browser-report/index.html` ; captures : `work/browser-tests/`. Les rapports de ce répertoire sont remplacés par la suite suivante.

## Extension collecte — 21 septembre 2026

La suite isolée inclut maintenant un import de report explicite Shotgun, vérifié dans l’agenda, l’API et le calendrier sous l’identifiant antérieur : sept scénarios réussis, un test de collecte ignoré sur mobile pour ne pas déclencher deux imports sous la minute de cadence. Il s’agit de faits fictifs injectés via l’API authentifiée du Worker jetable ; aucune requête vers Shotgun ni preuve de collecte naturelle.

Le message précis du 503 intermittent est « Your worker restarted mid-request ». Le lanceur copie désormais les fichiers compilés dans son répertoire temporaire avant le démarrage afin de les isoler des modifications du projet. Les tests ne répètent pas automatiquement les POST.

## Revue intersources — 21 septembre 2026

La suite isolée teste également `/editor/duplicates` : réponse anonyme sans les fiches de test, navigation depuis le bureau autorisé, deux sources côte à côte, prix gratuit/inconnu distincts, ouverture du formulaire correspondant et maintien des deux détails publics. Neuf scénarios réussis, un scénario de collecte ignoré sur mobile. Capture de la comparaison mobile inspectée ; pas de débordement horizontal sur bureau ou mobile simulé.

Une exécution intermédiaire a encore reçu un 503 de redémarrage Wrangler. La copie isolée du build n’a donc pas éliminé tous les redémarrages ; la cause exacte du déclenchement reste inconnue. Aucune répétition automatique des écritures n’est ajoutée. La simulation d’identité anonyme utilise un client HTTP séparé de la navigation authentifiée pour éviter de réutiliser un cache de page anonyme après changement manuel des en-têtes de test.

## Correction finale de la navigation et du serveur de test

Les navigations bureau → doublons → fiche éditoriale passent désormais par des requêtes documentaires complètes (`EditorLink`) ; la transition client Vinext reproduisait un blocage dans les scénarios. La suite utilise maintenant l’API Wrangler `unstable_dev`, avec surveillance désactivée (`watch: false`) et registre désactivé, pour empêcher les rechargements du serveur CLI pendant les écritures. La copie du build seule n’avait pas suffi.

Dernier passage sur cette version : neuf scénarios réussis, un scénario de collecte ignoré sur mobile. Aucun retry d’écriture. Un avertissement DNS concernant `Request.cf` utilise les métadonnées de repli locales ; le comportement hébergé Cloudflare n’est pas couvert. L’API Wrangler utilisée est expérimentale et doit être revalidée lors des mises à jour.
