# Advent of Code 2026 — carnet d'explications

Solutions commentées des énigmes de l'[Advent of Code 2026](https://adventofcode.com/2026), accompagnées d'un site qui explique pas à pas comment chacune a été résolue.

**Site :** https://drschizzo.github.io/adventofcode/ (français et anglais)

## La démarche

L'objectif n'est pas seulement de trouver la réponse, mais de rendre le raisonnement compréhensible. Pour chaque jour, on livre :

- **une solution** en Python, courte, lisible et testée sur l'exemple de l'énoncé ;
- **une page d'explication**, en français et en anglais, qui part de l'exemple, construit l'idée progressivement, puis la traduit en code et en mesure le coût. Des figures interactives montrent les algorithmes à l'œuvre, et un outil permet d'appliquer la solution à ses propres données, directement dans le navigateur.

Le ton des explications s'inspire de *The Nature of Code* de Daniel Shiffman : partir du concret, expliquer le pourquoi avant le comment, faire évoluer le code par petites étapes. Les conventions de rédaction et le plan commun à toutes les pages sont décrits dans [CLAUDE.md](CLAUDE.md).

## Organisation du dépôt

```
days/dayNN/
  solution.py          solution du jour (bibliothèque standard uniquement)
  test_solution.py     tests sur l'exemple de l'énoncé
  example.txt          exemple de l'énoncé
inputs/                entrées personnelles (non versionnées)
site/                  site statique publié sur GitHub Pages
  fr/, en/             calendrier et pages d'explication de chaque jour
  assets/              styles, navigation commune, figures interactives
tools/embed_code.py    recopie chaque solution dans les pages qui l'affichent
CLAUDE.md              référence du projet : objectifs, style, conventions
```

## Utilisation

Lancer une solution (lit `inputs/dayNN.txt` par défaut) :

```bash
python3 days/day01/solution.py
```

Lancer tous les tests :

```bash
python3 -m unittest discover -s days -t . -p 'test_*.py'
```

Prévisualiser le site en local, sur http://localhost:8026 :

```bash
python3 -m http.server 8026 --bind 127.0.0.1 --directory site
```

Après une modification d'une solution, mettre à jour le code affiché dans les pages :

```bash
python3 tools/embed_code.py
```

## Publication

Chaque push sur `main` déclenche [un workflow](.github/workflows/pages.yml) qui lance les tests, vérifie que le code des pages correspond aux fichiers `solution.py`, puis publie le dossier `site/`.

## Entrées

Conformément à la demande de l'Advent of Code, les entrées personnelles ne sont pas publiées : le dossier `inputs/` est exclu du dépôt. Les énigmes sont l'œuvre d'Eric Wastl.
