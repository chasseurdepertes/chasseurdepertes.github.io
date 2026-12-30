# Chasseur de pertes · site de la startup

Site vitrine de Chasseur de pertes, publié avec GitHub Pages : **https://chasseurdepertes.github.io/**

Chasseur de pertes aide les distributeurs d’eau et d’électricité à choisir quels clients contrôler en premier, à partir des factures qu’ils ont déjà, sans compteur intelligent.

## Contenu

| Chemin | Rôle |
|---|---|
| `index.html` | La page d’accueil, écrite pour une SRM : le problème, la solution, la preuve, la vue satellite, l’offre, les questions, le contact. |
| `projet/index.html` | La page pour les partenaires, les programmes et les investisseurs : notre place, les marchés, la feuille de route. |
| `assets/css/site.css` | Les styles : couleurs et polices du pitch deck (nuit, chaux, safran ; Bricolage Grotesque, Instrument Sans, JetBrains Mono, Reem Kufi). |
| `assets/fonts/` | Les polices, servies par le site lui-même (licence OFL). Le site n’appelle aucun autre serveur. |
| `assets/js/site.js` | Les interactions des deux pages : réseau animé, eau et électricité d’un logement, grille des 100 kWh, curseur des équipes, fraudes simulées, calcul pour un réseau, seuil de 100 DH, message de contact, cartes. Chaque bloc ne tourne que si sa section existe. |
| `assets/js/data.js` | Les courbes des fraudes simulées et les factures du logement montré en haut de page, tirées des données de M’diq. |
| `assets/css/satellite.css`, `assets/js/satellite.js` | L’option satellite (section `#satellite`) : choix de la ville, carte 2017 / 2026, sol construit par année, croisement et tournées. Sans dépendance ; une ville ne se charge qu’à l’approche de la section, ou quand on la choisit. |
| `assets/js/satellite/` | `villes.js` : la liste des villes et leurs totaux. Un fichier par ville : le sol construit par carré de 250 m et par année, avec le nombre de bâtiments connus. **Aucune position de bâtiment.** |
| `assets/img/satellite/` | Deux images Sentinel-2 par ville, étés 2017 et 2026. |
| `assets/doc/` | La page à transmettre à une direction (PDF). |
| `assets/js/map.js` | Les 12 régions du Maroc, simplifiées (© OpenStreetMap). |
| `assets/img/` | Icône, image de partage (`og.png`), captures du prototype et de la fiche. |
| `prototype/index.html` | La démonstration : l’outil 2.0 ouvert sur un logement de M’diq sur cinq. Un seul fichier, qui marche sans réseau. |
| `diagnostic/` | L’outil à télécharger pour l’essayer sur ses propres factures, son mode d’emploi et sa page. L’empreinte SHA-256 affichée doit être celle du fichier. |
| `404.html` | Page d’erreur. |

Aucun outil de compilation : on modifie les fichiers et on pousse sur `main`, GitHub Pages republie en une minute environ.

## Modifier un texte

Tous les textes sont dans `index.html` et `projet/index.html`. Le menu et le pied de page existent dans les deux : les changer aux deux endroits. Les chiffres de la section « Le calcul » viennent de `assets/js/site.js` (fonction du calcul) et de `assets/js/data.js`.

## Données et honnêteté

- Factures : Safouane Boudakkou, Université Abdelmalek Essaâdi, « Transactional records for water and electricity consumption in M’diq province, Morocco », Mendeley Data, 2025, [doi 10.17632/tnbp6hwp78.1](https://doi.org/10.17632/tnbp6hwp78.1), licence [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.fr). Modifications : volumes abîmés à l’export remis en état, montants retirés du prototype, tous les codes refaits au hasard. **La licence demande de garder cette mention.**
- Ces factures ne contiennent aucun résultat d’inspection. Écrire « fraudes simulées » et « compteur à voir », jamais « fraude trouvée à M’diq ».
- Option satellite : images et radar, « contient des données Copernicus Sentinel modifiées, étés 2017 à 2026 (ESA) » ; contours, Overture Maps Foundation, © les contributeurs d’OpenStreetMap, licence [ODbL](https://opendatacommons.org/licenses/odbl/1-0/) ; contrôle, ESA WorldCover 2021 et Esri / Impact Observatory, licence CC BY 4.0. **Ces mentions sont obligatoires.**
- Les étapes « Comparer » et « Visiter » de l’option satellite sont un exemple fictif : points de livraison et positions sont tirés au hasard par la page. Garder la mention, et écrire « bâtiment à vérifier », jamais « fraude ».
- Ne jamais mettre dans ce dépôt une liste de bâtiments avec leur position, ni un fichier tiré des données d’une SRM : le dépôt est public.
- Les montants en dirhams sont des ordres de grandeur, à recalculer avec les données d’une SRM pendant le pilote.
- Les sources des chiffres sont listées en bas de la page.
- Le site ne dépose aucun cookie et ne mesure pas les visites.
