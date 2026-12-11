# Voiture volante – Apesanteur — Simulateur 3D

> Ancien nom : Tesla Roadster (renommé en passe 2 de la DA, 2026-12-02). Le nom du dossier et les chemins sont inchangés.

Simulateur de supercar électrique en 3D dans le navigateur : ville procédurale, parc de cascades, trafic et cycle jour/nuit.

**▶ Démo en ligne : [https://yoannservices.github.io/apesanteur/](https://yoannservices.github.io/apesanteur/)**

## Fonctionnalités

- Modèle 3D procédural détaillé : carrosserie galbée, canopée vitrée, toit targa, jantes turbine, étriers, phares LED, intérieur, propulseurs SpaceX
- Conduite sur les murs et les plafonds à toute vitesse, même à l'arrêt (Espace pour s'en décoller)
- Boost et vol aux propulseurs (poussée dans l'axe du toit), avec un réservoir de liquide qui se recharge seul
- Contrôle en l'air : tangage, rotation, tonneaux ; les figures sont annoncées à l'atterrissage
- Score des figures : tout ce qui se passe en l'air rapporte des points (temps de vol, hauteur, rotations, tonneaux, saltos, vrilles), atterrissage parfait x2, crash = combo perdu, meilleure figure enregistrée
- Ville de 12 x 12 îlots, tour signal de 300 m, tunnel, half-pipe, loopings, tube à 360°, mur vertical et tremplins
- Trafic qu'on peut percuter, cycle jour/nuit avec fenêtres et lampadaires allumés la nuit
- Mode performance automatique sur GPU intégré et résolution dynamique

## Commandes (AZERTY ; WASD en QWERTY)

| Touche | Action |
|---|---|
| Z / S | Accélérer / freiner — en l'air : piquer / cabrer |
| Q / D | Tourner — en l'air : pivoter |
| A / E | En l'air : tonneau gauche / droite |
| Maj | Boost |
| Espace | Propulseurs (décollage dans l'axe du toit) |
| C | Caméra (poursuite, éloignée, cockpit) |
| Clic + glisser | Tourner la caméra autour de la voiture |
| R | Retour au départ |
| K | Couleur de peinture |
| L | Phares |
| T (maintenir) / N | Accélérer le temps / avancer de 6 h |
| G | Qualité graphique |
| M | Son |
| H | Aide |
| Échap | Pause |

## Lancer en local

Ouvrez `index.html` dans un navigateur récent (Three.js est chargé depuis un CDN, une connexion internet est nécessaire), ou servez le dossier `web/` :

```bash
npx --yes http-server . -p 5180 -c-1 -o
```

puis http://localhost:5180/loisirs/voiture-volante-apesanteur/

## Fiche technique

Résumé de ce que fait le code, tenu à jour à chaque modification : le lire suffit pour vérifier une information sans relire tout le jeu.

- **DA** : « plan d'ingénieur », passe 2 (2026-12-02). Feuille de papier mat sur la scène 3D assombrie (le rendu du jeu reste visible derrière les menus). Accueil : titre, phrase, profil à trait fin coté (longueur 4 300 et empattement 2 620 mm issus de `js/model.js` ; hauteur 1 120 estimée), Jouer. Pause et réglages : même feuille, contenu centré, cartouche en bas à gauche (la barre du site occupe le bas à droite). HUD : papier sombre translucide, règles de vitesse et de propulsion, cotes autour de la voiture (`#cotes`). Styles dans `style.css`, dessin dans `index.html` (`#profil`). Calques glissables retirés (pas assez propres). Polices : Barlow Condensed (titres) et IBM Plex Mono (texte, 14 px minimum). Accent rouge réduit aux cotes et aux survols. Aucun logo ni interface de constructeur.
- **Réglages** : planche 02, écrits dans `assets/quality.js` (Q : qualité, ombres, distance, petits détails, 60/30 images/s) puis événement `gamesettings`. Son : bouton de la planche 02, qui bascule `muted`.
- **Pause** : Échap ou bouton Pause (haut à gauche) ouvre toujours la planche 04 « Pause » : Continuer (`#continuer`), Retour au départ (`#restart`), Réglages, Commandes. Accueil : bouton « Jouer » (`#go`). Numéro et titre de planche suivent l'écran (`window.planche`). La barre du site n'est visible que sur la planche (`body.home`). Pas de carte de garage ni d'écran de résultats.
- **Code** : `js/main.js` (boucle, caméras), `js/model.js`, `js/hud.js`, `style.css` ; version des fichiers dans `index.html` (`style.css?v=18`, `hud.js?v=15`, `main.js?v=21`) : à augmenter à chaque modification.
- **Voiture** : `assets/models/tesla-roadster.glb` ; voitures de la ville `assets/models/npc/*.glb`.
- **Caméras (C)** : poursuite, éloignée, cockpit. En cockpit la classe `body.cockpit` réduit la règle de vitesse (échelle 0,6) et la range en bas à droite pour ne pas cacher la route ; les cotes autour de la voiture sont alors masquées.
- **Sauvegarde** : meilleure figure `roadster:bestTrick`.

## Crédits des modèles 3D

Véhicules réels sous licence CC-BY (Sketchfab) : auteurs et licences dans `assets/models/CREDITS.md`.


## Interface (2026-12-11)
Thème sombre et calme (bloc daté à la fin de la feuille de style).
