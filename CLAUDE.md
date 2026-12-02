# Advent of Code 2026 — carnet d'explications

Ce fichier est la référence du projet. Il décrit l'objectif, les conventions et le niveau d'exigence attendu pour chaque jour. Il doit être relu avant de traiter une nouvelle énigme.

## Objectif

Participer à l'Advent of Code 2026 (12 jours, du 1er au 12 décembre) d'une manière un peu différente : pour chaque énigme, on ne produit pas seulement le code qui donne la réponse, mais aussi **une page d'explication riche et didactique** qui permet de comprendre en détail comment le problème a été résolu.

Chaque jour livre donc deux choses :

1. **Le code de la solution**, lisible, commenté, testé sur l'exemple de l'énoncé.
2. **Une page d'explication**, en **français** et en **anglais**, avec des représentations graphiques et des schémas interactifs lorsqu'ils aident à comprendre.

## Ligne éditoriale

La qualité de rédaction est l'exigence principale du projet.

- **Modèle d'inspiration : *The Nature of Code* de Daniel Shiffman.** On en reprend la démarche : partir d'une situation concrète, construire l'intuition pas à pas, ne montrer le code qu'une fois l'idée comprise, puis le faire évoluer par petites étapes. On explique *pourquoi* avant *comment*.
- **Ton clair, relativement neutre et précis.** On s'adresse au lecteur simplement, sans familiarité excessive.
- **À éviter :** les formules « punchy », les superlatifs, l'humour forcé, les comparaisons approximatives ou hasardeuses. Une analogie n'est utilisée que si elle est exacte et qu'elle éclaire réellement le mécanisme.
- **Précision du vocabulaire :** un terme technique est défini à sa première apparition (« table de hachage », « complexité », etc.). On reste cohérent d'une page à l'autre.
- **Honnêteté :** on signale les hypothèses (« l'énoncé suppose qu'il n'y a pas d'égalité »), les cas limites et les limites de la solution.
- **Les deux langues sont des rédactions à part entière**, pas des traductions mot à mot. Chacune doit se lire naturellement.

### Structure type d'une page

Toutes les pages suivent le même plan, pour que la navigation reste cohérente sur le mois :

1. **L'énoncé en bref** — reformulation courte du problème, sans recopier l'énoncé.
2. **Comprendre sur l'exemple** — exploration de l'exemple de l'énoncé, idéalement avec un schéma interactif.
3. **Construire la solution** — une ou plusieurs sections qui partent de l'idée la plus simple et l'améliorent.
4. **Partie 2** — même démarche une fois la seconde énigme débloquée, en montrant comment la solution de la partie 1 évolue (généraliser plutôt que dupliquer). Avant le déblocage, une section courte l'annonce.
5. **Le code complet** — identique au fichier `solution.py` du jour (les deux parties).
6. **Coût de la solution** — complexité en temps et en mémoire, expliquée simplement.
7. **Cas limites** — ce qui pourrait mal se passer et comment le code le gère.
8. **Essayer avec ses propres données** — quand c'est possible, un outil qui exécute l'algorithme dans le navigateur (localement, rien n'est envoyé).
9. **Pour aller plus loin** — quelques exercices, à la manière des « Exercises » de Shiffman.

## Organisation du dépôt

```
CLAUDE.md                  ce fichier
days/dayNN/solution.py     solution du jour (Python 3, bibliothèque standard uniquement)
days/dayNN/test_solution.py tests sur l'exemple de l'énoncé (unittest)
days/dayNN/example.txt     exemple de l'énoncé
tools/embed_code.py        recopie chaque solution dans les pages qui l'affichent
inputs/dayNN.txt           entrée personnelle du puzzle — NON versionnée (.gitignore)
site/                      site statique des explications (aucune étape de build)
  index.html               redirige vers la langue du navigateur
  fr/index.html, en/index.html   calendrier des 12 jours
  fr/dayNN.html, en/dayNN.html   pages d'explication
  assets/style.css         styles communs (thème clair/sombre)
  assets/site.js           en-tête, calendrier, navigation, coloration du code
  assets/days.js           liste des jours publiés (titres FR/EN, étoiles)
  assets/dayNN.js          widgets interactifs propres au jour
```

### Conventions

- **Langage :** Python 3, sans dépendance externe. Le code (noms, commentaires, messages) est écrit en anglais, car le même fichier est affiché dans les pages française et anglaise. Lancer une solution : `python3 days/day01/solution.py` (lit `inputs/day01.txt`) ou `python3 days/day01/solution.py chemin/vers/fichier`.
- **Tests :** `python3 -m unittest discover -s days -t . -p 'test_*.py'` (depuis la racine du dépôt).
- **Entrées personnelles :** l'Advent of Code demande de ne pas les publier. Elles restent dans `inputs/`, ignoré par git. Une page peut en revanche présenter des statistiques agrégées (nombre de lignes, distribution des valeurs) quand elles éclairent le problème.
- **Étoiles :** mettre à jour `stars` dans `site/assets/days.js` à chaque partie résolue.
- **Le code affiché dans la page** doit rester identique à `solution.py`. Il est inséré automatiquement entre les marqueurs `<!-- code:days/dayNN/solution.py -->` et `<!-- /code -->` par `python3 tools/embed_code.py` : relancer ce script après chaque modification d'une solution.
- **Site :** HTML/CSS/JS statique, sans framework ni dépendance réseau obligatoire. Prévisualisation : `python3 -m http.server 8026 --bind 127.0.0.1 --directory site` (ou le serveur « site » de `.claude/launch.json`).
- **Publication :** le site est publié sur GitHub Pages (https://drschizzo.github.io/adventofcode/) par `.github/workflows/pages.yml` à chaque push sur `main`. Le workflow lance les tests et vérifie que le code affiché dans les pages correspond aux fichiers `solution.py`.
- **Ajouter un jour :** créer `days/dayNN/`, ajouter l'entrée dans `site/assets/days.js`, créer `fr/dayNN.html` et `en/dayNN.html` à partir de la page du jour 1 (même gabarit), et éventuellement `assets/dayNN.js`.

### Charte visuelle

- Mise en page éditoriale : colonne de texte de largeur confortable (~70 caractères), sommaire latéral sur grand écran.
- Typographie : serif pour le texte courant, sans-serif pour l'interface, chasse fixe pour le code.
- Couleurs définies comme variables CSS dans `style.css` (thème clair et sombre). Vert sapin pour l'accent, rouge brique pour les mises en évidence, or pour les étoiles. Ne pas introduire de nouvelles couleurs sans les ajouter aux variables.
- Les schémas interactifs utilisent les mêmes composants (boutons `.btn`, cadres `.figure`, légendes `figcaption`) d'un jour à l'autre.
- La page doit rester lisible sur téléphone.
