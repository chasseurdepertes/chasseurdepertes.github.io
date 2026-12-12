# Chasseur de pertes · site de la startup

Site vitrine de Chasseur de pertes, publié avec GitHub Pages : **https://chasseurdepertes.github.io/**

Chasseur de pertes aide les distributeurs d’eau et d’électricité à choisir quels clients contrôler en premier, à partir des factures qu’ils ont déjà, sans compteur intelligent.

## Contenu

| Chemin | Rôle |
|---|---|
| `index.html` | La page du site (une seule page, en français). |
| `assets/css/site.css` | Les styles : couleurs et polices du pitch deck (nuit, chaux, safran ; Bricolage Grotesque, Instrument Sans, JetBrains Mono, Reem Kufi). |
| `assets/js/site.js` | Les interactions : réseau animé, grille des 100 kWh, curseur des équipes, courbe du POC, calcul pour un réseau, seuil de 100 DH, cartes. |
| `assets/js/data.js` | Les courbes du POC (données publiques de la STEG, 93 411 clients). |
| `assets/js/map.js` | Les 12 régions du Maroc, simplifiées (© OpenStreetMap). |
| `assets/video/` | La vidéo de 2 minutes (720p) et ses sous-titres. |
| `assets/img/` | Icône, image de partage (`og.png`), affiche de la vidéo, capture du prototype. |
| `prototype/` | Copie du prototype (console du service contrôle). L’original reste publié sur le dépôt du prototype. |
| `404.html` | Page d’erreur. |

Aucun outil de compilation : on modifie les fichiers et on pousse sur `main`, GitHub Pages republie en une minute environ.

## Modifier un texte

Tous les textes sont dans `index.html`. Les chiffres de la section « Le calcul » viennent de `assets/js/site.js` (fonction du calcul) et de `assets/js/data.js`.

## Données et honnêteté

- Les résultats du POC viennent des données publiques de facturation de la STEG (Tunisie), publiées pour un concours Zindi. Elles servent uniquement à la démonstration.
- Les montants en dirhams sont des ordres de grandeur, à recalculer avec les données d’une SRM pendant le test gratuit.
- Les sources des chiffres sont listées en bas de la page.
- Le site ne dépose aucun cookie et ne mesure pas les visites.
