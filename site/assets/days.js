/*
 * Liste des jours publiés. Ajouter une entrée par jour traité.
 * stars : nombre d'étoiles obtenues (0, 1 ou 2).
 */
window.AOC = {
  year: 2026,
  totalDays: 12,
  days: [
    {
      day: 1,
      stars: 2,
      title: { fr: "La remise poussiéreuse", en: "Dusty Shed" },
      summary: {
        fr: "Compter des occurrences avec un dictionnaire, puis retenir les plus fréquentes et les moins fréquentes.",
        en: "Counting occurrences with a dictionary, then keeping the most and the least frequent ones.",
      },
    },
    {
      day: 2,
      stars: 2,
      title: { fr: "Les champs fulminants", en: "Fulminating Farmland" },
      summary: {
        fr: "Suivre un robot sur un motif de couleurs qui se répète avec le modulo, puis réordonner son programme par une règle gloutonne.",
        en: "Following a robot along a repeating colour pattern with the modulo, then reordering its program with a greedy rule.",
      },
    },
    {
      day: 3,
      stars: 2,
      title: { fr: "La forêt brumeuse", en: "Foggy Forest" },
      summary: {
        fr: "Compter les carrés dont les coins sont des arbres en partant d'un côté, puis faire tourner ce côté d'un quart de tour pour trouver les carrés inclinés.",
        en: "Counting the squares whose corners are trees by starting from one side, then turning that side a quarter turn to find the tilted squares.",
      },
    },
    {
      day: 4,
      stars: 2,
      title: { fr: "Le quai périlleux", en: "Perilous Pier" },
      summary: {
        fr: "Trouver le plus court motif qui, répété, reproduit un code-barres aux couleurs en partie illisibles, en le repliant en colonnes ; puis le faire sur un code-barres de plusieurs milliers de couleurs.",
        en: "Finding the shortest pattern that, repeated, reproduces a barcode with partly unreadable colours, by folding it into columns; then doing so on a barcode thousands of colours long.",
      },
    },
    {
      day: 5,
      stars: 2,
      title: { fr: "L'usine rythmique", en: "Rhythmic Factory" },
      summary: {
        fr: "Représenter chaque bouton d'un micro-ondes par une fonction, puis explorer les nombres atteignables appui par appui, sans revisiter ceux déjà rencontrés ; puis laisser les appuis illimités, l'écran de quatre chiffres assurant la fin de la recherche.",
        en: "Representing each button of a microwave as a function, then exploring the reachable numbers one press at a time, without revisiting those already met; then allowing any number of presses, the four-digit screen ensuring that the search ends.",
      },
    },
    {
      day: 6,
      stars: 2,
      title: { fr: "L'aérodrome voilé", en: "Obscured Airfield" },
      summary: {
        fr: "Trouver le milieu d'une grille de lumières connue par ses seuls fils, en retirant ses bords un à un ; puis placer chaque lumière grâce à ses distances à deux coins et aux huit symétries du carré.",
        en: "Finding the middle of a grid of lights known only by its wires, by removing its borders one by one; then placing every light from its distances to two corners and the eight symmetries of the square.",
      },
    },
    {
      day: 7,
      stars: 2,
      title: { fr: "Les coulées de lave", en: "Lava Flows" },
      summary: {
        fr: "Retrouver une pelle à partir d'instructions qui dépendent les unes des autres, en propageant les positions depuis les lieux connus ; puis trouver un lieu jamais décrit en résolvant toutes les instructions comme un système d'équations linéaires.",
        en: "Finding a shovel from instructions that depend on one another, by spreading positions from the known locations; then finding a location that is never described by solving all the instructions as a system of linear equations.",
      },
    },
    {
      day: 8,
      stars: 2,
      title: { fr: "Le col du mot de passe", en: "Word Pass" },
      summary: {
        fr: "Allonger une graine de lettres par une règle de recopie jusqu'à pouvoir y lire un mot de passe ; puis lire un mot de passe situé cent mille milliards de lettres plus loin, en remontant chaque lettre de copie en copie jusqu'à la graine.",
        en: "Growing a seed of letters by a copying rule until a password can be read in it; then reading a password a hundred trillion letters further on, by tracing each letter back from copy to copy to the seed.",
      },
    },
    {
      day: 9,
      stars: 2,
      title: { fr: "Le glacier paisible", en: "Peaceful Parlor" },
      summary: {
        fr: "Retrouver la forme des pistes abîmées d'un circuit imprimé en retirant, case par case, les formes incompatibles avec les voisines, jusqu'à ce que plus rien ne change ; puis réparer toute la carte en une seule boucle, en interdisant de refermer une chaîne de pistes trop tôt.",
        en: "Recovering the shape of the damaged traces of a circuit board by ruling out, tile by tile, the shapes that clash with the neighbouring tiles, until nothing changes any more; then repairing the whole board into a single loop, by forbidding any chain of traces to close too early.",
      },
    },
    {
      day: 10,
      stars: 2,
      title: { fr: "L'étendue glacée", en: "Icy Expanse" },
      summary: {
        fr: "Mettre chaque robot à l'abri par son plus court chemin, en choisissant l'abri de chacun par programmation dynamique ; puis envoyer les mêmes instructions à tous les robots, et chercher la séquence la plus courte dans l'espace de leurs positions avec A*.",
        en: "Sending each robot to a shelter along its shortest path, choosing each one's shelter by dynamic programming; then sending the same instructions to every robot, and finding the shortest sequence in the space of their positions with A*.",
      },
    },
    {
      day: 11,
      stars: 2,
      title: { fr: "L'entrepôt tentaculaire", en: "Sprawling Warehouse" },
      summary: {
        fr: "Exécuter un programme à un seul registre dont les instructions sont des translations et des symétries, parfois conditionnelles ; puis trouver toutes les valeurs de départ menant à un résultat donné, en remontant le programme avec des intervalles.",
        en: "Running a one-register program whose instructions are translations and reflections, some of them conditional; then finding every starting value that leads to a given result, by walking the program backwards with intervals.",
      },
    },
    {
      day: 12,
      stars: 2,
      title: { fr: "L'atelier insondable", en: "Unfathomable Workshop" },
      summary: {
        fr: "Traverser un atelier fait de salles emboîtées sur neuf niveaux, en résumant chaque salle, puis chaque bloc de salles, par les distances entre ses quatre portes, calculées avec l'algorithme de Dijkstra.",
        en: "Crossing a workshop made of rooms nested nine levels deep, by summing up each room, then each block of rooms, by the distances between its four doorways, computed with Dijkstra's algorithm.",
      },
    },
  ],
};
