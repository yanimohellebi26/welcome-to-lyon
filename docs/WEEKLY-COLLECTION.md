# Collecte automatique du lundi

Activée le 18 septembre 2026 sur cette machine. Horaire : chaque lundi à **20 h, Europe/Paris**. Au contrôle du 25 septembre, prochain passage le 28 septembre 2026. L’heure locale reste 20 h après le changement d’heure. Remplace l’ancien passage quotidien de 07 h 17 ; le workflow GitHub non déployé ne conserve qu’un lancement manuel, pour éviter une seconde programmation contradictoire.

## Fonctionnement

- Le timer systemd persistant lance une collecte complète de toutes les sources activées, avec `--force` : ESN, Erasmus Place (événements et voyages), Crous, Lyon 2 Culture, Périscope, La Rayonne, Marché Gare, Ninkasi, Ville Morte et Shotgun. Les images suivent les adaptateurs existants.
- Avant chaque tentative, la résolution DNS du domaine source est vérifiée (attente bornée à huit secondes). En cas d’indisponibilité détectée, la source passe à `waiting-network`, avec reprise au moins une heure plus tard, sans consommer une tentative de collecte. Le compteur `networkDeferrals` et le diagnostic DNS restent dans le rapport. Une panne survenant après ce contrôle peut encore consommer une tentative.
- Chaque source est isolée dans un processus et écrit son résultat. Un échec ne bloque pas les sources suivantes. Délai maximal par processus : 45 minutes.
- Le rapport est sauvegardé atomiquement avant et après chaque source. Une interruption conserve les tentatives déjà engagées et les réussites.
- Un second timer vérifie les reprises chaque heure à :15. Seules les sources incomplètes/échouées sont reprises, au moins une heure après leur fin, avec au maximum **4 tentatives par source et par campagne**. Les contrôles d’accès Shotgun gardent leur propre temporisation ; aucune boucle illimitée.
- Un verrou système commun empêche le chevauchement des deux services. Une reprise trouve le verrou occupé : elle attend son prochain déclenchement. Le passage hebdomadaire peut attendre jusqu’à trois heures la libération du verrou.
- Statuts : `complete` pour toutes les sources activées terminées, `retry-pending` si une reprise reste possible, `needs-attention` si les tentatives sont épuisées. `complete` décrit le résultat des adaptateurs, pas une preuve d’exhaustivité des sites.
- Les anciennes campagnes sont archivées au lancement suivant. Les sources désactivées et leur motif figurent dans `excludedSources` ; elles ne sont jamais comptées comme collectées.

## Utilisation

```sh
# Déclenchement immédiat d’une nouvelle campagne, avec le même verrou
npm run collect:weekly
# État et résultats détaillés de la dernière campagne
npm run collect:status
# Prochains déclenchements
systemctl --user list-timers 'welcome-to-lyon-*'
# Journal du passage principal et des reprises
journalctl --user -u welcome-to-lyon-collect.service -u welcome-to-lyon-collect-retry.service
```

Rapport : `work/weekly-collection/latest.json`. Rapports par tentative et journaux dans le même dossier, hors versionnement. Les refus, les exclusions date/lieu, la troncature éventuelle et les nombres d’images sont conservés dans le résultat de chaque source. Ne pas lancer directement `collect-weekly.mjs` : les services assurent le verrouillage. Une commande CLI manuelle `collect.mjs` indépendante n’utilise pas ce verrou.

## Disponibilité et limites

`Persistent=true` rattrape un déclenchement manqué au redémarrage. Le maintien du gestionnaire utilisateur après déconnexion (`Linger=yes`) est activé. Cela ne rallume pas un ordinateur éteint et ne garantit pas une collecte pendant la veille ou une coupure réseau. Pour fonctionner indépendamment de ce PC, il faudra installer ce transport, Chrome, le planificateur et la configuration du catalogue sur une machine toujours disponible ; rien de tel n’est déployé ici.

La collecte utilise les 10 intégrations actives. Les 5 entrées désactivées du registre et les autres sources candidates ne disposent pas toutes d’un adaptateur ou d’un accès exploitable. Les limites de pagination, les pages bloquées, les événements privés ou sans date exploitable empêchent une garantie zéro omission. Un événement publié puis retiré entre deux lundis peut aussi échapper à un passage hebdomadaire. Les lots tronqués ou en échec restent explicitement incomplets et demandent une intervention après les reprises ; aucun courriel ni message externe n’est envoyé.

## Validation

58 tests réussis, dont une campagne simulée avec succès, résultat partiel, plantage, temporisation, reprise et conservation des réussites. TypeScript et lint ciblé réussis. Unités systemd validées ; horaires d’été/hiver vérifiés ; deux timers actifs ; service de reprise exécuté sans campagne en attente (aucune collecte intempestive). Test réel du nouveau rapport CLI : ESN, 3 événements/3 images. Le déclenchement naturel du prochain lundi n’a pas encore eu lieu. Plan original inchangé.

Référence : [documentation officielle systemd.timer](https://github.com/systemd/systemd/blob/main/man/systemd.timer.xml).

## Renforcement de la reprise — 18 septembre 2026

Le lancement ne dépend plus de la réussite du serveur local : systemd tente de démarrer celui-ci, mais le planificateur crée tout de même son rapport si le serveur reste indisponible. Les appels échoués deviennent alors des tentatives à reprendre, au lieu de perdre silencieusement la campagne avant son initialisation.

Si le collecteur a écrit son résultat avant une interruption du planificateur, la reprise relit ce résultat avant de consommer une tentative supplémentaire, y compris après la quatrième tentative. Les sources terminées restent acquises. Validation : 59 tests réussis, TypeScript, lint ciblé et vérification des unités systemd réussis.

## Vérification du 21 septembre, 00 h 44 Europe/Paris

Les deux timers sont actifs ; passage hebdomadaire prévu à 20 h le même jour. Le rapport indique `not-started`. Cela confirme la programmation, pas encore une collecte naturellement déclenchée ni sa publication. Aucun lancement manuel supplémentaire effectué pendant cette vérification.

## Passage réel et correction — 25 septembre 2026

Le journal systemd confirme le lancement de la campagne le lundi 21 septembre à 22 h 52 Europe/Paris. Les dix sources ont épuisé leurs quatre tentatives le 24 septembre ; état final `needs-attention`. Les journaux du Worker relient les références « internal error » aux échecs DNS des domaines sources. Shotgun échouait également avec une erreur réseau du navigateur. Le timer est donc réellement déclenché, mais la publication programmée n’a pas réussi.

Le 25 septembre, les domaines ESN, Erasmus Place et Shotgun se résolvent à nouveau depuis la machine. Un rafraîchissement manuel ESN réussi a importé une occurrence avec image sur trois entrées brutes ; deux entrées exclues pour lieu non vérifié, sans invention de lieu. L’API publique présente CosmoHike: Mont Thou, le 27 septembre, avec `fetchedAt=2026-09-25T13:23:08.283Z`. Rapport distinct : `work/esn-recovery-2026-09-25.json`.

Le nouveau contrôle DNS évite de dépenser les quatre tentatives lorsqu’une panne est détectée avant le lancement. Les vérifications DNS suivent aussi le délai d’une heure et ne contactent pas les pages des organisateurs. L’ancien résultat de collecte est conservé dans `lastCollectionResult` si une attente réseau le remplace. Les campagnes déjà épuisées ne sont pas réarmées automatiquement : la campagne échouée du 21 septembre reste intacte. Une nouvelle campagne conserve l’archive précédente selon le fonctionnement habituel. Aucune preuve de publication hebdomadaire réussie revendiquée.
