/*
 * Jour 12 — figures interactives.
 *   fig-rooms  : les quatre salles de l'exemple, en mode récursif (gabarit) et ordinaire (plan).
 *   fig-unfold : déplier l'atelier, niveau par niveau (noms de salles puis murs et sols).
 *   fig-bfs    : parcours en largeur sur la carte dépliée, depuis toute la colonne de gauche.
 *   fig-doors  : distances entre les portes d'une salle, et son tableau 4 × 4.
 *   fig-gadget : la carte réduite aux portes, parcourue avec l'algorithme de Dijkstra.
 *   fig-dead   : les ouvertures d'un bloc ; seules celles du milieu mènent ailleurs.
 *   fig-levels : le tableau d'un bloc, niveau après niveau.
 *   fig-zoom   : le chemin le plus court de l'exemple, bloc dans bloc, jusqu'aux cases.
 *   fig-try    : le calcul complet sur les données du lecteur (entiers exacts, BigInt).
 */
(function () {
  "use strict";

  var lang = document.documentElement.lang === "en" ? "en" : "fr";
  var nf = new Intl.NumberFormat(lang === "fr" ? "fr-FR" : "en-US");

  var T = {
    fr: {
      doors: ["haut", "droite", "bas", "gauche"],
      doorsShort: ["H", "D", "B", "G"],
      room: "Salle",
      template: "Mode récursif : gabarit de noms",
      plan: "Mode ordinaire : plan",
      links: "Portes reliées à l'intérieur de la salle : ",
      noLinks: "aucune ; chaque porte ne donne que sur un cul-de-sac.",
      link: "{a} ↔ {b} ({d} pas)",
      uStages: ["Gabarit de T (aucune expansion)", "… en mode ordinaire", "Après une expansion", "… en mode ordinaire"],
      uInfoNames: "Carte de <b>{n} × {n}</b> noms de salles. Chaque nom désigne une salle à placer.",
      uInfoCells: "Carte de <b>{n} × {n}</b> cases : chaque nom a été remplacé par le plan de {m} × {m} cases de sa salle.",
      uHoverName: "Ligne {r}, colonne {c} : salle « {x} ».",
      uHoverCell: "Case ({r}, {c}) : {k}, dans une salle « {x} », elle-même posée par le gabarit de la salle « {y} ».",
      uHoverCell0: "Case ({r}, {c}) : {k}, dans une salle « {x} ».",
      wall: "mur", floor: "sol",
      uHint: "Survoler la carte pour lire une case.",
      bMap: "Carte :", bMap0: "aucune expansion (25 × 25)", bMap1: "une expansion (125 × 125)",
      play: "▶ Lancer", pause: "❚❚ Pause", step: "Pas suivant", end: "Jusqu'au bout", reset: "Recommencer",
      bInfo: "Distance <b>{d}</b> : {c} case(s) atteintes à cette distance, {t} en tout.",
      bStart: "Distance 0 : les {c} ouvertures de la colonne de gauche sont les points de départ.",
      bDone: " La colonne de droite est atteinte : il faut <b>{d}</b> pas. Le chemin en or en est un.",
      legendBfs: ["case atteinte", "front de la distance courante", "chemin le plus court", "mur"],
      dDoor: "Partir de la porte :",
      dInfo: "Depuis la porte {a}, le parcours en largeur atteint {k} case(s) de sol. Portes atteintes : {list}.",
      dNone: "aucune autre",
      dTable: "Tableau des distances entre portes (ligne : départ, colonne : arrivée ; — : pas de chemin)",
      legendDoors: ["porte de départ", "autre porte atteinte", "porte hors d'atteinte"],
      gStep: "Extraire le nœud suivant", gEnd: "Jusqu'à la sortie", gReset: "Recommencer",
      gStart: "Les cinq portes gauches de la première colonne de salles sont à la distance 0 ; toutes les autres à l'infini.",
      gInfo: "Nœud extrait : porte {d} de la salle ({r}, {c}), à la distance <b>{v}</b>. {k} nœud(s) définitifs.",
      gDone: " C'est une porte droite de la dernière colonne : le chemin le plus court fait <b>{v}</b> pas, comme sur la carte complète.",
      legendGadget: ["nœud définitif", "nœud en attente (distance provisoire)", "chemin le plus court", "liaison interne (pas)"],
      deadType: "Bloc :", deadLevel: "Niveau :",
      deadLevels: ["1 (25 × 25 cases)", "2 (125 × 125 cases)"],
      deadInfo: "<b>{o}</b> ouvertures dans les murs extérieurs ; <b>{l}</b> mènent à une autre ouverture, toutes au milieu d'un mur. Les {d} autres sont des culs-de-sac.",
      deadHover: "Ouverture ({r}, {c}) : {k}",
      deadLive: "elle rejoint {m} autre(s) ouverture(s) du bloc.",
      deadDeadEnd: "cul-de-sac, elle ne mène à aucune autre ouverture.",
      deadHint: "Survoler une ouverture pour voir la partie du bloc qu'elle dessert.",
      legendDead: ["ouverture du milieu, reliée", "ouverture reliée", "ouverture en cul-de-sac", "partie desservie"],
      lType: "Type :", lLevel: "Niveau",
      lSide: "côté : {s} cases",
      lTitle: "Tableau du bloc « {x} » au niveau {k}",
      lRows: ["Niveau", "Côté (cases)", "T : gauche → droite", "Rapport au niveau précédent"],
      zLevel: "niveau {k}",
      zInfo: "Bloc « {x} », niveau {k}, de la porte {a} à la porte {b} : <b>{d}</b> pas, soit {s} traversée(s) de sous-blocs et {c} pas d'un sous-bloc au suivant.",
      zInfo0: "Salle « {x} » en mode ordinaire, de la porte {a} à la porte {b} : <b>{d}</b> pas, case par case.",
      zHover: "Sous-bloc « {x} » ({r}, {c}) : de la porte {a} à la porte {b}, {d} pas.",
      zHint: "Cliquer sur un sous-bloc traversé par le chemin pour y entrer.",
      zUp: "Remonter",
      legendZoom: ["chemin dans le bloc", "sous-bloc traversé", "porte d'entrée", "porte de sortie"],
      tRoot: "Salle de départ", tExp: "Expansions", compute: "Calculer", useExample: "Remettre l'exemple",
      tResult: "Plus court chemin de la colonne de gauche à la colonne de droite : <b>{d}</b> pas.",
      tNoPath: "Aucun chemin ne relie la colonne de gauche à la colonne de droite.",
      tStats: "{r} types de salles de {n} × {n} cases ; carte finale de {s} cases de côté.",
      tLevels: "Distance gauche → droite du bloc « {x} », niveau par niveau",
      errNoRoom: "Aucune salle reconnue (lignes « Room \"X\": » attendues).",
      errShape: "La salle « {x} » n'a pas la forme attendue : deux grilles carrées de même taille.",
      errDoors: "La salle « {x} » doit avoir une ouverture au milieu de chaque mur, et aucune autre.",
      errName: "Le gabarit de « {x} » utilise la salle « {y} », qui n'est pas décrite.",
      errRoot: "La salle « {x} » n'est pas décrite.",
      errExp: "Le nombre d'expansions doit être un entier entre 0 et 30.",
      errDead: "Au niveau {k}, une ouverture du bloc « {x} » qui n'est pas au milieu d'un mur rejoint une autre ouverture : la méthode ne s'applique pas.",
      level: "niveau",
      unsafe: "",
    },
    en: {
      doors: ["top", "right", "bottom", "left"],
      doorsShort: ["T", "R", "B", "L"],
      room: "Room",
      template: "Recursive mode: template of names",
      plan: "Mundane mode: plan",
      links: "Doorways connected inside the room: ",
      noLinks: "none; each doorway only opens onto a dead end.",
      link: "{a} ↔ {b} ({d} steps)",
      uStages: ["Template of T (no expansion)", "… in mundane mode", "After one expansion", "… in mundane mode"],
      uInfoNames: "A map of <b>{n} × {n}</b> room names. Each name stands for a room to deploy.",
      uInfoCells: "A map of <b>{n} × {n}</b> cells: each name has been replaced by the {m} × {m} plan of its room.",
      uHoverName: "Row {r}, column {c}: room “{x}”.",
      uHoverCell: "Cell ({r}, {c}): {k}, in a room “{x}”, itself placed by the template of room “{y}”.",
      uHoverCell0: "Cell ({r}, {c}): {k}, in a room “{x}”.",
      wall: "wall", floor: "floor",
      uHint: "Hover over the map to read a cell.",
      bMap: "Map:", bMap0: "no expansion (25 × 25)", bMap1: "one expansion (125 × 125)",
      play: "▶ Play", pause: "❚❚ Pause", step: "Next step", end: "To the end", reset: "Start again",
      bInfo: "Distance <b>{d}</b>: {c} cell(s) reached at this distance, {t} in all.",
      bStart: "Distance 0: the {c} openings of the leftmost column are the starting points.",
      bDone: " The rightmost column is reached: it takes <b>{d}</b> steps. The golden path is one such path.",
      legendBfs: ["cell reached", "frontier at the current distance", "shortest path", "wall"],
      dDoor: "Start from the doorway:",
      dInfo: "From the {a} doorway, the breadth-first search reaches {k} floor cell(s). Doorways reached: {list}.",
      dNone: "no other",
      dTable: "Table of distances between doorways (row: from, column: to; —: no path)",
      legendDoors: ["starting doorway", "other doorway reached", "doorway out of reach"],
      gStep: "Take the next node", gEnd: "To the exit", gReset: "Start again",
      gStart: "The five left doorways of the first column of rooms are at distance 0; every other node is at infinity.",
      gInfo: "Node taken: {d} doorway of room ({r}, {c}), at distance <b>{v}</b>. {k} node(s) settled.",
      gDone: " It is a right doorway of the last column: the shortest path takes <b>{v}</b> steps, as on the full map.",
      legendGadget: ["settled node", "waiting node (tentative distance)", "shortest path", "inner link (steps)"],
      deadType: "Block:", deadLevel: "Level:",
      deadLevels: ["1 (25 × 25 cells)", "2 (125 × 125 cells)"],
      deadInfo: "<b>{o}</b> openings in the outer walls; <b>{l}</b> lead to another opening, all of them in the middle of a wall. The other {d} are dead ends.",
      deadHover: "Opening ({r}, {c}): {k}",
      deadLive: "it joins {m} other opening(s) of the block.",
      deadDeadEnd: "dead end, it leads to no other opening.",
      deadHint: "Hover over an opening to see the part of the block it serves.",
      legendDead: ["middle opening, connected", "connected opening", "dead-end opening", "part served"],
      lType: "Type:", lLevel: "Level",
      lSide: "side: {s} cells",
      lTitle: "Table of block “{x}” at level {k}",
      lRows: ["Level", "Side (cells)", "T: left → right", "Ratio to previous level"],
      zLevel: "level {k}",
      zInfo: "Block “{x}”, level {k}, from the {a} doorway to the {b} doorway: <b>{d}</b> steps, that is {s} crossing(s) of sub-blocks and {c} step(s) from one sub-block to the next.",
      zInfo0: "Room “{x}” in mundane mode, from the {a} doorway to the {b} doorway: <b>{d}</b> steps, cell by cell.",
      zHover: "Sub-block “{x}” ({r}, {c}): from the {a} doorway to the {b} doorway, {d} steps.",
      zHint: "Click on a sub-block that the path goes through to enter it.",
      zUp: "Go up",
      legendZoom: ["path in the block", "sub-block crossed", "entry doorway", "exit doorway"],
      tRoot: "Starting room", tExp: "Expansions", compute: "Compute", useExample: "Restore the example",
      tResult: "Shortest path from the leftmost column to the rightmost column: <b>{d}</b> steps.",
      tNoPath: "No path joins the leftmost column to the rightmost column.",
      tStats: "{r} room types of {n} × {n} cells; final map {s} cells wide.",
      tLevels: "Left → right distance of block “{x}”, level by level",
      errNoRoom: "No room found (lines “Room \"X\":” expected).",
      errShape: "Room “{x}” does not have the expected shape: two square grids of the same size.",
      errDoors: "Room “{x}” must have one opening in the middle of each wall, and no other.",
      errName: "The template of “{x}” uses room “{y}”, which is not described.",
      errRoot: "Room “{x}” is not described.",
      errExp: "The number of expansions must be an integer between 0 and 30.",
      errDead: "At level {k}, an opening of block “{x}” that is not in the middle of a wall joins another opening: the method does not apply.",
      level: "level",
      unsafe: "",
    },
  }[lang];

  function fmt(s, v) { return s.replace(/\{(\w+)\}/g, function (_, k) { return v[k]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function n(v) { return nf.format(v); }
  function known(msg) { var e = new Error(msg); e.known = true; return e; }

  var EXAMPLE = [
    'Room "T":', "", "92tt9", "2929t", "TTt2T", "ttt29", "99t9t", "",
    "##.##", "##..#", "..#..", "#...#", "##.##", "", "",
    'Room "t":', "", "t9tt9", "9t2tt", "t9t9t", "tt22t", "9tt29", "",
    "##.##", "##..#", "..#..", "#..##", "##.##", "", "",
    'Room "9":', "", "92229", "ttt9t", "t2ttt", "t9t29", "9tt9t", "",
    "##.##", "###.#", "..#..", "#.###", "##.##", "", "",
    'Room "2":', "", "92299", "222t2", "222t2", "9t222", "29229", "",
    "##.##", "#..##", "..#..", "##..#", "##.##",
  ].join("\n");
  var ROOT = "T", EXPANSIONS = 8;
  var TOP = 0, RIGHT = 1, BOTTOM = 2, LEFT = 3;
  var STEPS = [[-1, 0], [0, 1], [1, 0], [0, -1]];

  /* --- Même logique que solution.py -------------------------------------- */

  function parse(text) {
    var rooms = {}, order = [], re = /Room "(.)":/g, m, heads = [];
    text = text.replace(/\r/g, "");
    while ((m = re.exec(text))) heads.push({ name: m[1], at: m.index, body: re.lastIndex });
    if (!heads.length) throw known(T.errNoRoom);
    heads.forEach(function (h, i) {
      var body = text.slice(h.body, i + 1 < heads.length ? heads[i + 1].at : text.length);
      var lines = body.split("\n").map(function (l) { return l.trim(); }).filter(Boolean);
      var k = lines.length >> 1;
      var ok = k > 0 && lines.length === 2 * k && lines.every(function (l) { return l.length === k; });
      if (!ok) throw known(fmt(T.errShape, { x: esc(h.name) }));
      rooms[h.name] = { template: lines.slice(0, k), plan: lines.slice(k) };
      order.push(h.name);
    });
    order.forEach(function (x) {
      rooms[x].template.join("").split("").forEach(function (y) {
        if (!rooms[y]) throw known(fmt(T.errName, { x: esc(x), y: esc(y) }));
      });
    });
    return { rooms: rooms, order: order };
  }

  function doorCells(size) {
    var m = size >> 1;
    return [[0, m], [m, size - 1], [size - 1, m], [m, 0]];
  }

  // Parcours en largeur sur une grille de chaînes ; renvoie distances et prédécesseurs.
  function bfs(grid, sources) {
    var N = grid.length, dist = new Int32Array(N * N).fill(-1), prev = new Int32Array(N * N).fill(-1);
    var queue = new Int32Array(N * N), head = 0, tail = 0;
    sources.forEach(function (s) { var id = s[0] * N + s[1]; dist[id] = 0; queue[tail++] = id; });
    while (head < tail) {
      var id = queue[head++], r = (id / N) | 0, c = id % N;
      for (var k = 0; k < 4; k++) {
        var a = r + STEPS[k][0], b = c + STEPS[k][1];
        if (a < 0 || b < 0 || a >= N || b >= N || grid[a][b] !== ".") continue;
        var j = a * N + b;
        if (dist[j] >= 0) continue;
        dist[j] = dist[id] + 1; prev[j] = id; queue[tail++] = j;
      }
    }
    return { dist: dist, prev: prev, N: N };
  }

  function mundane(name, plan, num) {
    var size = plan.length, doors = doorCells(size), openings = 0;
    for (var r = 0; r < size; r++) for (var c = 0; c < size; c++) {
      if (plan[r][c] === "." && (r === 0 || c === 0 || r === size - 1 || c === size - 1)) openings++;
    }
    var okDoors = size % 2 === 1 && openings === 4 && doors.every(function (d) { return plan[d[0]][d[1]] === "."; });
    if (!okDoors) throw known(fmt(T.errDoors, { x: esc(name) }));
    return doors.map(function (a) {
      var res = bfs(plan, [a]);
      return doors.map(function (b) { var d = res.dist[b[0] * size + b[1]]; return d < 0 ? null : num(d); });
    });
  }

  // Graphe des portes : nœud (r * n + c) * 4 + porte.
  function gadgetGraph(template, tables, one) {
    var size = template.length, adj = [];
    for (var i = 0; i < size * size * 4; i++) adj.push([]);
    function link(a, b, w) { adj[a].push([b, w]); adj[b].push([a, w]); }
    for (var r = 0; r < size; r++) for (var c = 0; c < size; c++) {
      var t = tables[template[r][c]], base = (r * size + c) * 4;
      for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) if (t[i][j] !== null) link(base + i, base + j, t[i][j]);
      if (c + 1 < size) link(base + RIGHT, (r * size + c + 1) * 4 + LEFT, one);
      if (r + 1 < size) link(base + BOTTOM, ((r + 1) * size + c) * 4 + TOP, one);
    }
    return adj;
  }

  // Tas binaire minimal de paires [distance, nœud].
  function Heap() { this.a = []; }
  Heap.prototype.push = function (x) {
    var a = this.a, i = a.length; a.push(x);
    while (i > 0) { var p = (i - 1) >> 1; if (a[p][0] <= x[0]) break; a[i] = a[p]; i = p; }
    a[i] = x;
  };
  Heap.prototype.pop = function () {
    var a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      for (var i = 0; ;) {
        var l = 2 * i + 1, r = l + 1, m = i;
        if (l < a.length && a[l][0] < a[m][0]) m = l;
        if (r < a.length && a[r][0] < a[m][0]) m = r;
        if (m === i) break;
        var t = a[i]; a[i] = a[m]; a[m] = t; i = m;
      }
    }
    return top;
  };

  function dijkstra(adj, sources, zero) {
    var dist = new Array(adj.length).fill(null), prev = new Array(adj.length).fill(-1), heap = new Heap();
    sources.forEach(function (s) { dist[s] = zero; heap.push([zero, s]); });
    while (heap.a.length) {
      var top = heap.pop(), d = top[0], u = top[1];
      if (d > dist[u]) continue;
      adj[u].forEach(function (e) {
        var nd = d + e[1];
        if (dist[e[0]] === null || nd < dist[e[0]]) { dist[e[0]] = nd; prev[e[0]] = u; heap.push([nd, e[0]]); }
      });
    }
    return { dist: dist, prev: prev };
  }

  function middleNodes(size) {
    var m = size >> 1;
    return [(0 * size + m) * 4 + TOP, (m * size + size - 1) * 4 + RIGHT, ((size - 1) * size + m) * 4 + BOTTOM, (m * size + 0) * 4 + LEFT];
  }
  function otherNodes(size) {
    var m = size >> 1, out = [];
    for (var i = 0; i < size; i++) if (i !== m) {
      out.push((0 * size + i) * 4 + TOP, (i * size + size - 1) * 4 + RIGHT, ((size - 1) * size + i) * 4 + BOTTOM, (i * size + 0) * 4 + LEFT);
    }
    return out;
  }
  function checkDeadEnds(adj, size, name, level) {
    var outer = {};
    middleNodes(size).concat(otherNodes(size)).forEach(function (v) { outer[v] = true; });
    otherNodes(size).forEach(function (door) {
      var seen = {}, stack = [door]; seen[door] = true;
      while (stack.length) {
        adj[stack.pop()].forEach(function (e) {
          var v = e[0];
          if (seen[v]) return;
          if (outer[v]) throw known(fmt(T.errDead, { k: level, x: esc(name) }));
          seen[v] = true; stack.push(v);
        });
      }
    });
  }

  function expand(data, tables, num, level) {
    var out = {}, zero = num(0), one = num(1);
    data.order.forEach(function (x) {
      var template = data.rooms[x].template, adj = gadgetGraph(template, tables, one);
      checkDeadEnds(adj, template.length, x, level);
      var mids = middleNodes(template.length);
      out[x] = mids.map(function (a) {
        var res = dijkstra(adj, [a], zero);
        return mids.map(function (b) { return res.dist[b]; });
      });
    });
    return out;
  }

  // Tableaux de chaque niveau : niveau 0 = plans, niveau k = blocs de k gabarits emboîtés.
  function allLevels(data, levels, num) {
    var tables = {};
    data.order.forEach(function (x) { tables[x] = mundane(x, data.rooms[x].plan, num); });
    var out = [tables];
    for (var k = 1; k <= levels; k++) { tables = expand(data, tables, num, k); out.push(tables); }
    return out;
  }

  var DATA = parse(EXAMPLE);
  var LEVELS = allLevels(DATA, EXPANSIONS + 1, Number);
  var SIZE = DATA.rooms[ROOT].plan.length; // 5

  // Carte dépliée : noms après `e` expansions, puis cases si `cells`.
  function unfoldNames(data, e, root) {
    var names = data.rooms[root].template.slice(), k = names.length;
    for (var i = 0; i < e; i++) {
      var next = [];
      names.forEach(function (row) {
        for (var r = 0; r < k; r++) next.push(row.split("").map(function (ch) { return data.rooms[ch].template[r]; }).join(""));
      });
      names = next;
    }
    return names;
  }
  function deploy(data, names) {
    var k = data.rooms[names[0][0]].plan.length, out = [];
    names.forEach(function (row) {
      for (var r = 0; r < k; r++) out.push(row.split("").map(function (ch) { return data.rooms[ch].plan[r]; }).join(""));
    });
    return out;
  }

  /* --- Outils de dessin ---------------------------------------------------- */

  var TYPE_VARS = ["--accent", "--gold", "--hl", "--wp-b", "--wp-v", "--wp-o"];
  function typeVar(x) { return TYPE_VARS[DATA.order.indexOf(x) % TYPE_VARS.length]; }
  function css(v) { return getComputedStyle(document.documentElement).getPropertyValue(v).trim(); }
  var redraws = [];
  new MutationObserver(function () { redraws.forEach(function (f) { f(); }); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    if (mq.addEventListener) mq.addEventListener("change", function () { redraws.forEach(function (f) { f(); }); });
  }
  function legend(items) {
    return '<div class="legend" style="margin-top:.6rem">' + items.map(function (it) {
      return '<span><span class="sw ' + it[0] + '"></span>' + it[1] + "</span>";
    }).join("") + "</div>";
  }
  function buttons(labels, cls) {
    return labels.map(function (l, i) {
      return '<button type="button" class="btn ' + (cls || "") + '" data-i="' + i + '">' + l + "</button>";
    }).join("");
  }
  function select(btns, i) { btns.forEach(function (b, j) { b.classList.toggle("primary", i === j); }); }
  // Canevas net sur écran haute densité ; renvoie un contexte en coordonnées de cases.
  function sizeCanvas(canvas, cells, px) {
    var ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(cells * px * ratio);
    canvas.height = Math.round(cells * px * ratio);
    var ctx = canvas.getContext("2d");
    ctx.setTransform(px * ratio, 0, 0, px * ratio, 0, 0);
    return ctx;
  }
  function cellAt(canvas, ev, cells) {
    var box = canvas.getBoundingClientRect();
    var c = Math.floor((ev.clientX - box.left) / box.width * cells), r = Math.floor((ev.clientY - box.top) / box.height * cells);
    return r >= 0 && c >= 0 && r < cells && c < cells ? [r, c] : null;
  }
  function svgEl(tag, attrs) {
    var e = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  function tableHtml(t, hiRow) {
    var h = '<table class="codes ws-table"><thead><tr><th></th>' + T.doors.map(function (d) { return "<th>" + d + "</th>"; }).join("") + "</tr></thead><tbody>";
    t.forEach(function (row, i) {
      h += "<tr" + (i === hiRow ? ' class="now"' : "") + "><th>" + T.doors[i] + "</th>" +
        row.map(function (v, j) { return '<td class="n' + (i === j ? " diag" : "") + '">' + (v === null ? "—" : n(v)) + "</td>"; }).join("") + "</tr>";
    });
    return h + "</tbody></table>";
  }

  /* --- Figure 1 : les deux modes de chaque salle ------------------------- */

  (function () {
    var fig = document.getElementById("fig-rooms");
    if (!fig) return;
    var stage = $(".stage", fig);
    stage.innerHTML = '<div class="controls" style="margin-top:0">' + buttons(DATA.order.map(function (x) { return T.room + " « " + esc(x) + " »"; })) + "</div>" +
      '<div class="ws-pair"><div><p class="ws-sub">' + T.template + '</p><svg class="ws-grid" viewBox="0 0 250 250"></svg></div>' +
      '<div><p class="ws-sub">' + T.plan + '</p><svg class="ws-grid" viewBox="0 0 250 250"></svg></div></div>' +
      '<div class="step-caption"><p></p></div>';
    var btns = $$(".controls .btn", stage), svgs = $$("svg", stage), cap = $(".step-caption p", stage);
    if (lang === "en") btns.forEach(function (b, i) { b.textContent = T.room + " “" + DATA.order[i] + "”"; });

    function show(i) {
      select(btns, i);
      var x = DATA.order[i], room = DATA.rooms[x], k = room.plan.length, s = 250 / k;
      [0, 1].forEach(function (p) { svgs[p].innerHTML = ""; });
      room.template.forEach(function (row, r) {
        row.split("").forEach(function (ch, c) {
          svgs[0].appendChild(svgEl("rect", { x: c * s + 1, y: r * s + 1, width: s - 2, height: s - 2, rx: 4, class: "ws-name", style: "fill:var(" + typeVar(ch) + ")" }));
          var t = svgEl("text", { x: c * s + s / 2, y: r * s + s / 2 + 7, class: "ws-letter" }); t.textContent = ch; svgs[0].appendChild(t);
        });
      });
      var doors = doorCells(k);
      room.plan.forEach(function (row, r) {
        row.split("").forEach(function (ch, c) {
          var isDoor = doors.some(function (d) { return d[0] === r && d[1] === c; });
          svgs[1].appendChild(svgEl("rect", { x: c * s, y: r * s, width: s, height: s, class: ch === "#" ? "ws-wall" : isDoor ? "ws-door" : "ws-floor" }));
        });
      });
      var t = LEVELS[0][x], links = [];
      for (var a = 0; a < 4; a++) for (var b = a + 1; b < 4; b++) if (t[a][b] !== null) links.push(fmt(T.link, { a: T.doors[a], b: T.doors[b], d: t[a][b] }));
      cap.innerHTML = T.links + (links.length ? links.join(" ; ") + "." : T.noLinks);
    }
    btns.forEach(function (b, i) { b.addEventListener("click", function () { show(i); }); });
    show(0);
  })();

  /* --- Figure 2 : déplier l'atelier --------------------------------------- */

  (function () {
    var fig = document.getElementById("fig-unfold");
    if (!fig) return;
    var stage = $(".stage", fig);
    stage.innerHTML = '<div class="controls" style="margin-top:0">' + buttons(T.uStages) + "</div>" +
      '<div class="map-wrap"><canvas></canvas></div><div class="step-caption"><p></p><p class="muted"></p></div>';
    var btns = $$(".controls .btn", stage), canvas = $("canvas", stage), caps = $$(".step-caption p", stage);
    var names0 = unfoldNames(DATA, 0, ROOT), names1 = unfoldNames(DATA, 1, ROOT);
    var stages = [
      { names: names0 }, { names: names0, cells: deploy(DATA, names0) },
      { names: names1, parent: names0 }, { names: names1, cells: deploy(DATA, names1), parent: names0 },
    ];
    var cur = 0;

    function draw() {
      var st = stages[cur], grid = st.cells || st.names, N = grid.length, px = Math.max(4, Math.floor(500 / N));
      var ctx = sizeCanvas(canvas, N, px), bg = css("--surface"), wall = css("--ink-soft"), line = css("--line");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, N, N);
      var k = SIZE, per = st.cells ? k : 1;
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        var name = st.names[(r / per) | 0][(c / per) | 0];
        if (st.cells) {
          if (grid[r][c] === "#") { ctx.fillStyle = wall; ctx.globalAlpha = 1; }
          else { ctx.fillStyle = css(typeVar(name)); ctx.globalAlpha = 0.28; }
          ctx.fillRect(c, r, 1, 1); ctx.globalAlpha = 1;
        } else {
          ctx.fillStyle = css(typeVar(name)); ctx.globalAlpha = 0.85;
          ctx.fillRect(c + 0.06, r + 0.06, 0.88, 0.88); ctx.globalAlpha = 1;
          if (px >= 14) {
            ctx.fillStyle = css("--surface"); ctx.font = "600 0.62px " + css("--font-mono");
            ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(name, c + 0.5, r + 0.55);
          }
        }
      }
      // Limites des blocs du gabarit de départ.
      ctx.strokeStyle = line; ctx.lineWidth = 2 / px;
      var block = N / k;
      for (var i = 1; i < k; i++) {
        ctx.beginPath(); ctx.moveTo(i * block, 0); ctx.lineTo(i * block, N); ctx.moveTo(0, i * block); ctx.lineTo(N, i * block); ctx.stroke();
      }
      caps[0].innerHTML = fmt(st.cells ? T.uInfoCells : T.uInfoNames, { n: n(N), m: k });
      caps[1].textContent = T.uHint;
    }
    function show(i) { cur = i; select(btns, i); draw(); }
    canvas.addEventListener("mousemove", function (ev) {
      var st = stages[cur], grid = st.cells || st.names, N = grid.length, p = cellAt(canvas, ev, N);
      if (!p) return;
      var per = st.cells ? SIZE : 1, nr = (p[0] / per) | 0, nc = (p[1] / per) | 0, name = st.names[nr][nc];
      if (!st.cells) caps[1].innerHTML = fmt(T.uHoverName, { r: p[0], c: p[1], x: esc(name) });
      else {
        var kind = grid[p[0]][p[1]] === "#" ? T.wall : T.floor;
        caps[1].innerHTML = st.parent
          ? fmt(T.uHoverCell, { r: p[0], c: p[1], k: kind, x: esc(name), y: esc(st.parent[(nr / SIZE) | 0][(nc / SIZE) | 0]) })
          : fmt(T.uHoverCell0, { r: p[0], c: p[1], k: kind, x: esc(name) });
      }
    });
    canvas.addEventListener("mouseleave", function () { caps[1].textContent = T.uHint; });
    btns.forEach(function (b, i) { b.addEventListener("click", function () { show(i); }); });
    redraws.push(draw);
    show(1);
  })();

  /* --- Figure 3 : parcours en largeur sur la carte dépliée ---------------- */

  (function () {
    var fig = document.getElementById("fig-bfs");
    if (!fig) return;
    var stage = $(".stage", fig);
    stage.innerHTML = '<div class="controls" style="margin-top:0"><label class="acc-field">' + T.bMap +
      ' <select><option value="0">' + T.bMap0 + '</option><option value="1">' + T.bMap1 + "</option></select></label></div>" +
      '<div class="map-wrap"><canvas></canvas></div>' +
      legend([["ws-reached", T.legendBfs[0]], ["ws-front", T.legendBfs[1]], ["ws-path", T.legendBfs[2]], ["ws-wallsw", T.legendBfs[3]]]) +
      '<div class="step-caption"><p></p></div>' +
      '<div class="controls">' + buttons([T.play, T.step, T.end, T.reset]) + "</div>";
    var sel = $("select", stage), canvas = $("canvas", stage), cap = $(".step-caption p", stage), btns = $$(".controls .btn", stage);
    var grid, N, res, goal, target, counts, cum, path, d = 0, timer = null;

    function load() {
      grid = deploy(DATA, unfoldNames(DATA, +sel.value, ROOT)); N = grid.length;
      var sources = [];
      for (var r = 0; r < N; r++) if (grid[r][0] === ".") sources.push([r, 0]);
      res = bfs(grid, sources);
      goal = -1; target = Infinity;
      for (var r2 = 0; r2 < N; r2++) {
        var v = res.dist[r2 * N + N - 1];
        if (v >= 0 && v < target) { target = v; goal = r2 * N + N - 1; }
      }
      counts = new Array(target + 1).fill(0);
      for (var i = 0; i < N * N; i++) if (res.dist[i] >= 0 && res.dist[i] <= target) counts[res.dist[i]]++;
      cum = []; var t = 0; counts.forEach(function (c) { t += c; cum.push(t); });
      path = {}; for (var j = goal; j >= 0; j = res.prev[j]) path[j] = true;
      d = 0; stop(); draw();
    }
    function draw() {
      var px = Math.max(4, Math.floor(500 / N)), ctx = sizeCanvas(canvas, N, px);
      var cols = { wall: css("--ink-soft"), bg: css("--surface"), soft: css("--accent-soft"), acc: css("--accent"), hl: css("--hl"), gold: css("--gold"), line: css("--line") };
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        var id = r * N + c, v = res.dist[id];
        ctx.fillStyle = grid[r][c] === "#" ? cols.wall : v >= 0 && v < d ? cols.soft : v === d ? cols.hl : cols.bg;
        if (d >= target && path[id]) ctx.fillStyle = cols.gold;
        ctx.fillRect(c, r, 1, 1);
      }
      ctx.strokeStyle = cols.line; ctx.lineWidth = 1 / px;
      for (var i = SIZE; i < N; i += SIZE) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, N); ctx.moveTo(0, i); ctx.lineTo(N, i); ctx.stroke();
      }
      cap.innerHTML = d === 0 ? fmt(T.bStart, { c: counts[0] }) :
        fmt(T.bInfo, { d: n(d), c: n(counts[d]), t: n(cum[d]) }) + (d >= target ? fmt(T.bDone, { d: n(target) }) : "");
      btns[0].disabled = btns[1].disabled = btns[2].disabled = d >= target;
    }
    function stop() { if (timer) clearInterval(timer); timer = null; btns[0].textContent = T.play; }
    function tick() { if (d < target) { d++; draw(); } if (d >= target) stop(); }
    btns[0].addEventListener("click", function () {
      if (timer) { stop(); return; }
      btns[0].textContent = T.pause;
      timer = setInterval(tick, N > 50 ? 25 : 90);
    });
    btns[1].addEventListener("click", function () { stop(); tick(); });
    btns[2].addEventListener("click", function () { stop(); d = target; draw(); });
    btns[3].addEventListener("click", function () { stop(); d = 0; draw(); });
    sel.addEventListener("change", load);
    redraws.push(function () { draw(); });
    load();
  })();

  /* --- Figure 4 : distances entre les portes d'une salle ------------------ */

  (function () {
    var fig = document.getElementById("fig-doors");
    if (!fig) return;
    var stage = $(".stage", fig);
    stage.innerHTML = '<div class="controls" style="margin-top:0">' + buttons(DATA.order.map(function (x) { return lang === "fr" ? "« " + esc(x) + " »" : "“" + esc(x) + "”"; }), "room") + "</div>" +
      '<div class="controls"><span class="acc-field">' + T.dDoor + "</span>" + buttons(T.doors, "door") + "</div>" +
      '<div class="ws-pair"><div><svg class="ws-grid" viewBox="0 0 250 250"></svg>' +
      legend([["ws-dstart", T.legendDoors[0]], ["ws-dreach", T.legendDoors[1]], ["ws-dout", T.legendDoors[2]]]) +
      '</div><div><p class="ws-sub">' + T.dTable + '</p><div class="tbl"></div></div></div>' +
      '<div class="step-caption"><p></p></div>';
    var roomBtns = $$(".btn.room", stage), doorBtns = $$(".btn.door", stage), svg = $("svg", stage), tbl = $(".tbl", stage), cap = $(".step-caption p", stage);
    var room = 0, door = LEFT;

    function draw() {
      select(roomBtns, room); select(doorBtns, door);
      var x = DATA.order[room], plan = DATA.rooms[x].plan, k = plan.length, s = 250 / k, doors = doorCells(k);
      var res = bfs(plan, [doors[door]]), reached = 0;
      svg.innerHTML = "";
      plan.forEach(function (row, r) {
        row.split("").forEach(function (ch, c) {
          var di = -1;
          doors.forEach(function (dd, i) { if (dd[0] === r && dd[1] === c) di = i; });
          var v = res.dist[r * k + c], cls = ch === "#" ? "ws-wall" : di === door ? "ws-dstart" : di >= 0 ? (v >= 0 ? "ws-dreach" : "ws-dout") : v >= 0 ? "ws-near" : "ws-floor";
          svg.appendChild(svgEl("rect", { x: c * s, y: r * s, width: s, height: s, class: cls }));
          if (ch === "." && v >= 0) {
            reached++;
            var t = svgEl("text", { x: c * s + s / 2, y: r * s + s / 2 + 6, class: "ws-dist" }); t.textContent = v; svg.appendChild(t);
          }
        });
      });
      var t4 = LEVELS[0][x], list = [];
      for (var j = 0; j < 4; j++) if (j !== door && t4[door][j] !== null) list.push(T.doors[j] + " (" + t4[door][j] + ")");
      tbl.innerHTML = tableHtml(t4, door);
      cap.innerHTML = fmt(T.dInfo, { a: T.doors[door], k: reached, list: list.length ? list.join(", ") : T.dNone });
    }
    roomBtns.forEach(function (b, i) { b.addEventListener("click", function () { room = i; draw(); }); });
    doorBtns.forEach(function (b, i) { b.addEventListener("click", function () { door = i; draw(); }); });
    draw();
  })();

  /* --- Figure 5 : la carte réduite aux portes, et Dijkstra ---------------- */

  (function () {
    var fig = document.getElementById("fig-gadget");
    if (!fig) return;
    var stage = $(".stage", fig);
    stage.innerHTML = '<svg class="ws-gadget" viewBox="-6 -6 512 512"></svg>' +
      legend([["ws-settled", T.legendGadget[0]], ["ws-waiting", T.legendGadget[1]], ["ws-path", T.legendGadget[2]], ["ws-edge", T.legendGadget[3]]]) +
      '<div class="step-caption"><p></p></div><div class="controls">' + buttons([T.gStep, T.gEnd, T.gReset]) + "</div>";
    var svg = $("svg", stage), cap = $(".step-caption p", stage), btns = $$(".controls .btn", stage);
    var template = DATA.rooms[ROOT].template, k = template.length, S = 500 / k, tables = LEVELS[0];
    var adj = gadgetGraph(template, tables, 1);
    function pos(id) {
      var cell = (id / 4) | 0, d = id % 4, r = (cell / k) | 0, c = cell % k, cx = c * S + S / 2, cy = r * S + S / 2, o = S / 2 - 9;
      return [cx + STEPS[d][1] * o, cy + STEPS[d][0] * o];
    }
    var dist, prev, settled, heap, last, done, goal;

    // Dessin fixe : salles, liaisons internes avec leur longueur, passages d'une salle à l'autre.
    var base = "";
    for (var r = 0; r < k; r++) for (var c = 0; c < k; c++) {
      var x = template[r][c];
      base += '<rect x="' + (c * S + 3) + '" y="' + (r * S + 3) + '" width="' + (S - 6) + '" height="' + (S - 6) + '" rx="8" class="ws-gbox" style="stroke:var(' + typeVar(x) + ')"></rect>';
      base += '<text x="' + (c * S + S / 2) + '" y="' + (r * S + S / 2 + 9) + '" class="ws-gname" style="fill:var(' + typeVar(x) + ')">' + esc(x) + "</text>";
    }
    var edges = {};
    adj.forEach(function (list, u) {
      list.forEach(function (e) {
        var v = e[0]; if (v < u) return;
        var p = pos(u), q = pos(v), inner = ((u / 4) | 0) === ((v / 4) | 0);
        if (inner) {
          // Courbe passant près du centre, pour distinguer les liaisons d'une même salle.
          var cell = (u / 4) | 0, cx = (cell % k) * S + S / 2, cy = ((cell / k) | 0) * S + S / 2;
          var mx = (p[0] + q[0]) / 2 * 0.45 + cx * 0.55, my = (p[1] + q[1]) / 2 * 0.45 + cy * 0.55;
          edges[u + "-" + v] = "M" + p + " Q" + mx + "," + my + " " + q;
          base += '<path d="' + edges[u + "-" + v] + '" class="ws-gedge"></path>';
          base += '<text x="' + ((p[0] + q[0]) / 4 + mx / 2) + '" y="' + ((p[1] + q[1]) / 4 + my / 2 + 3) + '" class="ws-gw">' + e[1] + "</text>";
        } else {
          edges[u + "-" + v] = "M" + p + " L" + q;
          base += '<path d="' + edges[u + "-" + v] + '" class="ws-gedge"></path>';
        }
      });
    });

    function reset() {
      dist = new Array(adj.length).fill(null); prev = new Array(adj.length).fill(-1); settled = {}; heap = new Heap(); last = -1; done = false; goal = -1;
      for (var r = 0; r < k; r++) { var id = (r * k) * 4 + LEFT; dist[id] = 0; heap.push([0, id]); }
      draw();
    }
    function step() {
      while (heap.a.length) {
        var top = heap.pop(), u = top[1];
        if (settled[u] || top[0] > dist[u]) continue;
        settled[u] = true; last = u;
        adj[u].forEach(function (e) {
          var nd = dist[u] + e[1];
          if (!settled[e[0]] && (dist[e[0]] === null || nd < dist[e[0]])) { dist[e[0]] = nd; prev[e[0]] = u; heap.push([nd, e[0]]); }
        });
        var cell = (u / 4) | 0;
        if (u % 4 === RIGHT && cell % k === k - 1) { done = true; goal = u; }
        return;
      }
      done = true;
    }
    function draw() {
      var h = base, onPath = {};
      if (goal >= 0) for (var v = goal; prev[v] >= 0; v = prev[v]) onPath[Math.min(v, prev[v]) + "-" + Math.max(v, prev[v])] = true;
      h += Object.keys(onPath).map(function (key) {
        return '<path d="' + edges[key] + '" class="ws-gpath"></path>';
      }).join("");
      for (var u = 0; u < adj.length; u++) {
        var p = pos(u), cls = settled[u] ? "ws-gnode settled" : dist[u] !== null ? "ws-gnode waiting" : "ws-gnode";
        if (u === last) cls += " last";
        h += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5" class="' + cls + '"></circle>';
        if (dist[u] !== null) {
          var d = u % 4, dx = d === LEFT ? 9 : d === RIGHT ? -9 : 9, dy = d === TOP ? 13 : d === BOTTOM ? -7 : -7;
          h += '<text x="' + (p[0] + dx) + '" y="' + (p[1] + dy) + '" class="ws-gd' + (settled[u] ? " settled" : "") + '" text-anchor="' + (d === RIGHT ? "end" : "start") + '">' + dist[u] + "</text>";
        }
      }
      svg.innerHTML = h;
      var count = Object.keys(settled).length;
      if (last < 0) cap.innerHTML = T.gStart;
      else {
        var cell = (last / 4) | 0;
        cap.innerHTML = fmt(T.gInfo, { d: T.doors[last % 4], r: (cell / k) | 0, c: cell % k, v: dist[last], k: count }) + (goal >= 0 ? fmt(T.gDone, { v: dist[goal] }) : "");
      }
      btns[0].disabled = btns[1].disabled = done;
    }
    btns[0].addEventListener("click", function () { step(); draw(); });
    btns[1].addEventListener("click", function () { while (!done) step(); draw(); });
    btns[2].addEventListener("click", reset);
    reset();
  })();

  /* --- Figure 6 : les ouvertures d'un bloc -------------------------------- */

  (function () {
    var fig = document.getElementById("fig-dead");
    if (!fig) return;
    var stage = $(".stage", fig);
    stage.innerHTML = '<div class="controls" style="margin-top:0"><span class="acc-field">' + T.deadType + "</span>" +
      buttons(DATA.order.map(function (x) { return esc(x); }), "type") + '<label class="acc-field" style="margin-left:.6rem">' + T.deadLevel +
      ' <select><option value="1">' + T.deadLevels[0] + '</option><option value="2">' + T.deadLevels[1] + "</option></select></label></div>" +
      '<div class="map-wrap"><canvas></canvas></div>' +
      legend([["ws-omid", T.legendDead[0]], ["ws-olive", T.legendDead[1]], ["ws-odead", T.legendDead[2]], ["ws-ocomp", T.legendDead[3]]]) +
      '<div class="step-caption"><p></p><p class="muted"></p></div>';
    var typeBtns = $$(".btn.type", stage), sel = $("select", stage), canvas = $("canvas", stage), caps = $$(".step-caption p", stage);
    var type = 0, grid, N, comp, openings, liveCount, hover = -1;

    function load() {
      select(typeBtns, type);
      var x = DATA.order[type], level = +sel.value;
      var names = unfoldNames(DATA, level - 1, x);
      grid = deploy(DATA, names); N = grid.length;
      // Composantes connexes du sol.
      comp = new Int32Array(N * N).fill(-1);
      var label = 0;
      for (var i = 0; i < N * N; i++) {
        if (comp[i] >= 0 || grid[(i / N) | 0][i % N] !== ".") continue;
        var stack = [i]; comp[i] = label;
        while (stack.length) {
          var id = stack.pop(), r = (id / N) | 0, c = id % N;
          for (var s = 0; s < 4; s++) {
            var a = r + STEPS[s][0], b = c + STEPS[s][1], j = a * N + b;
            if (a < 0 || b < 0 || a >= N || b >= N || grid[a][b] !== "." || comp[j] >= 0) continue;
            comp[j] = label; stack.push(j);
          }
        }
        label++;
      }
      openings = [];
      var byComp = {};
      for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
        if (grid[r2][c2] !== "." || !(r2 === 0 || c2 === 0 || r2 === N - 1 || c2 === N - 1)) continue;
        var o = { r: r2, c: c2, id: r2 * N + c2, mid: (r2 === (N >> 1) || c2 === (N >> 1)) };
        openings.push(o); (byComp[comp[o.id]] = byComp[comp[o.id]] || []).push(o);
      }
      liveCount = 0;
      openings.forEach(function (o) { o.others = byComp[comp[o.id]].length - 1; if (o.others > 0) liveCount++; });
      hover = -1;
      caps[0].innerHTML = fmt(T.deadInfo, { o: openings.length, l: liveCount, d: openings.length - liveCount });
      caps[1].textContent = T.deadHint;
      draw();
    }
    function draw() {
      var px = Math.max(4, Math.floor(500 / N)), ctx = sizeCanvas(canvas, N, px);
      var wall = css("--ink-soft"), bg = css("--surface"), soft = css("--accent-soft"), gold = css("--gold"), acc = css("--accent"), hl = css("--hl"), line = css("--line");
      var hc = hover >= 0 ? comp[openings[hover].id] : -2;
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        ctx.fillStyle = grid[r][c] === "#" ? wall : comp[r * N + c] === hc ? soft : bg;
        ctx.fillRect(c, r, 1, 1);
      }
      ctx.strokeStyle = line; ctx.lineWidth = 1 / px;
      for (var i = SIZE; i < N; i += SIZE) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, N); ctx.moveTo(0, i); ctx.lineTo(N, i); ctx.stroke(); }
      openings.forEach(function (o, idx) {
        ctx.fillStyle = o.others === 0 ? hl : o.mid ? gold : acc;
        var pad = idx === hover ? -0.4 : 0;
        ctx.fillRect(o.c - pad, o.r - pad, 1 + 2 * pad, 1 + 2 * pad);
      });
    }
    canvas.addEventListener("mousemove", function (ev) {
      var p = cellAt(canvas, ev, N); if (!p) return;
      var best = -1, bd = 3;
      openings.forEach(function (o, i) { var d = Math.abs(o.r - p[0]) + Math.abs(o.c - p[1]); if (d < bd) { bd = d; best = i; } });
      if (best === hover) return;
      hover = best;
      if (best >= 0) {
        var o = openings[best];
        caps[1].innerHTML = fmt(T.deadHover, { r: o.r, c: o.c, k: o.others ? fmt(T.deadLive, { m: o.others }) : T.deadDeadEnd });
      } else caps[1].textContent = T.deadHint;
      draw();
    });
    canvas.addEventListener("mouseleave", function () { hover = -1; caps[1].textContent = T.deadHint; draw(); });
    typeBtns.forEach(function (b, i) { b.addEventListener("click", function () { type = i; load(); }); });
    sel.addEventListener("change", load);
    redraws.push(draw);
    load();
  })();

  /* --- Figure 7 : le tableau d'un bloc, niveau après niveau --------------- */

  // Croquis d'un bloc : un carré, ses quatre portes et les liaisons, avec leur longueur.
  function sketch(t, x) {
    var c = 90, o = 70, pts = [[c, c - o], [c + o, c], [c, c + o], [c - o, c]];
    var h = '<svg class="ws-sketch" viewBox="0 0 180 180"><rect x="20" y="20" width="140" height="140" rx="10" class="ws-gbox" style="stroke:var(' + typeVar(x) + ')"></rect>';
    for (var a = 0; a < 4; a++) for (var b = a + 1; b < 4; b++) {
      if (t[a][b] === null) continue;
      var mx = (pts[a][0] + pts[b][0]) / 2 * 0.5 + c * 0.5, my = (pts[a][1] + pts[b][1]) / 2 * 0.5 + c * 0.5;
      h += '<path d="M' + pts[a] + " Q" + mx + "," + my + " " + pts[b] + '" class="ws-gedge strong"></path>';
      h += '<text x="' + ((pts[a][0] + pts[b][0]) / 4 + mx / 2) + '" y="' + ((pts[a][1] + pts[b][1]) / 4 + my / 2 + 3) + '" class="ws-gw big">' + n(t[a][b]) + "</text>";
    }
    pts.forEach(function (p) { h += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5" class="ws-gnode settled"></circle>'; });
    return h + "</svg>";
  }

  (function () {
    var fig = document.getElementById("fig-levels");
    if (!fig) return;
    var stage = $(".stage", fig), maxL = LEVELS.length - 1;
    stage.innerHTML = '<div class="controls" style="margin-top:0"><span class="acc-field">' + T.lType + "</span>" + buttons(DATA.order.map(esc), "type") + "</div>" +
      '<div class="slider"><label>' + T.lLevel + '</label><input type="range" min="0" max="' + maxL + '" value="1"><output></output></div>' +
      '<p class="ws-sub ttl"></p><div class="ws-pair"><div class="sk"></div><div class="tbl"></div></div>' +
      '<div class="trace-table"><table class="codes ws-levels"><thead><tr>' + T.lRows.map(function (h, i) { return "<th" + (i ? ' class="n"' : "") + ">" + h + "</th>"; }).join("") +
      "</tr></thead><tbody></tbody></table></div>";
    var typeBtns = $$(".btn.type", stage), range = $("input", stage), out = $("output", stage), ttl = $(".ttl", stage), sk = $(".sk", stage), tbl = $(".tbl", stage), body = $("tbody", stage);
    var type = 0;
    var rows = "";
    LEVELS.forEach(function (tabs, k) {
      var v = tabs[ROOT][LEFT][RIGHT], p = k ? LEVELS[k - 1][ROOT][LEFT][RIGHT] : null;
      rows += '<tr data-k="' + k + '"><td>' + k + '</td><td class="n">' + n(Math.pow(SIZE, k + 1)) + '</td><td class="n">' + (v === null ? "—" : n(v)) +
        '</td><td class="n">' + (v !== null && p ? (v / p).toLocaleString(lang === "fr" ? "fr-FR" : "en-US", { maximumFractionDigits: 3 }) : "") + "</td></tr>";
    });
    body.innerHTML = rows;
    function draw() {
      select(typeBtns, type);
      var k = +range.value, x = DATA.order[type], t = LEVELS[k][x];
      out.textContent = k;
      ttl.innerHTML = fmt(T.lTitle, { x: esc(x), k: k }) + " · " + fmt(T.lSide, { s: n(Math.pow(SIZE, k + 1)) });
      sk.innerHTML = sketch(t, x);
      tbl.innerHTML = tableHtml(t);
      $$("tr", body).forEach(function (tr) { tr.classList.toggle("now", +tr.dataset.k === k); });
    }
    typeBtns.forEach(function (b, i) { b.addEventListener("click", function () { type = i; draw(); }); });
    range.addEventListener("input", draw);
    draw();
  })();

  /* --- Figure 8 : le chemin, bloc dans bloc -------------------------------- */

  // Chemin le plus court dans un bloc de type x au niveau k (k ≥ 1), de la porte a à la porte b :
  // la liste des traversées de sous-blocs {r, c, a, b, d} et le nombre de passages entre eux.
  function route(x, k, a, b) {
    var template = DATA.rooms[x].template, size = template.length, adj = gadgetGraph(template, LEVELS[k - 1], 1);
    var mids = middleNodes(size), res = dijkstra(adj, [mids[a]], 0), nodes = [];
    for (var v = mids[b]; v >= 0; v = res.prev[v]) nodes.unshift(v);
    var segs = [], cross = 0;
    for (var i = 0; i + 1 < nodes.length; i++) {
      var u = nodes[i], w = nodes[i + 1], cu = (u / 4) | 0, cw = (w / 4) | 0;
      if (cu === cw) segs.push({ r: (cu / size) | 0, c: cu % size, a: u % 4, b: w % 4, d: LEVELS[k - 1][template[(cu / size) | 0][cu % size]][u % 4][w % 4] });
      else cross++;
    }
    return { segs: segs, cross: cross, total: res.dist[mids[b]] };
  }

  (function () {
    var fig = document.getElementById("fig-zoom");
    if (!fig) return;
    var stage = $(".stage", fig);
    stage.innerHTML = '<div class="ws-crumbs"></div><svg class="ws-zoom" viewBox="-4 -4 508 508"></svg>' +
      legend([["ws-zp", T.legendZoom[0]], ["ws-crossed", T.legendZoom[1]], ["ws-in", T.legendZoom[2]], ["ws-out", T.legendZoom[3]]]) +
      '<div class="step-caption"><p></p><p class="muted"></p></div>';
    var crumbs = $(".ws-crumbs", stage), svg = $("svg", stage), caps = $$(".step-caption p", stage);
    var top = LEVELS.length - 1;
    var stack = [{ x: ROOT, k: top, a: LEFT, b: RIGHT }];

    function doorPt(r, c, d, S, inset) {
      var cx = c * S + S / 2, cy = r * S + S / 2, o = S / 2 - inset;
      return [cx + STEPS[d][1] * o, cy + STEPS[d][0] * o];
    }
    function draw() {
      var cur = stack[stack.length - 1], size = SIZE, S = 500 / size, h = "";
      svg.classList.toggle("cells", cur.k === 0);
      crumbs.innerHTML = stack.map(function (f, i) {
        var label = esc(f.x) + " · " + fmt(T.zLevel, { k: f.k }) + " · " + T.doorsShort[f.a] + "→" + T.doorsShort[f.b];
        return '<button type="button" class="btn' + (i === stack.length - 1 ? " primary" : "") + '" data-i="' + i + '">' + label + "</button>";
      }).join('<span class="sep">›</span>');
      $$(".btn", crumbs).forEach(function (btn) {
        btn.addEventListener("click", function () { stack.length = +btn.dataset.i + 1; draw(); });
      });
      if (cur.k === 0) {
        var plan = DATA.rooms[cur.x].plan, doors = doorCells(size), res = bfs(plan, [doors[cur.a]]), path = {};
        for (var v = doors[cur.b][0] * size + doors[cur.b][1]; v >= 0; v = res.prev[v]) path[v] = true;
        for (var r = 0; r < size; r++) for (var c = 0; c < size; c++) {
          var id = r * size + c, cls = plan[r][c] === "#" ? "ws-wall" : path[id] ? "ws-zcell" : "ws-floor";
          if (r === doors[cur.a][0] && c === doors[cur.a][1]) cls = "ws-zin";
          if (r === doors[cur.b][0] && c === doors[cur.b][1]) cls = "ws-zout";
          h += '<rect x="' + c * S + '" y="' + r * S + '" width="' + S + '" height="' + S + '" class="' + cls + '"></rect>';
          if (path[id]) h += '<text x="' + (c * S + S / 2) + '" y="' + (r * S + S / 2 + 7) + '" class="ws-dist big">' + res.dist[id] + "</text>";
        }
        svg.innerHTML = h;
        caps[0].innerHTML = fmt(T.zInfo0, { x: esc(cur.x), a: T.doors[cur.a], b: T.doors[cur.b], d: n(res.dist[doors[cur.b][0] * size + doors[cur.b][1]]) });
        caps[1].textContent = "";
        return;
      }
      var info = route(cur.x, cur.k, cur.a, cur.b), template = DATA.rooms[cur.x].template, crossed = {};
      info.segs.forEach(function (s, i) { (crossed[s.r * size + s.c] = crossed[s.r * size + s.c] || []).push(i); });
      for (var r2 = 0; r2 < size; r2++) for (var c2 = 0; c2 < size; c2++) {
        var ch = template[r2][c2], on = crossed[r2 * size + c2];
        h += '<g class="ws-child' + (on ? " on" : "") + '" data-cell="' + (r2 * size + c2) + '">' +
          '<rect x="' + (c2 * S + 3) + '" y="' + (r2 * S + 3) + '" width="' + (S - 6) + '" height="' + (S - 6) + '" rx="8" style="fill:var(' + typeVar(ch) + ');stroke:var(' + typeVar(ch) + ')"></rect>' +
          '<text x="' + (c2 * S + S / 2) + '" y="' + (r2 * S + S / 2 + 10) + '" class="ws-gname">' + esc(ch) + "</text></g>";
      }
      // Le chemin : traversées (courbes dans les sous-blocs) et pas entre sous-blocs (segments courts).
      var d = "";
      info.segs.forEach(function (s, i) {
        var p = doorPt(s.r, s.c, s.a, S, 4), q = doorPt(s.r, s.c, s.b, S, 4), cx = s.c * S + S / 2, cy = s.r * S + S / 2;
        var mx = (p[0] + q[0]) / 2 * 0.4 + cx * 0.6, my = (p[1] + q[1]) / 2 * 0.4 + cy * 0.6;
        d += (i ? " L" : "M") + p + " Q" + mx + "," + my + " " + q;
      });
      h += '<path d="' + d + '" class="ws-zpath"></path>';
      var first = info.segs[0], lastS = info.segs[info.segs.length - 1];
      var pin = doorPt(first.r, first.c, first.a, S, 4), pout = doorPt(lastS.r, lastS.c, lastS.b, S, 4);
      h += '<circle cx="' + pin[0] + '" cy="' + pin[1] + '" r="7" class="ws-zin"></circle><circle cx="' + pout[0] + '" cy="' + pout[1] + '" r="7" class="ws-zout"></circle>';
      svg.innerHTML = h;
      caps[0].innerHTML = fmt(T.zInfo, { x: esc(cur.x), k: cur.k, a: T.doors[cur.a], b: T.doors[cur.b], d: n(info.total), s: info.segs.length, c: info.cross });
      caps[1].textContent = T.zHint;
      var turn = {};
      $$(".ws-child.on", svg).forEach(function (g) {
        var cell = +g.dataset.cell, list = crossed[cell];
        g.addEventListener("mouseenter", function () {
          var s = info.segs[list[turn[cell] || 0]];
          caps[1].innerHTML = fmt(T.zHover, { x: esc(template[s.r][s.c]), r: s.r, c: s.c, a: T.doors[s.a], b: T.doors[s.b], d: n(s.d) });
        });
        g.addEventListener("mouseleave", function () { caps[1].textContent = T.zHint; });
        g.addEventListener("click", function () {
          var i = turn[cell] || 0, s = info.segs[list[i]];
          turn[cell] = (i + 1) % list.length; // un sous-bloc traversé deux fois : un clic de plus pour l'autre traversée
          stack.push({ x: template[s.r][s.c], k: cur.k - 1, a: s.a, b: s.b });
          draw();
        });
      });
    }
    draw();
  })();

  /* --- Figure 9 : essayer avec ses propres données ------------------------ */

  (function () {
    var fig = document.getElementById("fig-try");
    if (!fig) return;
    var stage = $(".stage", fig);
    stage.innerHTML = '<textarea spellcheck="false" aria-label="input"></textarea>' +
      '<div class="controls"><label class="acc-field">' + T.tRoot + ' <input type="text" value="' + ROOT + '" style="width:3rem" class="root"></label>' +
      '<label class="acc-field">' + T.tExp + ' <input type="number" min="0" max="30" value="' + EXPANSIONS + '" style="width:4.5rem" class="exp"></label>' +
      '<button type="button" class="btn primary">' + T.compute + '</button><button type="button" class="btn">' + T.useExample + "</button></div>" +
      '<div class="out" style="margin-top:1rem"></div>';
    var area = $("textarea", stage), root = $(".root", stage), exp = $(".exp", stage), out = $(".out", stage), btns = $$("button", stage);
    area.value = EXAMPLE;

    function run() {
      try {
        var e = Number(exp.value);
        if (!Number.isInteger(e) || e < 0 || e > 30) throw known(T.errExp);
        var data = parse(area.value), x = root.value.trim();
        if (!data.rooms[x]) throw known(fmt(T.errRoot, { x: esc(x) }));
        // BigInt : sur une entrée réelle, les distances dépassent 10^15.
        var levels = allLevels(data, e + 1, BigInt), size = data.rooms[x].plan.length;
        var d = levels[e + 1][x][LEFT][RIGHT], side = BigInt(size) ** BigInt(e + 2);
        var rows = levels.map(function (tabs, k) {
          var v = tabs[x][LEFT][RIGHT];
          return '<tr><td>' + k + '</td><td class="n">' + n(BigInt(size) ** BigInt(k + 1)) + '</td><td class="n">' + (v === null ? "—" : n(v)) + "</td></tr>";
        }).join("");
        out.innerHTML = "<p>" + (d === null ? T.tNoPath : fmt(T.tResult, { d: n(d) })) + "</p>" +
          '<p class="muted">' + fmt(T.tStats, { r: data.order.length, n: size, s: n(side) }) + "</p>" +
          "<details><summary>" + fmt(T.tLevels, { x: esc(x) }) + '</summary><div class="trace-table"><table class="codes"><thead><tr><th>' +
          T.lRows[0] + '</th><th class="n">' + T.lRows[1] + '</th><th class="n">' + T.doors[3] + " → " + T.doors[1] + "</th></tr></thead><tbody>" + rows + "</tbody></table></div></details>";
      } catch (err) {
        if (!err.known) throw err;
        out.innerHTML = '<p class="msg err">' + err.message + "</p>";
      }
    }
    btns[0].addEventListener("click", run);
    btns[1].addEventListener("click", function () { area.value = EXAMPLE; root.value = ROOT; exp.value = EXPANSIONS; run(); });
    run();
  })();
})();
