/*
 * Jour 10 — figures interactives.
 *   fig-paths      : partie 1, les régions de l'exemple, le plus court chemin de chaque robot
 *                    et le graphe des cases (chaque compartiment est un arbre).
 *   fig-bfs        : le parcours en largeur, case par case.
 *   fig-assign     : choisir une affectation des abris, comparée au choix glouton et à l'optimum.
 *   fig-broadcast  : partie 2, envoyer soi-même des instructions à tous les robots,
 *                    ou rejouer une séquence la plus courte trouvée par A*.
 *   fig-states     : l'espace des états de deux robots, exploré par BFS ou par A*.
 *   fig-cost       : nombre d'états mémorisés sur l'entrée, BFS contre A*.
 *   fig-impossible : une région sans séquence commune.
 *   fig-try        : les deux parties sur les données du lecteur.
 */
(function () {
  "use strict";

  var lang = document.documentElement.lang === "en" ? "en" : "fr";
  var nf = new Intl.NumberFormat(lang === "fr" ? "fr-FR" : "en-US");

  var T = {
    fr: {
      region: "Région {n}",
      robot: "robot", robots: "robots",
      sum: "Distances : {terms} = <b>{total}</b> instructions.",
      legend1: ["mur (cristaux)", "compartiments", "robot", "abri", "plus court chemin"],
      legend2: ["robot", "robot dans un abri", "robot bloqué par la dernière instruction", "abri"],
      moves: { U: "↑", D: "↓", L: "←", R: "→" },
      moveNames: { U: "haut", D: "bas", L: "gauche", R: "droite" },
      undo: "Annuler", reset: "Recommencer", best: "Séquence la plus courte", next: "Suivante ▶",
      count: "Instructions envoyées : <b>{n}</b>.",
      home: " Robots dans un abri : <b>{k}</b> sur {r}.",
      estimate: " Estimation d'A* : au moins <b>{h}</b> instruction(s) restante(s).",
      done: " <b>Tous les robots sont dans un abri.</b>",
      optimal: " C'est le minimum pour cette région.",
      notOptimal: " Le minimum pour cette région est {best}.",
      seqLabel: "Séquence : ",
      empty: "(aucune)",
      keys: "Les flèches du clavier fonctionnent aussi quand la figure a le focus.",
      compute: "Calculer", useExample: "Remettre l'exemple",
      thRegion: "Région", thRobots: "Robots", thP1: "Partie 1", thP2: "Partie 2", thStates: "États (A*)",
      product: "Produit",
      seqTitle: "Une séquence la plus courte pour la région {n} :",
      err: "Erreur : {m}",
      errShelters: "moins d'abris que de robots",
      errReach: "un robot ne peut atteindre aucun abri libre",
      errShare: "deux robots partagent un compartiment",
      errNever: "aucune séquence ne met tous les robots à l'abri en même temps",
      errTooMany: "plus de {m} états : le calcul est arrêté pour ne pas bloquer le navigateur",
      errMaskSize: "plus de {m} abris : l'affectation de la partie 1 n'est pas calculée",
      errEmpty: "Aucune région reconnue.",
      errChars: "Caractère inconnu « {c} » dans la région {n}.",
      never: " Pour cette région, aucune séquence ne met les deux robots à l'abri en même temps.",
      showGraph: "Montrer le graphe des cases", hideGraph: "Masquer le graphe",
      treeInfo: "Compartiment {k} : {n} cases, {e} passages.",
      bfsStep: "Case suivante", bfsLayer: "Distance suivante", bfsAll: "Tout", bfsReset: "Recommencer",
      bfsStart: "Départ : la case choisie, à distance 0. Elle est la seule case de la file. Un clic sur une autre case ouverte fait partir le parcours de celle-ci.",
      bfsInfo: "Case retirée de la file : ligne {r}, colonne {c}, à distance {d}. {added} File : {q} case(s) en attente.",
      bfsAdded: "Voisines découvertes, à distance {d} : {n}.",
      bfsNone: "Aucune voisine nouvelle.",
      bfsDone: "Parcours terminé : {n} cases atteintes ; la plus lointaine est à distance {m}.",
      legendBfs: ["case de départ", "dernière case retirée de la file", "case en attente dans la file", "distance connue"],
      thRobot: "Robot",
      assignHelp: "Un clic dans le tableau attribue un abri à un robot ; si l'abri était déjà pris, les deux robots échangent leurs abris.",
      greedy: "Glouton", bestAssign: "Affectation optimale",
      assignTotal: "Affectation choisie : {terms} = <b>{t}</b> instructions.",
      assignIsBest: " C'est le minimum.",
      assignNotBest: " Le minimum est {b}.",
      algoBfs: "Parcours en largeur", algoAstar: "A*",
      one: "Un état", ten: "10 états", toGoal: "Jusqu'au but",
      axisRow: "robot 1 : distance à l'abri ↓", axisCol: "robot 2 : distance à l'abri →",
      statesInfo: "États retirés de la file : <b>{p}</b> ; états rencontrés : <b>{m}</b> sur {total} possibles.",
      statesFound: " L'état final est atteint en <b>{g}</b> instructions : <code>{seq}</code>.",
      statesShown: "État affiché : robot 1 à distance {a} de son abri, robot 2 à distance {b}{g}.",
      statesG: " ; atteint en {g} instruction(s)",
      legendStates: ["état pas encore rencontré", "en attente dans la file", "retiré de la file", "dernier état retiré", "chemin trouvé"],
      costRegion: "{r} robots × {n} cases",
      costStopped: "arrêté après 5 000 000",
      legendCost: ["parcours en largeur", "A*"],
      costAxis: "états mémorisés (échelle logarithmique)",
    },
    en: {
      region: "Region {n}",
      robot: "robot", robots: "robots",
      sum: "Distances: {terms} = <b>{total}</b> instructions.",
      legend1: ["wall (crystals)", "compartments", "robot", "shelter", "shortest path"],
      legend2: ["robot", "robot in a shelter", "robot blocked by the last instruction", "shelter"],
      moves: { U: "↑", D: "↓", L: "←", R: "→" },
      moveNames: { U: "up", D: "down", L: "left", R: "right" },
      undo: "Undo", reset: "Start again", best: "Shortest sequence", next: "Next ▶",
      count: "Instructions sent: <b>{n}</b>.",
      home: " Robots in a shelter: <b>{k}</b> of {r}.",
      estimate: " A* estimate: at least <b>{h}</b> instruction(s) left.",
      done: " <b>Every robot is in a shelter.</b>",
      optimal: " This is the minimum for this region.",
      notOptimal: " The minimum for this region is {best}.",
      seqLabel: "Sequence: ",
      empty: "(none)",
      keys: "The keyboard arrows also work when the figure has the focus.",
      compute: "Compute", useExample: "Restore the example",
      thRegion: "Region", thRobots: "Robots", thP1: "Part 1", thP2: "Part 2", thStates: "States (A*)",
      product: "Product",
      seqTitle: "A shortest sequence for region {n}:",
      err: "Error: {m}",
      errShelters: "fewer shelters than robots",
      errReach: "some robot cannot reach a free shelter",
      errShare: "two robots share a compartment",
      errNever: "no sequence puts every robot in a shelter at the same time",
      errTooMany: "more than {m} states: the search is stopped so as not to freeze the browser",
      errMaskSize: "more than {m} shelters: the part 1 assignment is not computed",
      errEmpty: "No region found.",
      errChars: "Unknown character “{c}” in region {n}.",
      never: " For this region, no sequence puts both robots in a shelter at the same time.",
      showGraph: "Show the graph of tiles", hideGraph: "Hide the graph",
      treeInfo: "Compartment {k}: {n} tiles, {e} passages.",
      bfsStep: "Next tile", bfsLayer: "Next distance", bfsAll: "All", bfsReset: "Start again",
      bfsStart: "Start: the chosen tile, at distance 0. It is the only tile in the queue. Clicking another open tile starts the search from there.",
      bfsInfo: "Tile taken from the queue: row {r}, column {c}, at distance {d}. {added} Queue: {q} tile(s) waiting.",
      bfsAdded: "Neighbours discovered, at distance {d}: {n}.",
      bfsNone: "No new neighbour.",
      bfsDone: "Search finished: {n} tiles reached; the farthest is at distance {m}.",
      legendBfs: ["starting tile", "last tile taken from the queue", "tile waiting in the queue", "known distance"],
      thRobot: "Robot",
      assignHelp: "Clicking in the table gives a shelter to a robot; if the shelter was taken, the two robots swap their shelters.",
      greedy: "Greedy", bestAssign: "Best assignment",
      assignTotal: "Chosen assignment: {terms} = <b>{t}</b> instructions.",
      assignIsBest: " This is the minimum.",
      assignNotBest: " The minimum is {b}.",
      algoBfs: "Breadth-first search", algoAstar: "A*",
      one: "One state", ten: "10 states", toGoal: "Up to the goal",
      axisRow: "robot 1: distance to shelter ↓", axisCol: "robot 2: distance to shelter →",
      statesInfo: "States taken from the queue: <b>{p}</b>; states met: <b>{m}</b> of {total} possible.",
      statesFound: " The final state is reached in <b>{g}</b> instructions: <code>{seq}</code>.",
      statesShown: "State shown: robot 1 at distance {a} from its shelter, robot 2 at distance {b}{g}.",
      statesG: "; reached in {g} instruction(s)",
      legendStates: ["state not met yet", "waiting in the queue", "taken from the queue", "last state taken", "path found"],
      costRegion: "{r} robots × {n} tiles",
      costStopped: "stopped after 5,000,000",
      legendCost: ["breadth-first search", "A*"],
      costAxis: "states stored (logarithmic scale)",
    },
  }[lang];

  function fmt(s, v) { return s.replace(/\{(\w+)\}/g, function (_, k) { return v[k]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function fail(key, vars) { var e = new Error(fmt(T[key], vars || {})); e.known = true; throw e; }

  var EXAMPLE = [
    "###################",
    "#@#...#@....#@....#",
    "#.#.#.#.###.#.#####",
    "#...#.#.#.#.#.#...#",
    "#.#####.#.#.#.#.#.#",
    "#....S#...#S#...#S#",
    "###################",
    "",
    "#########################",
    "#@..#.#@....#@..#.#@....#",
    "#.###.#.#####.#.#.#####.#",
    "#.....#.#...#.#.#.#.#...#",
    "#####.#.#.###.###.#.#.###",
    "#....S#....S#....S#....S#",
    "#########################",
    "",
    "#########################",
    "#@..#...#@....#.#@......#",
    "#.#.#.#.#.#####.#.#.#####",
    "#.#...#.#.#.....#.#.....#",
    "#.#######.#.###.#.#####.#",
    "#...#...#.#...#.#.#...#.#",
    "#.#.#.###.###.#.#.###.#.#",
    "#.#....S#.....#S#...#..S#",
    "#########################",
  ].join("\n");

  var MOVES = { U: [-1, 0], D: [1, 0], L: [0, -1], R: [0, 1] };
  var ORDER = ["U", "D", "L", "R"];
  var MAX_STATES = 3000000, MAX_SHELTERS = 20;

  /* --- Même logique que solution.py -------------------------------------- */

  function parse(text) {
    var blocks = text.replace(/\r/g, "").trim().split(/\n\s*\n/);
    return blocks.filter(function (b) { return b.trim(); }).map(function (b) {
      return b.split("\n").map(function (row) { return row.replace(/\s+$/, ""); });
    });
  }

  // Une région : lignes, largeur, cases repérées par l'indice r * W + c.
  function Region(rows) {
    this.rows = rows;
    this.H = rows.length;
    this.W = Math.max.apply(null, rows.map(function (r) { return r.length; }));
    this.robots = [];
    this.shelters = [];
    for (var r = 0; r < this.H; r++) {
      for (var c = 0; c < this.W; c++) {
        var t = this.tile(r, c);
        if (t === "@") this.robots.push(r * this.W + c);
        if (t === "S") this.shelters.push(r * this.W + c);
      }
    }
  }
  Region.prototype.tile = function (r, c) {
    if (r < 0 || r >= this.H || c < 0) return "#";
    var ch = this.rows[r].charAt(c);
    return ch === "" ? "#" : ch;
  };
  Region.prototype.open = function (r, c) { return this.tile(r, c) !== "#"; };
  // La case atteinte depuis `id` par l'instruction `m`, ou `id` si un mur est dans le chemin.
  Region.prototype.step = function (id, m) {
    var r = Math.floor(id / this.W) + MOVES[m][0], c = id % this.W + MOVES[m][1];
    return this.open(r, c) ? r * this.W + c : id;
  };
  // Parcours en largeur depuis une ou plusieurs cases : distance de chaque case (−1 si inaccessible).
  Region.prototype.distances = function (starts) {
    var dist = new Int32Array(this.H * this.W).fill(-1), queue = [], head = 0;
    starts.forEach(function (s) { dist[s] = 0; queue.push(s); });
    while (head < queue.length) {
      var id = queue[head++];
      for (var k = 0; k < 4; k++) {
        var n = this.step(id, ORDER[k]);
        if (n !== id && dist[n] < 0) { dist[n] = dist[id] + 1; queue.push(n); }
      }
    }
    return dist;
  };

  // Partie 1 : affectation des abris aux robots, par programmation dynamique sur
  // les masques d'abris déjà pris. Renvoie le total et l'abri de chaque robot.
  function fewestMoves(reg) {
    var R = reg.robots.length, S = reg.shelters.length;
    if (S < R) fail("errShelters");
    if (S > MAX_SHELTERS) fail("errMaskSize", { m: MAX_SHELTERS });
    var cost = reg.robots.map(function (rb) {
      var d = reg.distances([rb]);
      return reg.shelters.map(function (s) { return d[s] < 0 ? Infinity : d[s]; });
    });
    var memo = new Map();
    function best(i, used) {
      if (i === R) return 0;
      var key = i * (1 << S) + used;
      if (memo.has(key)) return memo.get(key);
      var b = Infinity;
      for (var j = 0; j < S; j++) {
        if (used & (1 << j) || cost[i][j] === Infinity) continue;
        b = Math.min(b, cost[i][j] + best(i + 1, used | (1 << j)));
      }
      memo.set(key, b);
      return b;
    }
    var total = best(0, 0);
    if (total === Infinity) fail("errReach");
    // Retrouver l'affectation qui atteint ce total.
    var assign = [], used = 0;
    for (var i = 0; i < R; i++) {
      for (var j = 0; j < S; j++) {
        if (used & (1 << j) || cost[i][j] === Infinity) continue;
        if (cost[i][j] + best(i + 1, used | (1 << j)) === best(i, used)) { assign.push(j); used |= 1 << j; break; }
      }
    }
    return { total: total, assign: assign, cost: cost };
  }

  // Distances de chaque case à l'abri le plus proche du compartiment de chaque robot.
  function remainingMaps(reg) {
    return reg.robots.map(function (rb) {
      var reach = reg.distances([rb]), shelters = [], robotsHere = 0;
      for (var id = 0; id < reach.length; id++) {
        if (reach[id] < 0) continue;
        var t = reg.tile(Math.floor(id / reg.W), id % reg.W);
        if (t === "@") robotsHere++;
        if (t === "S") shelters.push(id);
      }
      if (robotsHere > 1) fail("errShare");
      if (!shelters.length) fail("errReach");
      return reg.distances(shelters);
    });
  }

  // File de priorité (tas binaire) sur [priorité, ...].
  function Heap() { this.a = []; }
  Heap.prototype.push = function (x) {
    var a = this.a, i = a.length; a.push(x);
    while (i > 0) { var p = (i - 1) >> 1; if (a[p][0] <= x[0]) break; a[i] = a[p]; i = p; }
    a[i] = x;
  };
  Heap.prototype.pop = function () {
    var a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      var i = 0, n = a.length;
      for (;;) {
        var l = 2 * i + 1, r = l + 1, m = i;
        if (l < n && a[l][0] < (m === i ? last[0] : a[m][0])) m = l;
        if (r < n && a[r][0] < (m === i ? last[0] : a[m][0])) m = r;
        if (m === i) break;
        a[i] = a[m]; i = m;
      }
      a[i] = last;
    }
    return top;
  };
  Heap.prototype.size = function () { return this.a.length; };

  // Partie 2 : A* sur les tuples de positions. Renvoie le nombre d'instructions,
  // une séquence qui l'atteint et le nombre d'états rencontrés.
  function broadcastMoves(reg) {
    var rem = remainingMaps(reg), n = reg.robots.length;
    function estimate(st) { var h = 0; for (var i = 0; i < n; i++) h = Math.max(h, rem[i][st[i]]); return h; }
    var start = reg.robots.slice(), startKey = start.join(",");
    var best = new Map([[startKey, 0]]), parent = new Map();
    var heap = new Heap();
    heap.push([estimate(start), 0, start, startKey]);
    while (heap.size()) {
      var item = heap.pop(), count = item[1], st = item[2], key = item[3];
      if (count > best.get(key)) continue;
      if (estimate(st) === 0) {
        var seq = [];
        while (parent.has(key)) { var p = parent.get(key); seq.push(p[1]); key = p[0]; }
        return { total: count, seq: seq.reverse(), states: best.size };
      }
      for (var k = 0; k < 4; k++) {
        var m = ORDER[k], nx = new Array(n);
        for (var i = 0; i < n; i++) nx[i] = reg.step(st[i], m);
        var nk = nx.join(","), old = best.get(nk);
        if (old === undefined || count + 1 < old) {
          best.set(nk, count + 1);
          parent.set(nk, [key, m]);
          heap.push([count + 1 + estimate(nx), count + 1, nx, nk]);
        }
      }
      if (best.size > MAX_STATES) fail("errTooMany", { m: nf.format(MAX_STATES) });
    }
    fail("errNever");
  }

  /* --- Dessin d'une région ------------------------------------------------ */

  var SVGNS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs) {
    var e = document.createElementNS(SVGNS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }

  // Indice du compartiment de chaque case ouverte (pour l'ombrage alterné).
  function parts(reg) {
    var part = new Int32Array(reg.H * reg.W).fill(-1), k = 0;
    for (var id = 0; id < part.length; id++) {
      if (part[id] >= 0 || !reg.open(Math.floor(id / reg.W), id % reg.W)) continue;
      var d = reg.distances([id]);
      for (var j = 0; j < d.length; j++) if (d[j] >= 0) part[j] = k;
      k++;
    }
    return part;
  }

  function cellSize(stage, reg) {
    var w = (stage.clientWidth || 640) - 4;
    return Math.max(9, Math.min(28, Math.floor(w / reg.W)));
  }

  // `plain` : sans l'ombrage alterné des compartiments.
  function drawRegion(stage, reg, s, plain) {
    var svg = svgEl("svg", { "class": "ice", width: reg.W * s, height: reg.H * s, viewBox: "0 0 " + reg.W * s + " " + reg.H * s, role: "img" });
    var part = parts(reg);
    for (var r = 0; r < reg.H; r++) {
      for (var c = 0; c < reg.W; c++) {
        var id = r * reg.W + c, open = reg.open(r, c);
        svg.appendChild(svgEl("rect", {
          "class": open ? "open" + (!plain && part[id] % 2 ? " alt" : "") : "wall",
          x: c * s, y: r * s, width: s, height: s,
        }));
        if (reg.tile(r, c) === "S") {
          svg.appendChild(svgEl("rect", { "class": "shelter", x: c * s + 2.5, y: r * s + 2.5, width: s - 5, height: s - 5, rx: 2 }));
        }
      }
    }
    return svg;
  }

  function center(reg, id, s) { return [(id % reg.W + 0.5) * s, (Math.floor(id / reg.W) + 0.5) * s]; }

  function legend(classes, labels) {
    return '<div class="legend">' + classes.map(function (c, i) {
      return '<span><span class="sw ' + c + '"></span>' + labels[i] + "</span>";
    }).join("") + "</div>";
  }

  function regionButtons(container, count, onPick) {
    var row = document.createElement("div");
    row.className = "controls";
    row.style.marginTop = "0";
    var buttons = [];
    for (var i = 0; i < count; i++) {
      var b = document.createElement("button");
      b.className = "btn";
      b.type = "button";
      b.textContent = fmt(T.region, { n: i + 1 });
      b.addEventListener("click", (function (k) { return function () { pick(k); }; })(i));
      buttons.push(b);
      row.appendChild(b);
    }
    function pick(k) {
      buttons.forEach(function (b, i) { b.classList.toggle("primary", i === k); });
      onPick(k);
    }
    container.appendChild(row);
    return pick;
  }

  var REGIONS = parse(EXAMPLE).map(function (rows) { return new Region(rows); });

  /* --- Les plus courts chemins de la partie 1 ---------------------------- */

  function initPaths() {
    var fig = document.getElementById("fig-paths");
    if (!fig) return;
    var stage = $(".stage", fig);
    var wrap = document.createElement("div"), info = document.createElement("p");
    wrap.className = "ice-wrap";
    info.className = "ice-status";
    var current = 0, graph = false;
    var pick = regionButtons(stage, REGIONS.length, function (k) { current = k; draw(); });
    var toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "btn";
    toggle.textContent = T.showGraph;
    toggle.addEventListener("click", function () {
      graph = !graph;
      toggle.textContent = graph ? T.hideGraph : T.showGraph;
      draw();
    });
    stage.lastChild.appendChild(toggle);
    stage.appendChild(wrap);
    stage.appendChild(info);
    stage.insertAdjacentHTML("beforeend", legend(
      ["ice-wall", "ice-part", "ice-robot", "ice-shelter", "ice-route"], T.legend1));

    function draw() {
      var reg = REGIONS[current], s = cellSize(stage, reg), res = fewestMoves(reg);
      var svg = drawRegion(stage, reg, s), terms = [];
      if (graph) {
        // Une case ouverte = un point ; un passage entre deux cases voisines = un trait.
        var part = parts(reg), counts = [];
        for (var id = 0; id < reg.H * reg.W; id++) {
          if (part[id] < 0) continue;
          counts[part[id]] = counts[part[id]] || { n: 0, e: 0 };
          counts[part[id]].n++;
          var a = center(reg, id, s);
          ["R", "D"].forEach(function (m) {
            var nb = reg.step(id, m);
            if (nb === id) return;
            counts[part[id]].e++;
            var b = center(reg, nb, s);
            svg.appendChild(svgEl("line", { "class": "edge", x1: a[0], y1: a[1], x2: b[0], y2: b[1] }));
          });
          svg.appendChild(svgEl("circle", { "class": "node", cx: a[0], cy: a[1], r: Math.max(2, s * 0.12) }));
        }
      }
      if (!graph) reg.robots.forEach(function (rb, i) {
        var shelter = reg.shelters[res.assign[i]], dist = reg.distances([shelter]);
        // Descendre la distance à l'abri, case par case, depuis le robot.
        var pts = [center(reg, rb, s)], id = rb;
        while (dist[id] > 0) {
          for (var k = 0; k < 4; k++) {
            var n = reg.step(id, ORDER[k]);
            if (n !== id && dist[n] === dist[id] - 1) { id = n; break; }
          }
          pts.push(center(reg, id, s));
        }
        svg.appendChild(svgEl("polyline", { "class": "route", points: pts.map(function (p) { return p.join(","); }).join(" ") }));
        terms.push(res.cost[i][res.assign[i]]);
      });
      if (!graph) reg.robots.forEach(function (rb) {
        var p = center(reg, rb, s);
        svg.appendChild(svgEl("circle", { "class": "robot", cx: p[0], cy: p[1], r: s * 0.32 }));
      });
      wrap.innerHTML = "";
      wrap.appendChild(svg);
      info.innerHTML = graph
        ? counts.map(function (c, k) { return fmt(T.treeInfo, { k: k + 1, n: c.n, e: c.e }); }).join("<br>")
        : fmt(T.sum, { terms: terms.join(" + "), total: res.total });
    }
    pick(0);
    window.addEventListener("resize", draw);
  }

  /* --- Mode diffusion ---------------------------------------------------- */

  function initBroadcast(figId, regions) {
    var fig = document.getElementById(figId);
    if (!fig) return;
    var stage = $(".stage", fig);
    stage.tabIndex = 0;
    var current = 0, seq = [], script = null, optimal = [];
    function choose(k) {
      current = k; seq = []; script = null;
      if (optimal[k] === undefined) {
        try { optimal[k] = broadcastMoves(regions[k]); }
        catch (e) { if (!e.known) throw e; optimal[k] = null; }
      }
      draw();
    }
    var pick = regions.length > 1 ? regionButtons(stage, regions.length, choose) : choose;

    var wrap = document.createElement("div");
    wrap.className = "ice-wrap";
    stage.appendChild(wrap);

    var controls = document.createElement("div");
    controls.className = "controls";
    var pad = document.createElement("div");
    pad.className = "ice-pad";
    var cls = { U: "up", D: "down", L: "left", R: "right" };
    ORDER.forEach(function (m) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "btn " + cls[m];
      b.textContent = T.moves[m];
      b.title = T.moveNames[m];
      b.setAttribute("aria-label", T.moveNames[m]);
      b.addEventListener("click", function () { send(m); });
      pad.appendChild(b);
    });
    controls.appendChild(pad);
    function button(label, fn, primary) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "btn" + (primary ? " primary" : "");
      b.textContent = label;
      b.addEventListener("click", fn);
      controls.appendChild(b);
      return b;
    }
    var undoBtn = button(T.undo, function () { seq.pop(); draw(); });
    button(T.reset, function () { seq = []; script = null; draw(); });
    var bestBtn = button(T.best, function () { seq = []; script = optimal[current].seq; draw(); });
    var nextBtn = button(T.next, function () { if (script && seq.length < script.length) { seq.push(script[seq.length]); draw(); } }, true);
    stage.appendChild(controls);

    var seqLine = document.createElement("p"), status = document.createElement("p");
    seqLine.className = "ice-seq";
    status.className = "ice-status";
    stage.appendChild(seqLine);
    stage.appendChild(status);
    stage.insertAdjacentHTML("beforeend", '<p class="muted" style="font-size:.8rem;margin:.4rem 0">' + T.keys + "</p>");
    stage.insertAdjacentHTML("beforeend", legend(["ice-robot", "ice-home", "ice-stuck", "ice-shelter"], T.legend2));

    function send(m) {
      // Une instruction manuelle abandonne la séquence rejouée si elle s'en écarte.
      if (script && script[seq.length] !== m) script = null;
      seq.push(m);
      draw();
    }

    stage.addEventListener("keydown", function (e) {
      var m = { ArrowUp: "U", ArrowDown: "D", ArrowLeft: "L", ArrowRight: "R" }[e.key];
      if (m) { e.preventDefault(); send(m); }
    });

    function draw() {
      var reg = regions[current], s = cellSize(stage, reg), rem = remainingMaps(reg);
      var pos = reg.robots.slice(), trails = pos.map(function (p) { return [p]; }), stuck = [];
      seq.forEach(function (m, k) {
        for (var i = 0; i < pos.length; i++) {
          var n = reg.step(pos[i], m);
          if (k === seq.length - 1) stuck[i] = n === pos[i];
          if (n !== pos[i]) trails[i].push(n);
          pos[i] = n;
        }
      });
      var svg = drawRegion(stage, reg, s);
      trails.forEach(function (t) {
        if (t.length < 2) return;
        svg.appendChild(svgEl("polyline", { "class": "trail", points: t.map(function (id) { return center(reg, id, s).join(","); }).join(" ") }));
      });
      var home = 0, h = 0;
      pos.forEach(function (id, i) {
        var p = center(reg, id, s), inShelter = rem[i][id] === 0;
        if (inShelter) home++;
        h = Math.max(h, rem[i][id]);
        svg.appendChild(svgEl("circle", {
          "class": "robot" + (inShelter ? " home" : "") + (stuck[i] ? " stuck" : ""),
          cx: p[0], cy: p[1], r: s * 0.32,
        }));
      });
      wrap.innerHTML = "";
      wrap.appendChild(svg);

      var done = seq.join("");
      var todo = script && seq.join("") === script.slice(0, seq.length).join("") ? script.slice(seq.length).join("") : "";
      seqLine.innerHTML = T.seqLabel + (done || todo
        ? '<span class="done">' + done + '</span><span class="todo">' + todo + "</span>"
        : '<span class="todo">' + T.empty + "</span>");

      var best = optimal[current] ? optimal[current].total : null;
      var text = fmt(T.count, { n: seq.length }) + fmt(T.home, { k: home, r: pos.length });
      if (home === pos.length) text += T.done + (seq.length === best ? T.optimal : fmt(T.notOptimal, { best: best }));
      else text += fmt(T.estimate, { h: h });
      if (best === null) text += T.never;
      status.innerHTML = text;
      undoBtn.disabled = !seq.length;
      nextBtn.disabled = !todo;
      bestBtn.hidden = nextBtn.hidden = best === null;
    }
    pick(0);
    window.addEventListener("resize", draw);
  }

  /* --- Petits outils communs aux nouvelles figures ----------------------- */

  function makeButton(parent, label, fn, primary) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "btn" + (primary ? " primary" : "");
    b.textContent = label;
    b.addEventListener("click", fn);
    parent.appendChild(b);
    return b;
  }
  function block(parent, tag, cls) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    parent.appendChild(e);
    return e;
  }
  function svgText(svg, x, y, text, cls) {
    var t = svgEl("text", { x: x, y: y, "class": cls || "" });
    t.textContent = text;
    svg.appendChild(t);
    return t;
  }

  /* --- Le parcours en largeur, case par case ------------------------------ */

  function initBfs() {
    var fig = document.getElementById("fig-bfs");
    if (!fig) return;
    var stage = $(".stage", fig), reg = REGIONS[2];
    var start, dist, queue, head, last, added;
    var wrap = block(stage, "div", "ice-wrap");
    var controls = block(stage, "div", "controls");
    makeButton(controls, T.bfsStep, function () { pop(); draw(); }, true);
    makeButton(controls, T.bfsLayer, function () {
      if (head >= queue.length) return;
      var d = dist[queue[head]];
      while (head < queue.length && dist[queue[head]] === d) pop();
      draw();
    });
    makeButton(controls, T.bfsAll, function () { while (head < queue.length) pop(); draw(); });
    makeButton(controls, T.bfsReset, function () { reset(start); draw(); });
    var info = block(stage, "p", "ice-status");
    stage.insertAdjacentHTML("beforeend", legend(["ice-start", "ice-last", "ice-queued", "ice-seen"], T.legendBfs));

    function reset(from) {
      start = from;
      dist = new Int32Array(reg.H * reg.W).fill(-1);
      dist[start] = 0;
      queue = [start]; head = 0; last = -1; added = null;
    }
    // Une itération de la boucle de `distances` : retirer une case, découvrir ses voisines.
    function pop() {
      if (head >= queue.length) return;
      last = queue[head++];
      added = [];
      for (var k = 0; k < 4; k++) {
        var n = reg.step(last, ORDER[k]);
        if (n !== last && dist[n] < 0) { dist[n] = dist[last] + 1; queue.push(n); added.push(n); }
      }
    }
    function draw() {
      var s = cellSize(stage, reg), svg = drawRegion(stage, reg, s, true);
      for (var i = 0; i < queue.length; i++) {
        var id = queue[i], r = Math.floor(id / reg.W), c = id % reg.W;
        var cls = "bfs-cell" + (i >= head ? " queued" : " seen") + (id === last ? " last" : "") + (id === start ? " start" : "");
        svg.appendChild(svgEl("rect", { "class": cls, x: c * s + 1.5, y: r * s + 1.5, width: s - 3, height: s - 3, rx: 3 }));
        if (s >= 14) svgText(svg, (c + 0.5) * s, (r + 0.5) * s + 4, dist[id], "bfs-num");
      }
      // Un clic sur une case ouverte relance le parcours depuis cette case.
      svg.addEventListener("click", function (e) {
        var box = svg.getBoundingClientRect();
        var c = Math.floor((e.clientX - box.left) / box.width * reg.W), r = Math.floor((e.clientY - box.top) / box.height * reg.H);
        if (reg.open(r, c)) { reset(r * reg.W + c); draw(); }
      });
      svg.style.cursor = "pointer";
      wrap.innerHTML = "";
      wrap.appendChild(svg);
      if (last < 0) info.innerHTML = T.bfsStart;
      else if (head >= queue.length) info.innerHTML = fmt(T.bfsDone, { n: queue.length, m: dist[queue[queue.length - 1]] });
      else info.innerHTML = fmt(T.bfsInfo, {
        r: Math.floor(last / reg.W), c: last % reg.W, d: dist[last], q: queue.length - head,
        added: added.length ? fmt(T.bfsAdded, { d: dist[last] + 1, n: added.length }) : T.bfsNone,
      });
    }
    reset(reg.robots[0]);
    draw();
    window.addEventListener("resize", draw);
  }

  /* --- Choisir une affectation ------------------------------------------- */

  var ASSIGN = new Region([
    "############",
    "#S..@.S@...#",
    "#.########.#",
    "#........@S#",
    "############",
  ]);

  function initAssign() {
    var fig = document.getElementById("fig-assign");
    if (!fig) return;
    var stage = $(".stage", fig), reg = ASSIGN, res = fewestMoves(reg);
    var R = reg.robots.length, letters = "ABCDEFGH";
    var wrap = block(stage, "div", "ice-wrap");
    var tableWrap = block(stage, "div");
    tableWrap.style.overflowX = "auto";
    var controls = block(stage, "div", "controls");
    makeButton(controls, T.greedy, function () { assign = greedy(); draw(); });
    makeButton(controls, T.bestAssign, function () { assign = res.assign.slice(); draw(); }, true);
    var info = block(stage, "p", "ice-status");
    stage.insertAdjacentHTML("beforeend", '<p class="muted" style="font-size:.8rem;margin:.4rem 0">' + T.assignHelp + "</p>");

    // Chaque robot, dans l'ordre de lecture, prend l'abri libre le plus proche.
    function greedy() {
      var used = {}, out = [];
      for (var i = 0; i < R; i++) {
        var best = -1;
        for (var j = 0; j < reg.shelters.length; j++) {
          if (!used[j] && (best < 0 || res.cost[i][j] < res.cost[i][best])) best = j;
        }
        used[best] = true;
        out.push(best);
      }
      return out;
    }
    var assign = greedy();

    function route(svg, from, to, s) {
      var dist = reg.distances([to]), pts = [center(reg, from, s)], id = from;
      while (dist[id] > 0) {
        for (var k = 0; k < 4; k++) {
          var n = reg.step(id, ORDER[k]);
          if (n !== id && dist[n] === dist[id] - 1) { id = n; break; }
        }
        pts.push(center(reg, id, s));
      }
      svg.appendChild(svgEl("polyline", { "class": "route", points: pts.map(function (p) { return p.join(","); }).join(" ") }));
    }

    function draw() {
      var s = Math.min(36, cellSize(stage, reg)), svg = drawRegion(stage, reg, s);
      assign.forEach(function (j, i) { route(svg, reg.robots[i], reg.shelters[j], s); });
      reg.shelters.forEach(function (id, j) {
        var p = center(reg, id, s);
        svgText(svg, p[0], p[1] + 4, letters[j], "shelter-label");
      });
      reg.robots.forEach(function (id, i) {
        var p = center(reg, id, s);
        svg.appendChild(svgEl("circle", { "class": "robot", cx: p[0], cy: p[1], r: s * 0.34 }));
        svgText(svg, p[0], p[1] + 4, i + 1, "robot-label");
      });
      wrap.innerHTML = "";
      wrap.appendChild(svg);

      var html = '<table class="codes assign"><thead><tr><th>' + T.thRobot + "</th>";
      reg.shelters.forEach(function (_, j) { html += '<th style="text-align:right">' + letters[j] + "</th>"; });
      html += "</tr></thead><tbody>";
      for (var i = 0; i < R; i++) {
        html += "<tr><td>" + (i + 1) + "</td>";
        for (var j = 0; j < reg.shelters.length; j++) {
          html += '<td class="n pick' + (assign[i] === j ? " chosen" : "") + '" data-i="' + i + '" data-j="' + j + '">' + res.cost[i][j] + "</td>";
        }
        html += "</tr>";
      }
      tableWrap.innerHTML = html + "</tbody></table>";
      tableWrap.querySelectorAll("td.pick").forEach(function (td) {
        td.addEventListener("click", function () {
          var i = +td.dataset.i, j = +td.dataset.j, other = assign.indexOf(j);
          if (other >= 0) assign[other] = assign[i];
          assign[i] = j;
          draw();
        });
      });
      var terms = assign.map(function (j, i) { return res.cost[i][j]; });
      var total = terms.reduce(function (a, b) { return a + b; }, 0);
      info.innerHTML = fmt(T.assignTotal, { terms: terms.join(" + "), t: total }) +
        (total === res.total ? T.assignIsBest : fmt(T.assignNotBest, { b: res.total }));
    }
    draw();
    window.addEventListener("resize", draw);
  }

  /* --- L'espace des états de deux robots ---------------------------------- */

  function initStates() {
    var fig = document.getElementById("fig-states");
    if (!fig) return;
    var stage = $(".stage", fig);
    // Les deux premiers compartiments de la première région de l'exemple.
    var reg = new Region(REGIONS[0].rows.map(function (row) { return row.slice(0, 13); }));
    var rem = remainingMaps(reg);
    // Les cases de chaque compartiment, rangées par distance à l'abri : l'état final est en haut à gauche.
    var tiles = reg.robots.map(function (rb, i) {
      var reach = reg.distances([rb]), list = [];
      for (var id = 0; id < reach.length; id++) if (reach[id] >= 0) list.push(id);
      return list.sort(function (a, b) { return rem[i][a] - rem[i][b] || a - b; });
    });
    var index = tiles.map(function (list) { var m = {}; list.forEach(function (id, k) { m[id] = k; }); return m; });
    var n1 = tiles[0].length, n2 = tiles[1].length;

    var algo = "astar", g, parent, status, queue, head, heap, counter, popped, last, goal, shown;
    var algoRow = block(stage, "div", "controls");
    algoRow.style.marginTop = "0";
    var algoBtns = [
      makeButton(algoRow, T.algoBfs, function () { algo = "bfs"; reset(); draw(); }),
      makeButton(algoRow, T.algoAstar, function () { algo = "astar"; reset(); draw(); }),
    ];
    var layout = block(stage, "div", "states-layout");
    var tableWrap = block(layout, "div", "states-table"), mapWrap = block(layout, "div", "states-map");
    var controls = block(stage, "div", "controls");
    makeButton(controls, T.one, function () { pop(); draw(); }, true);
    makeButton(controls, T.ten, function () { for (var k = 0; k < 10; k++) pop(); draw(); });
    makeButton(controls, T.toGoal, function () { while (goal < 0 && pop()) { /* */ } draw(); });
    makeButton(controls, T.reset, function () { reset(); draw(); });
    var info = block(stage, "p", "ice-status"), shownInfo = block(stage, "p", "ice-status");
    stage.insertAdjacentHTML("beforeend", legend(["st-unseen", "st-open", "st-done", "st-last", "st-path"], T.legendStates));

    function key(a, b) { return a * n2 + b; }
    function estimate(k) {
      return Math.max(rem[0][tiles[0][Math.floor(k / n2)]], rem[1][tiles[1][k % n2]]);
    }
    function reset() {
      g = new Int32Array(n1 * n2).fill(-1);
      parent = new Int32Array(n1 * n2).fill(-1);
      status = new Uint8Array(n1 * n2);      // 0 : jamais vu, 1 : dans la file, 2 : retiré
      var s0 = key(index[0][reg.robots[0]], index[1][reg.robots[1]]);
      g[s0] = 0; status[s0] = 1;
      queue = [s0]; head = 0;
      heap = new Heap(); counter = 0;
      heap.push([estimate(s0), 0, counter++, s0]);
      popped = 0; last = -1; goal = -1; shown = s0;
    }
    // Retire un état de la file (BFS) ou du tas (A*) et ajoute ses successeurs.
    function pop() {
      if (goal >= 0) return false;
      var k;
      if (algo === "bfs") {
        if (head >= queue.length) return false;
        k = queue[head++];
      } else {
        do {
          if (!heap.size()) return false;
          var item = heap.pop(); k = item[3];
        } while (status[k] === 2 || item[1] > g[k]);
      }
      status[k] = 2; popped++; last = shown = k;
      if (estimate(k) === 0) { goal = k; return false; }
      var a = tiles[0][Math.floor(k / n2)], b = tiles[1][k % n2];
      for (var m = 0; m < 4; m++) {
        var nk = key(index[0][reg.step(a, ORDER[m])], index[1][reg.step(b, ORDER[m])]);
        if (g[nk] < 0 || g[k] + 1 < g[nk]) {
          g[nk] = g[k] + 1; parent[nk] = k * 4 + m;
          if (status[nk] !== 2) status[nk] = 1;
          if (algo === "bfs") queue.push(nk);
          else heap.push([g[nk] + estimate(nk), g[nk], counter++, nk]);
        }
      }
      return true;
    }
    function pathSet() {
      var set = {}, seq = [];
      if (goal < 0) return { set: set, seq: "" };
      for (var k = goal; k >= 0; k = parent[k] >= 0 ? Math.floor(parent[k] / 4) : -1) {
        set[k] = true;
        if (parent[k] >= 0) seq.push(ORDER[parent[k] % 4]);
      }
      return { set: set, seq: seq.reverse().join("") };
    }

    function draw() {
      algoBtns[0].classList.toggle("primary", algo === "bfs");
      algoBtns[1].classList.toggle("primary", algo === "astar");
      // Largeur utile : celle de la figure, moins ses marges intérieures et la marge des numéros.
      var avail = Math.min(tableWrap.parentNode.clientWidth || 600, 640);
      var cs = Math.max(9, Math.min(18, Math.floor((avail - 30) / n2)));
      var off = 24, W = off + n2 * cs + 2, H = off + n1 * cs + 2;
      var svg = svgEl("svg", { "class": "states", width: W, height: H, viewBox: "0 0 " + W + " " + H });
      var path = pathSet();
      for (var i = 0; i < n1; i++) {
        if (cs >= 12) svgText(svg, off - 4, off + (i + 0.5) * cs + 3, rem[0][tiles[0][i]], "axis-num end");
        for (var j = 0; j < n2; j++) {
          var k = key(i, j), cls = "st";
          if (path.set[k]) cls += " path";
          else if (k === last) cls += " last";
          else if (status[k] === 2) cls += " done";
          else if (status[k] === 1) cls += " open";
          var r = svgEl("rect", { "class": cls, x: off + j * cs, y: off + i * cs, width: cs - 1, height: cs - 1, "data-k": k });
          svg.appendChild(r);
        }
      }
      if (cs >= 12) for (var j2 = 0; j2 < n2; j2++) svgText(svg, off + (j2 + 0.5) * cs, off - 6, rem[1][tiles[1][j2]], "axis-num");
      svg.addEventListener("mousemove", function (e) {
        var k = e.target.getAttribute && e.target.getAttribute("data-k");
        if (k !== null && +k !== shown) { shown = +k; drawMap(); }
      });
      svg.addEventListener("click", function (e) {
        var k = e.target.getAttribute && e.target.getAttribute("data-k");
        if (k !== null) { shown = +k; drawMap(); }
      });
      tableWrap.innerHTML = '<div class="axis-title">' + T.axisCol + "</div>";
      tableWrap.appendChild(svg);
      tableWrap.insertAdjacentHTML("beforeend", '<div class="axis-title">' + T.axisRow + "</div>");
      var met = 0;
      for (var q = 0; q < g.length; q++) if (g[q] >= 0) met++;
      info.innerHTML = fmt(T.statesInfo, { p: popped, m: met, total: n1 * n2 }) +
        (goal >= 0 ? fmt(T.statesFound, { g: g[goal], seq: path.seq }) : "");
      drawMap();
    }
    // La carte de droite montre les deux robots dans l'état survolé ou le dernier retiré.
    function drawMap() {
      var s = Math.max(10, Math.min(20, Math.floor(((stage.clientWidth || 600) - 20) / reg.W))), svg = drawRegion(stage, reg, s);
      var a = tiles[0][Math.floor(shown / n2)], b = tiles[1][shown % n2];
      [a, b].forEach(function (id, i) {
        var p = center(reg, id, s);
        svg.appendChild(svgEl("circle", { "class": "robot" + (rem[i][id] === 0 ? " home" : ""), cx: p[0], cy: p[1], r: s * 0.32 }));
      });
      mapWrap.innerHTML = "";
      mapWrap.appendChild(svg);
      shownInfo.innerHTML = fmt(T.statesShown, {
        a: rem[0][a], b: rem[1][b], g: g[shown] >= 0 ? fmt(T.statesG, { g: g[shown] }) : "",
      });
    }
    reset();
    draw();
    window.addEventListener("resize", draw);
  }

  /* --- Nombre d'états : parcours en largeur contre A* --------------------- */

  // Mesures faites avec solution.py sur l'entrée utilisée pour écrire la page ;
  // `null` : parcours arrêté après 5 000 000 états sans avoir abouti.
  var COST = [
    { r: 4, n: 31, bfs: 485985, astar: 6722 },
    { r: 12, n: 17, bfs: null, astar: 121351 },
    { r: 5, n: 31, bfs: null, astar: 47805 },
    { r: 3, n: 127, bfs: 909091, astar: 39998 },
    { r: 2, n: 1151, bfs: 961256, astar: 139863 },
  ];

  function initCost() {
    var fig = document.getElementById("fig-cost");
    if (!fig) return;
    var stage = $(".stage", fig);
    var W = 640, label = 150, right = 70, bar = 12, gap = 30, top = 10;
    var H = top + COST.length * (2 * bar + gap) + 30;
    var lo = 3, hi = 7;                         // de 10^3 à 10^7
    function x(v) { return label + (Math.log10(v) - lo) / (hi - lo) * (W - label - right); }
    var svg = svgEl("svg", { "class": "cost", viewBox: "0 0 " + W + " " + H, width: "100%" });
    for (var p = lo; p <= hi; p++) {
      var xx = x(Math.pow(10, p));
      svg.appendChild(svgEl("line", { "class": "grid", x1: xx, x2: xx, y1: top - 4, y2: H - 24 }));
      var t = svgText(svg, xx, H - 10, "", "tick");
      t.innerHTML = "10<tspan dy='-5' font-size='8'>" + p + "</tspan>";
    }
    COST.forEach(function (c, i) {
      var y = top + i * (2 * bar + gap);
      svgText(svg, label - 8, y + bar + 4, fmt(T.costRegion, { r: c.r, n: nf.format(c.n) }), "row-label");
      var b = c.bfs || 5000000;
      svg.appendChild(svgEl("rect", { "class": "bar bfs" + (c.bfs ? "" : " stopped"), x: label, y: y, width: x(b) - label, height: bar }));
      svgText(svg, x(b) + 4, y + bar - 2, c.bfs ? nf.format(c.bfs) : "> " + nf.format(5000000), "value");
      svg.appendChild(svgEl("rect", { "class": "bar astar", x: label, y: y + bar + 2, width: x(c.astar) - label, height: bar }));
      svgText(svg, x(c.astar) + 4, y + 2 * bar, nf.format(c.astar), "value");
    });
    stage.appendChild(svg);
    stage.insertAdjacentHTML("beforeend", '<p class="muted" style="font-size:.8rem;text-align:center;margin:.2rem 0 .4rem">' + T.costAxis + "</p>");
    stage.insertAdjacentHTML("beforeend", legend(["cost-bfs", "cost-astar"], T.legendCost));
  }

  /* --- Essayer avec ses données ------------------------------------------ */

  function initTry() {
    var fig = document.getElementById("fig-try");
    if (!fig) return;
    var stage = $(".stage", fig);
    stage.innerHTML =
      '<textarea spellcheck="false" aria-label="input"></textarea>' +
      '<div class="controls"><button type="button" class="btn primary">' + T.compute + "</button>" +
      '<button type="button" class="btn">' + T.useExample + "</button></div>" +
      '<div class="out" style="margin-top:1rem"></div>';
    var area = $("textarea", stage), out = $(".out", stage), btns = stage.querySelectorAll("button");
    area.value = EXAMPLE;
    btns[0].addEventListener("click", run);
    btns[1].addEventListener("click", function () { area.value = EXAMPLE; run(); });

    function cell(v) { return typeof v === "number" ? nf.format(v) : v; }

    function run() {
      var blocks = parse(area.value);
      if (!blocks.length) { out.innerHTML = '<p class="muted">' + T.errEmpty + "</p>"; return; }
      for (var b = 0; b < blocks.length; b++) {
        var bad = blocks[b].join("").match(/[^#.@S]/);
        if (bad) { out.innerHTML = '<p class="muted">' + fmt(T.errChars, { c: bad[0], n: b + 1 }) + "</p>"; return; }
      }
      var rows = [], p1 = 1, p2 = 1, ok1 = true, ok2 = true, seqs = [];
      blocks.forEach(function (lines, i) {
        var reg = new Region(lines), a = "", bTot = "", states = "";
        try { a = fewestMoves(reg).total; p1 *= a; }
        catch (e) { if (!e.known) throw e; a = fmt(T.err, { m: e.message }); ok1 = false; }
        try {
          var res = broadcastMoves(reg);
          bTot = res.total; states = res.states; p2 *= bTot; seqs.push([i + 1, res.seq.join("")]);
        } catch (e) { if (!e.known) throw e; bTot = fmt(T.err, { m: e.message }); ok2 = false; }
        rows.push("<tr><td>" + (i + 1) + '</td><td class="n">' + reg.robots.length + '</td><td class="n">' + cell(a) +
          '</td><td class="n">' + cell(bTot) + '</td><td class="n">' + cell(states) + "</td></tr>");
      });
      rows.push("<tr><td colspan=\"2\"><b>" + T.product + '</b></td><td class="n"><b>' + (ok1 ? nf.format(p1) : "—") +
        '</b></td><td class="n"><b>' + (ok2 ? nf.format(p2) : "—") + "</b></td><td></td></tr>");
      out.innerHTML = '<div style="overflow-x:auto"><table class="codes"><thead><tr><th>' + T.thRegion + '</th><th style="text-align:right">' +
        T.thRobots + '</th><th style="text-align:right">' + T.thP1 + '</th><th style="text-align:right">' + T.thP2 +
        '</th><th style="text-align:right">' + T.thStates + "</th></tr></thead><tbody>" + rows.join("") + "</tbody></table></div>" +
        seqs.map(function (s) {
          return '<p class="ice-status">' + fmt(T.seqTitle, { n: s[0] }) + '</p><p class="ice-seq">' + (s[1] || T.empty) + "</p>";
        }).join("");
    }
    run();
  }

  initPaths();
  initBfs();
  initAssign();
  initBroadcast("fig-broadcast", REGIONS);
  initStates();
  initCost();
  initBroadcast("fig-impossible", [new Region(["#####", "#S@##", "#####", "#@S##", "#####"])]);
  initTry();
})();
