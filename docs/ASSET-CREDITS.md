# Asset credits

## Lyon panorama

- File: public/lyon-panorama.jpg (original downloaded unchanged).
- Creator: Gregd1957.
- Source: https://commons.wikimedia.org/wiki/File:Panorama_of_Lyon.jpg
- Original: https://upload.wikimedia.org/wikipedia/commons/5/5a/Panorama_of_Lyon.jpg
- License: CC BY-SA 3.0, https://creativecommons.org/licenses/by-sa/3.0/
- Downloaded 2026-09-10. Original dimensions 5008 × 1200; CSS crops presentation only. Attribution displayed beside image.
- Documentary photo, not generated. No date-sensitive factual claims inferred from it.

## Images des événements — 16 septembre 2026

Les images proviennent des champs Event.image, des calendriers officiels ou des métadonnées Open Graph des pages d’événement. Chaque référence conserve URL de la page source, éditeur, date de récupération et statut `publisher-reference`. Seuls les domaines de l’éditeur et CDN explicitement configurés sont admis. Aucune copie locale ni licence libre supposée ; les droits restent ceux des titulaires. Affichage avec attribution et lien vers la fiche officielle ; une image absente ou inaccessible laisse la fiche lisible. Les URL hébergées par les sources peuvent expirer.

## Illustration éditoriale de vie étudiante — 18 septembre 2026

- Fichier actif : `public/student-life-editorial-v2.png`, 1536 × 1024, PNG.
- Création : outil OpenAI image_gen, à partir du brief original de cette session ; scène fictive, explicitement étiquetée comme générée par IA dans les pages FR/EN. Aucune licence Creative Commons ni auteur externe attribué.
- Original de génération : `/home/yani/.codex/generated_images/01a09eb2-2f0a-7072-8d6d-55c2ab714418/exec-9f35b543-02cc-410f-bf89-e78bf041f82f.png`. Copie intégrale dans le projet, aucun recadrage enregistré.
- Usage : rubrique Vie étudiante ; illustration éditoriale, pas une photographie de personnes, d’événement ou une carte exacte. Brief et contraintes : DESIGN-SYSTEM.md.
- Revue de l’actif : image inspectée ; quatre adultes, vélo, carnet, paysage lyonnais stylisé, pas de texte incorporé. Adaptation dans la page non encore validée visuellement.
- Ancien `student-life-illustration.png` conservé mais retiré de la page : provenance toujours inconnue, aucune attribution inventée.

## Polices locales

DM Sans et Fraunces, fichiers dans `public/fonts/`, accompagnés respectivement de `dm-sans-OFL.txt` et `fraunces-OFL.txt`. Utilisation conforme aux notices fournies, sans réattribuer les familles au projet.

## Variantes de diffusion — 19 septembre 2026

`public/images/lyon-panorama-{640,1280,1920}.webp` : redimensionnement proportionnel et compression WebP du panorama Gregd1957, sans recadrage ; même crédit et licence CC BY-SA 3.0 que la source. Modifications techniques effectuées par le projet le 19 septembre.

`public/images/student-life-editorial-v2-{480,960,1536}.webp` : variantes proportionnelles de l’illustration générée ci-dessus. Pas de modification de scène. Les originaux sont conservés comme repli. Script reproductible : `scripts/build-responsive-images.py` (Python + Pillow). Dimensions et poids exacts : `docs/design/responsive-images.json`.
