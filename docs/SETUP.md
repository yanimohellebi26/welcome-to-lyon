# Installation reproductible — phase 1

Node.js >= 22.13.0 et npm. Les versions sont verrouillées dans package-lock.json. Ne jamais utiliser les secrets ni les ressources de LyonByNight.

1. Exécuter `npm ci` dans ce projet.
2. Copier `.env.example` vers `.dev.vars`. Renseigner COLLECTOR_SECRET avec une valeur privée aléatoire. EDITOR_USER_IDS vide interdit l’édition ; utiliser `local_seedy` uniquement pour l’identité simulée locale. Ne jamais déployer cette valeur.
3. Sur une base locale neuve, exécuter une fois, dans l’ordre :

```sh
npx wrangler d1 execute DB --local --config wrangler.local.json --file drizzle/0000_normal_ender_wiggin.sql
npx wrangler d1 execute DB --local --config wrangler.local.json --file drizzle/0001_deep_the_santerians.sql
npx wrangler d1 execute DB --local --config wrangler.local.json --file drizzle/0002_odd_mother_askani.sql
npx wrangler d1 execute DB --local --config wrangler.local.json --file drizzle/0003_event_merges.sql
```

La base locale existante a déjà ces quatre migrations : ne pas les rejouer. La configuration locale utilise `execute`, pas le suivi des migrations de Wrangler. Les migrations Drizzle et leurs métadonnées doivent accompagner le futur hébergement.

4. Exécuter `npm run dev -- --host 127.0.0.1`, puis ouvrir l’URL indiquée. Si le service utilisateur welcome-to-lyon-preview est actif, le réutiliser sans démarrer un second serveur.
5. Sans données, l’agenda doit montrer son état vide. `npm run collect` récupère les sources dues ; les accès externes peuvent échouer et les fixtures des tests ne doivent jamais servir de contenu public.
6. Vérifier : `npm test`, `npx tsc --noEmit`, `npm run lint`, `npm run build`. `npm run format` est l’outil disponible ; éviter de reformater tout le code sans motif.

## Hébergement

Conserver `.openai/hosting.json` et l’identifiant du Site indépendant. Les variables distantes doivent être configurées séparément. Le build local n’est pas une preuve d’hébergement ni de publication programmée. COLLECTION.md et EDITORIAL.md détaillent les blocages restants. Le basculement de l’ancien site exige l’autorisation prévue dans le plan.

## Collecte Shotgun locale

Le transport Shotgun nécessite Chrome installé sur la machine exécutant `npm run collect`. Chemin par défaut : `/usr/bin/google-chrome` ; variable optionnelle `COLLECTOR_CHROME`. Aucun profil Chrome personnel n’est utilisé. Le collecteur crée puis supprime un profil temporaire ; les pages publiques de reprise sont dans `work/shotgun-cache/` (hors versionnement), afin de survivre au nettoyage de `/tmp`. Les autres sources continuent à utiliser leurs adaptateurs HTTP. Le futur environnement hébergé doit fournir ce transport navigateur ou un accès API approprié ; un build Worker réussi ne suffit pas à l’activer à distance.

## Programmation hebdomadaire — 18 septembre 2026

La programmation active remplace désormais les anciens horaires quotidiens décrits plus haut : lundi 20 h Europe/Paris, reprise horaire des seules sources incomplètes, quatre tentatives maximum et rapport persistant. Voir [WEEKLY-COLLECTION.md](WEEKLY-COLLECTION.md) pour les commandes, la disponibilité réelle et les limites de couverture.
