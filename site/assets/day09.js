/*
 * Jour 9 — figures interactives.
 *   fig-board : déduction pas à pas sur les cartes de l'énoncé, avec le détail
 *               des formes possibles pour la case choisie.
 *   fig-loop  : partie 2, la règle qui interdit de refermer une boucle trop tôt.
 *   fig-try   : le même algorithme (parties 1 et 2) appliqué à l'entrée du lecteur.
 *
 * L'algorithme reprend exactement solution.py : mêmes formes, même file de
 * cases à vérifier, dans le même ordre (lignes de haut en bas, cases de gauche
 * à droite, puis voisins dans l'ordre nord, est, sud, ouest).
 */
(function () {
  "use strict";

  var lang = document.documentElement.lang === "en" ? "en" : "fr";
  var nf = new Intl.NumberFormat(lang === "fr" ? "fr-FR" : "en-US");

  var T = {
    fr: {
      boards: ["Exemple 1", "Exemple 2", "Exemple 3"],
      next: "Changement suivant ▶", all: "Tout déduire", reset: "Recommencer",
      start: "Aucune case n'a encore été vérifiée. Les {n} pistes de la carte sont dans la file, dans l'ordre de lecture.",
      skipped: "{k} vérification(s) sans changement, puis ",
      skippedOnly: "{k} vérification(s) sans changement. ",
      changed: "case (ligne {r}, colonne {c}) : {gone} exclue(s), il reste {kept}.",
      solved: " La forme est déterminée.",
      done: "La file est vide : plus aucune forme ne peut être exclue.",
      stats: "Déterminées : <b>{k}</b> / {n} pistes · vérifications : {checks} · file : {q} · temps d'impression : <b>{t}</b> µs",
      legend: ["piste intacte", "piste déduite", "case vérifiée", "case choisie", "obstruction"],
      cellTitle: "Case (ligne {r}, colonne {c})",
      dirs: ["↑ haut", "→ droite", "↓ bas", "← gauche"],
      neighbour: "Ce que permet le voisin",
      allow: { on: "un lien", off: "pas de lien", both: "les deux" },
      shape: "Forme", verdict: "Verdict",
      ok: "possible", ko: "impossible", gone: "déjà exclue",
      given: "Piste intacte : sa forme est connue dès le départ.",
      obstruction: "Obstruction : aucune piste ne peut s'y relier.",
      pick: "Cliquez sur une case de la carte pour voir pourquoi chaque forme y est possible ou non.",
      compute: "Calculer", useExample: "Remettre l'exemple",
      total: "Temps d'impression", bad: "Entrée non reconnue : ",
      badShape: "toutes les lignes doivent avoir la même longueur.",
      badTile: "caractère inattendu « {t} » en ligne {r}, colonne {c}.",
      contradiction: "aucune forme ne convient à la case (ligne {r}, colonne {c}) : la carte est contradictoire.",
      summary: "{n} cases endommagées, dont {k} déduites ({pct} %). Formes restantes pour les autres : {rest}.",
      restItem: "{n} options pour {k} case(s)",
      checks: "{c} vérifications pour {n} pistes.",
      tooBig: "Carte trop grande pour être affichée ({n} cases) ; seuls les résultats sont donnés.",
      smallLoop: "une boucle de {n} pistes se referme sans passer par les autres : une seule boucle est impossible.",
      mustClose: "la piste (ligne {r}, colonne {c}) devrait refermer une boucle trop tôt.",
      noLoop: "aucune forme de la piste (ligne {r}, colonne {c}) ne mène à une boucle unique.",
      loopBoards: ["Exemple 1", "Exemple 3"],
      loopNext: "Étape suivante ▶",
      loopStart: "Point de départ : la déduction de la partie 1 est terminée, {u} piste(s) restent indéterminées. Les chaînes de liens sûrs sont tracées ; leurs extrémités sont encerclées.",
      loopForbid: "Règle de la boucle : {k} lien(s) refermerai(en)t une chaîne sur elle-même, marqué(s) d'une croix ; {c} piste(s) perdent des formes.",
      loopProp: "Propagation : {k} piste(s) perdent des formes ; il en reste {u} indéterminée(s).",
      loopDone: "Plus aucune forme ne peut être exclue. {end}",
      loopSolved: "Toutes les formes sont connues : une seule boucle de {n} pistes, qui prend <b>{t}</b> µs à imprimer.",
      loopStuck: "Il reste {u} piste(s) indéterminée(s) : il faudrait essayer des formes.",
      loopLegend: ["piste intacte", "piste déduite", "extrémité de chaîne", "lien interdit", "obstruction"],
      part1: "Partie 1", part2: "Partie 2",
      guesses: "{g} supposition(s) pendant la recherche.",
      rounds: "Partie 2 : {r} tour(s) des deux règles, {g} supposition(s).",
    },
    en: {
      boards: ["Example 1", "Example 2", "Example 3"],
      next: "Next change ▶", all: "Deduce everything", reset: "Start again",
      start: "No tile has been checked yet. The {n} traces of the board are in the queue, in reading order.",
      skipped: "{k} check(s) without change, then ",
      skippedOnly: "{k} check(s) without change. ",
      changed: "tile (row {r}, column {c}): {gone} ruled out, {kept} left.",
      solved: " The shape is now known.",
      done: "The queue is empty: no shape can be ruled out any more.",
      stats: "Known: <b>{k}</b> / {n} traces · checks: {checks} · queue: {q} · print time: <b>{t}</b> µs",
      legend: ["undamaged trace", "deduced trace", "tile just checked", "chosen tile", "obstruction"],
      cellTitle: "Tile (row {r}, column {c})",
      dirs: ["↑ up", "→ right", "↓ down", "← left"],
      neighbour: "What the neighbour allows",
      allow: { on: "a link", off: "no link", both: "either" },
      shape: "Shape", verdict: "Verdict",
      ok: "possible", ko: "impossible", gone: "already ruled out",
      given: "Undamaged trace: its shape is known from the start.",
      obstruction: "Obstruction: no trace can connect to it.",
      pick: "Click a tile of the board to see why each shape is possible there or not.",
      compute: "Compute", useExample: "Restore the example",
      total: "Print time", bad: "Input not recognised: ",
      badShape: "all the lines must have the same length.",
      badTile: "unexpected character “{t}” at row {r}, column {c}.",
      contradiction: "no shape fits the tile at row {r}, column {c}: the board contradicts itself.",
      summary: "{n} damaged tiles, {k} of them deduced ({pct}%). Shapes left for the others: {rest}.",
      restItem: "{n} options for {k} tile(s)",
      checks: "{c} checks for {n} traces.",
      tooBig: "Board too large to be displayed ({n} tiles); only the results are given.",
      smallLoop: "a loop of {n} traces closes without the others: a single loop is impossible.",
      mustClose: "the trace at row {r}, column {c} would have to close a loop too early.",
      noLoop: "no shape of the trace at row {r}, column {c} leads to a single loop.",
      loopBoards: ["Example 1", "Example 3"],
      loopNext: "Next step ▶",
      loopStart: "Starting point: the deduction of part 1 is over, and {u} trace(s) remain undetermined. The chains of sure links are drawn; their ends are circled.",
      loopForbid: "Loop rule: {k} link(s) would close a chain on itself, marked with a cross; {c} trace(s) lose shapes.",
      loopProp: "Propagation: {k} trace(s) lose shapes; {u} remain undetermined.",
      loopDone: "No shape can be ruled out any more. {end}",
      loopSolved: "Every shape is known: a single loop of {n} traces, which takes <b>{t}</b> µs to print.",
      loopStuck: "{u} trace(s) remain undetermined: shapes would have to be tried.",
      loopLegend: ["undamaged trace", "deduced trace", "end of a chain", "forbidden link", "obstruction"],
      part1: "Part 1", part2: "Part 2",
      guesses: "{g} guess(es) during the search.",
      rounds: "Part 2: {r} round(s) of the two rules, {g} guess(es).",
    },
  }[lang];

  function fmt(s, v) { return s.replace(/\{(\w+)\}/g, function (_, k) { return v[k]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }

  /* --- L'algorithme, traduit de solution.py ------------------------------ */

  var ORDER = ["|", "-", "F", "7", "L", "J"];
  var SHAPES = { "|": "NS", "-": "EW", "F": "ES", "7": "SW", "L": "NE", "J": "NW" };
  var PRINT_TIME = { "|": 2, "-": 3, "F": 5, "7": 7, "L": 11, "J": 13 };
  var DIRS = ["N", "E", "S", "W"];
  var MOVES = { N: [-1, 0], E: [0, 1], S: [1, 0], W: [0, -1] };
  var OPPOSITE = { N: "S", E: "W", S: "N", W: "E" };

  var BOARDS = [
    "...#..\n......\nF...F.\nL..7..\n......\n...#..",
    "F-7\n|#|\nL-J",
    "..........\n.|.F..|...\n..|....-..\n...L.F-..J\nL...#...-.\n.....-...|\n..7#L..|..\n|.........\n..||..-.-.\n..........",
  ];

  function ParseError(msg) { this.message = msg; }

  function parse(text) {
    var rows = text.split(/\s+/).filter(Boolean);
    if (!rows.length || rows.some(function (r) { return r.length !== rows[0].length; })) throw new ParseError(T.badShape);
    rows.forEach(function (row, r) {
      for (var c = 0; c < row.length; c++) {
        if (!SHAPES[row[c]] && row[c] !== "." && row[c] !== "#") throw new ParseError(fmt(T.badTile, { t: row[c], r: r, c: c }));
      }
    });
    return rows;
  }

  // Un « solveur » garde l'état de la déduction pour pouvoir l'avancer pas à pas.
  function Solver(board) {
    this.board = board;
    this.H = board.length;
    this.W = board[0].length;
    this.options = {};           // "r,c" -> tableau des formes encore possibles
    this.queue = [];
    this.head = 0;
    this.queued = {};
    this.checks = 0;
    this.last = null;            // dernière case vérifiée
    for (var r = 0; r < this.H; r++) for (var c = 0; c < this.W; c++) {
      var t = board[r][c], k = r + "," + c;
      if (t === ".") this.options[k] = ORDER.slice();
      else if (SHAPES[t]) this.options[k] = [t];
      else continue;
      this.queue.push([r, c]);
      this.queued[k] = true;
    }
    this.traces = this.queue.length;
  }

  Solver.prototype.get = function (r, c) { return this.options[r + "," + c] || null; };

  // {on, off} : le lien vers `d` peut-il exister, peut-il ne pas exister ?
  Solver.prototype.linkStates = function (r, c, d) {
    var n = this.get(r + MOVES[d][0], c + MOVES[d][1]);
    if (!n) return { on: false, off: true };
    var s = { on: false, off: false };
    n.forEach(function (shape) { if (SHAPES[shape].indexOf(OPPOSITE[d]) >= 0) s.on = true; else s.off = true; });
    return s;
  };

  Solver.prototype.fits = function (r, c, shape) {
    for (var i = 0; i < 4; i++) {
      var d = DIRS[i], s = this.linkStates(r, c, d);
      if (SHAPES[shape].indexOf(d) >= 0 ? !s.on : !s.off) return false;
    }
    return true;
  };

  // Vérifie une case de la file ; renvoie null si la file est vide.
  Solver.prototype.check = function () {
    if (this.head >= this.queue.length) return null;
    var cell = this.queue[this.head++], r = cell[0], c = cell[1], k = r + "," + c, self = this;
    delete this.queued[k];
    this.checks++;
    this.last = cell;
    var before = this.options[k];
    var kept = before.filter(function (s) { return self.fits(r, c, s); });
    if (kept.length === before.length) return { r: r, c: c, changed: false };
    if (!kept.length) throw new ParseError(fmt(T.contradiction, { r: r, c: c }));
    this.options[k] = kept;
    DIRS.forEach(function (d) {
      var nr = r + MOVES[d][0], nc = c + MOVES[d][1], nk = nr + "," + nc;
      if (self.options[nk] && !self.queued[nk]) { self.queue.push([nr, nc]); self.queued[nk] = true; }
    });
    return { r: r, c: c, changed: true, gone: before.filter(function (s) { return kept.indexOf(s) < 0; }), kept: kept };
  };

  Solver.prototype.run = function () { while (this.check()); return this; };
  Solver.prototype.pending = function () { return this.queue.length - this.head; };

  Solver.prototype.enqueue = function (cells) {
    var self = this;
    cells.forEach(function (cell) {
      var k = cell[0] + "," + cell[1];
      if (self.options[k] && !self.queued[k]) { self.queue.push(cell); self.queued[k] = true; }
    });
  };

  Solver.prototype.neighbours = function (r, c) {
    var self = this;
    return DIRS.map(function (d) { return [r + MOVES[d][0], c + MOVES[d][1]]; })
      .filter(function (n) { return self.get(n[0], n[1]); });
  };

  Solver.prototype.undecided = function () {
    var n = 0;
    for (var k in this.options) if (this.options[k].length > 1) n++;
    return n;
  };

  // Les directions communes à toutes les formes restantes d'une case.
  Solver.prototype.sureLinks = function (r, c) {
    var o = this.get(r, c);
    return DIRS.filter(function (d) { return o.every(function (s) { return SHAPES[s].indexOf(d) >= 0; }); });
  };

  // Les groupes de pistes reliées par des liens sûrs, avec leurs extrémités.
  Solver.prototype.chains = function () {
    var seen = {}, out = [];
    for (var key in this.options) {
      if (seen[key]) continue;
      seen[key] = true;
      var rc = key.split(",").map(Number), stack = [rc], size = 1, ends = [];
      while (stack.length) {
        var cell = stack.pop(), links = this.sureLinks(cell[0], cell[1]);
        for (var i = links.length; i < 2; i++) ends.push(cell);
        for (var j = 0; j < links.length; j++) {
          var n = [cell[0] + MOVES[links[j]][0], cell[1] + MOVES[links[j]][1]], nk = n[0] + "," + n[1];
          if (!seen[nk]) { seen[nk] = true; size++; stack.push(n); }
        }
      }
      out.push({ size: size, ends: ends });
    }
    return out;
  };

  // La règle de la partie 2 ; renvoie les liens interdits et les cases modifiées.
  Solver.prototype.forbidSmallLoops = function () {
    var chains = this.chains(), pairs = [], changed = [];
    for (var i = 0; i < chains.length; i++) {
      var ch = chains[i];
      if (ch.size === this.traces) break;
      if (!ch.ends.length) throw new ParseError(fmt(T.smallLoop, { n: ch.size }));
      var a = ch.ends[0], b = ch.ends[1];
      for (var j = 0; j < 4; j++) {
        var d = DIRS[j];
        if (a[0] + MOVES[d][0] !== b[0] || a[1] + MOVES[d][1] !== b[1]) continue;
        pairs.push([a, b]);
        [[a, d], [b, OPPOSITE[d]]].forEach(function (cd) {
          var k = cd[0][0] + "," + cd[0][1], before = this.options[k];
          var kept = before.filter(function (s) { return SHAPES[s].indexOf(cd[1]) < 0; });
          if (!kept.length) throw new ParseError(fmt(T.mustClose, { r: cd[0][0], c: cd[0][1] }));
          if (kept.length !== before.length) { this.options[k] = kept; changed.push(cd[0]); }
        }, this);
      }
    }
    return { pairs: pairs, changed: changed };
  };

  Solver.prototype.reseed = function (changed) {
    var self = this, cells = [];
    changed.forEach(function (c) { cells.push(c); });
    changed.forEach(function (c) { self.neighbours(c[0], c[1]).forEach(function (n) { cells.push(n); }); });
    this.enqueue(cells);
  };

  Solver.prototype.tighten = function () {
    this.rounds = 0;
    while (true) {
      this.run();
      this.rounds++;
      var f = this.forbidSmallLoops();
      if (!f.changed.length) return this;
      this.reseed(f.changed);
    }
  };

  Solver.prototype.clone = function () {
    var s = Object.create(Solver.prototype);
    s.board = this.board; s.H = this.H; s.W = this.W; s.traces = this.traces;
    s.options = {};
    for (var k in this.options) s.options[k] = this.options[k].slice();
    s.queue = []; s.head = 0; s.queued = {}; s.checks = this.checks; s.last = null;
    return s;
  };

  // Partie 2 : les deux règles, puis des suppositions si elles ne suffisent pas.
  function repair(solver, stats) {
    solver.tighten();
    if (stats.rounds === undefined) stats.rounds = solver.rounds;
    var best = null;
    for (var k in solver.options) {
      var n = solver.options[k].length;
      if (n > 1 && (!best || n < solver.options[best].length)) best = k;
    }
    if (!best) return solver;
    var rc = best.split(",").map(Number), shapes = solver.options[best].slice().sort();
    for (var i = 0; i < shapes.length; i++) {
      var trial = solver.clone();
      trial.options[best] = [shapes[i]];
      trial.enqueue([rc].concat(trial.neighbours(rc[0], rc[1])));
      stats.guesses++;
      try { return repair(trial, stats); }
      catch (e) { if (!(e instanceof ParseError)) throw e; }
    }
    throw new ParseError(fmt(T.noLoop, { r: rc[0], c: rc[1] }));
  }

  Solver.prototype.printTime = function () {
    var total = 0, known = 0;
    for (var k in this.options) {
      var o = this.options[k];
      if (o.length !== 1) continue;
      var rc = k.split(",");
      total += PRINT_TIME[o[0]] * (1 + Number(rc[0]) + 1000 * Number(rc[1]));
      known++;
    }
    return { total: total, known: known };
  };

  /* --- Dessin d'une carte ------------------------------------------------- */

  var CELL = 44, HALF = CELL / 2;
  var ENDS = { N: [HALF, 0], E: [CELL, HALF], S: [HALF, CELL], W: [0, HALF] };

  function shapePath(shape, x, y) {
    return SHAPES[shape].split("").map(function (d) {
      return "M" + (x + HALF) + " " + (y + HALF) + "L" + (x + ENDS[d][0]) + " " + (y + ENDS[d][1]);
    }).join("");
  }

  function drawBoard(solver, chosen, extra) {
    var H = solver.H, W = solver.W, out = [];
    out.push('<svg class="pcb" viewBox="-1 -1 ' + (W * CELL + 2) + " " + (H * CELL + 2) + '" role="img">');
    for (var r = 0; r < H; r++) for (var c = 0; c < W; c++) {
      var x = c * CELL, y = r * CELL, t = solver.board[r][c], o = solver.get(r, c), cls = "tile";
      if (t === "#") cls += " wall";
      else if (o.length === 1) cls += t === "." ? " deduced" : " given";
      if (solver.last && solver.last[0] === r && solver.last[1] === c) cls += " last";
      if (chosen && chosen[0] === r && chosen[1] === c) cls += " chosen";
      if (extra && extra.hot && extra.hot[r + "," + c]) cls += " last";
      out.push('<g class="' + cls + '" data-r="' + r + '" data-c="' + c + '"><rect x="' + x + '" y="' + y + '" width="' + CELL + '" height="' + CELL + '"/>');
      if (o && o.length === 1) out.push('<path d="' + shapePath(o[0], x, y) + '"/>');
      else if (o) {
        // Les directions communes à toutes les formes restantes sont déjà sûres.
        DIRS.forEach(function (d) {
          if (o.every(function (s) { return SHAPES[s].indexOf(d) >= 0; })) {
            out.push('<path class="stub" d="M' + (x + HALF) + " " + (y + HALF) + "L" + (x + HALF + (ENDS[d][0] - HALF) * 0.55) + " " + (y + HALF + (ENDS[d][1] - HALF) * 0.55) + '"/>');
          }
        });
        if (o.length < 6) out.push('<text x="' + (x + HALF) + '" y="' + (y + CELL - 7) + '">' + o.join("") + "</text>");
        else out.push('<circle cx="' + (x + HALF) + '" cy="' + (y + HALF) + '" r="2"/>');
      }
      out.push("</g>");
    }
    if (extra) {
      extra.ends.forEach(function (e) {
        out.push('<circle class="end" cx="' + (e[1] * CELL + HALF) + '" cy="' + (e[0] * CELL + HALF - 3) + '" r="6.5"/>');
      });
      extra.pairs.forEach(function (p) {
        var x = (p[0][1] + p[1][1] + 1) * HALF, y = (p[0][0] + p[1][0] + 1) * HALF, s = 6;
        out.push('<path class="cross" d="M' + (x - s) + " " + (y - s) + "L" + (x + s) + " " + (y + s) + "M" + (x + s) + " " + (y - s) + "L" + (x - s) + " " + (y + s) + '"/>');
      });
    }
    out.push("</svg>");
    return out.join("");
  }

  function legend(labels, sw) {
    sw = sw || ["given", "deduced", "last", "chosen", "wall"];
    return '<div class="legend">' + (labels || T.legend).map(function (l, i) {
      return '<span><span class="sw pcb-' + sw[i] + '"></span>' + l + "</span>";
    }).join("") + "</div>";
  }

  // Le tableau « pourquoi » : chaque forme confrontée à ce que permettent les voisins.
  function explain(solver, cell) {
    if (!cell) return '<p class="muted">' + T.pick + "</p>";
    var r = cell[0], c = cell[1], t = solver.board[r][c], o = solver.get(r, c);
    var head = "<p><b>" + fmt(T.cellTitle, { r: r, c: c }) + "</b></p>";
    if (t === "#") return head + '<p class="muted">' + T.obstruction + "</p>";
    if (t !== ".") return head + '<p class="muted">' + T.given + "</p>";
    var states = DIRS.map(function (d) { return solver.linkStates(r, c, d); });
    var html = head + '<div class="scroll"><table class="codes why"><thead><tr><th>' + T.shape + "</th>" +
      T.dirs.map(function (d) { return "<th>" + d + "</th>"; }).join("") + "<th>" + T.verdict + "</th></tr>" +
      '<tr class="allow"><td>' + T.neighbour + "</td>" + states.map(function (s) {
        return "<td>" + (s.on && s.off ? T.allow.both : s.on ? T.allow.on : T.allow.off) + "</td>";
      }).join("") + "<td></td></tr></thead><tbody>";
    ORDER.forEach(function (shape) {
      var alive = o.indexOf(shape) >= 0, fits = true;
      var cells = DIRS.map(function (d, i) {
        var wants = SHAPES[shape].indexOf(d) >= 0, okHere = wants ? states[i].on : states[i].off;
        if (!okHere) fits = false;
        return '<td class="' + (okHere ? "" : "clash") + '">' + (wants ? T.allow.on : "—") + "</td>";
      }).join("");
      var verdict = !alive ? T.gone : fits ? T.ok : T.ko;
      html += '<tr class="' + (!alive ? "done" : fits ? "ready" : "now") + '"><td class="glyph">' + shape + "</td>" + cells + "<td>" + verdict + "</td></tr>";
    });
    return html + "</tbody></table></div>";
  }

  /* --- Figure 1 : la déduction pas à pas ---------------------------------- */

  function boardFigure(root) {
    var stage = $(".stage", root);
    stage.innerHTML =
      '<div class="controls" data-boards>' + T.boards.map(function (b, i) {
        return '<button class="btn" data-b="' + i + '">' + b + "</button>";
      }).join("") + "</div>" +
      '<div class="pcb-wrap"></div>' + legend() +
      '<div class="controls"><button class="btn primary" data-a="next">' + T.next + '</button>' +
      '<button class="btn" data-a="all">' + T.all + '</button><button class="btn" data-a="reset">' + T.reset + "</button></div>" +
      '<p class="msg step-msg"></p><p class="msg stats"></p><div class="why-wrap"></div>';
    var wrap = $(".pcb-wrap", stage), msg = $(".step-msg", stage), stats = $(".stats", stage), why = $(".why-wrap", stage);
    var solver, chosen, which = 0;

    function load(i) {
      which = i;
      solver = new Solver(parse(BOARDS[i]));
      chosen = i === 0 ? [0, 0] : null;
      msg.innerHTML = fmt(T.start, { n: solver.traces });
      stage.querySelectorAll("[data-b]").forEach(function (b) { b.classList.toggle("primary", Number(b.dataset.b) === i); });
      draw();
    }

    function draw() {
      wrap.innerHTML = drawBoard(solver, chosen);
      wrap.querySelector("svg").style.maxWidth = solver.W * 52 + "px";
      wrap.querySelectorAll("[data-r]").forEach(function (g) {
        g.addEventListener("click", function () { chosen = [Number(g.dataset.r), Number(g.dataset.c)]; draw(); });
      });
      var p = solver.printTime();
      stats.innerHTML = fmt(T.stats, { k: p.known, n: solver.traces, checks: solver.checks, q: solver.pending(), t: nf.format(p.total) });
      why.innerHTML = explain(solver, chosen);
      var empty = solver.pending() === 0;
      $('[data-a="next"]', stage).disabled = empty;
      $('[data-a="all"]', stage).disabled = empty;
    }

    function next() {
      var skipped = 0, res;
      while ((res = solver.check()) && !res.changed) skipped++;
      if (!res) { msg.innerHTML = (skipped ? fmt(T.skippedOnly, { k: skipped }) : "") + T.done; chosen = solver.last; draw(); return; }
      chosen = [res.r, res.c];
      msg.innerHTML = (skipped ? fmt(T.skipped, { k: skipped }) : "") +
        fmt(T.changed, { r: res.r, c: res.c, gone: res.gone.map(code).join(" "), kept: res.kept.map(code).join(" ") }) +
        (res.kept.length === 1 ? T.solved : "");
      msg.innerHTML = msg.innerHTML.charAt(0).toUpperCase() + msg.innerHTML.slice(1);
      draw();
    }

    function code(s) { return "<code>" + s + "</code>"; }

    $('[data-a="next"]', stage).addEventListener("click", next);
    $('[data-a="all"]', stage).addEventListener("click", function () { solver.run(); chosen = null; msg.innerHTML = T.done; draw(); });
    $('[data-a="reset"]', stage).addEventListener("click", function () { load(which); });
    stage.querySelectorAll("[data-b]").forEach(function (b) {
      b.addEventListener("click", function () { load(Number(b.dataset.b)); });
    });
    load(0);
  }

  /* --- Figure 2 : partie 2, ne pas refermer de boucle trop tôt ------------ */

  function chainEnds(solver) {
    var ends = [];
    solver.chains().forEach(function (ch) { if (ch.size > 1 && ch.size < solver.traces) ends = ends.concat(ch.ends); });
    return ends;
  }

  function loopFigure(root) {
    var stage = $(".stage", root);
    stage.innerHTML =
      '<div class="controls">' + T.loopBoards.map(function (b, i) {
        return '<button class="btn" data-b="' + i + '">' + b + "</button>";
      }).join("") + "</div>" +
      '<div class="pcb-wrap"></div>' + legend(T.loopLegend, ["given", "deduced", "end", "cross", "wall"]) +
      '<div class="controls"><button class="btn primary" data-a="next">' + T.loopNext + '</button>' +
      '<button class="btn" data-a="reset">' + T.reset + "</button></div>" +
      '<p class="msg step-msg"></p>';
    var wrap = $(".pcb-wrap", stage), msg = $(".step-msg", stage);
    var solver, extra, phase, which = 0, finished;

    function load(i) {
      which = i;
      solver = new Solver(parse(BOARDS[i === 0 ? 0 : 2])).run();
      solver.last = null;
      phase = "forbid";
      finished = false;
      extra = { ends: chainEnds(solver), pairs: [], hot: {} };
      msg.innerHTML = fmt(T.loopStart, { u: solver.undecided() });
      stage.querySelectorAll("[data-b]").forEach(function (b) { b.classList.toggle("primary", Number(b.dataset.b) === i); });
      draw();
    }

    function draw() {
      wrap.innerHTML = drawBoard(solver, null, extra);
      wrap.querySelector("svg").style.maxWidth = solver.W * 52 + "px";
      $('[data-a="next"]', stage).disabled = finished;
    }

    function finish() {
      finished = true;
      var u = solver.undecided(), p = solver.printTime();
      extra = { ends: chainEnds(solver), pairs: [], hot: {} };
      msg.innerHTML = fmt(T.loopDone, { end: u ? fmt(T.loopStuck, { u: u }) : fmt(T.loopSolved, { n: solver.traces, t: nf.format(p.total) }) });
    }

    function next() {
      var hot = {};
      if (phase === "forbid") {
        var ends = chainEnds(solver), f = solver.forbidSmallLoops();
        if (!f.changed.length) { finish(); draw(); return; }
        f.changed.forEach(function (c) { hot[c[0] + "," + c[1]] = true; });
        extra = { ends: ends, pairs: f.pairs, hot: hot };
        msg.innerHTML = fmt(T.loopForbid, { k: f.pairs.length, c: Object.keys(hot).length });
        solver.reseed(f.changed);
        phase = "prop";
      } else {
        var before = {};
        for (var k in solver.options) before[k] = solver.options[k].length;
        solver.run();
        solver.last = null;
        for (k in solver.options) if (solver.options[k].length !== before[k]) hot[k] = true;
        extra = { ends: chainEnds(solver), pairs: [], hot: hot };
        msg.innerHTML = fmt(T.loopProp, { k: Object.keys(hot).length, u: solver.undecided() });
        phase = "forbid";
      }
      draw();
    }

    $('[data-a="next"]', stage).addEventListener("click", next);
    $('[data-a="reset"]', stage).addEventListener("click", function () { load(which); });
    stage.querySelectorAll("[data-b]").forEach(function (b) {
      b.addEventListener("click", function () { load(Number(b.dataset.b)); });
    });
    load(0);
  }

  /* --- Avec l'entrée du lecteur ------------------------------------------- */

  function tryIt(root) {
    var stage = $(".stage", root);
    stage.innerHTML =
      '<textarea spellcheck="false" aria-label="input"></textarea>' +
      '<div class="controls"><button class="btn primary" data-a="go">' + T.compute + "</button>" +
      '<button class="btn" data-a="ex">' + T.useExample + "</button></div>" +
      '<div class="out"></div>';
    var ta = $("textarea", stage), out = $(".out", stage);
    ta.value = BOARDS[2];

    function run() {
      var board, solver;
      try {
        board = parse(ta.value);
        solver = new Solver(board).run();
      } catch (e) {
        if (!(e instanceof ParseError)) throw e;
        out.innerHTML = '<p class="msg err">' + T.bad + e.message + "</p>";
        return;
      }
      var p = solver.printTime(), damaged = 0, deduced = 0, rest = {};
      var lines = board.map(function (row, r) {
        var s = "";
        for (var c = 0; c < row.length; c++) {
          var t = row[c], o = solver.get(r, c);
          if (t !== ".") { s += t === "#" ? '<span class="w">#</span>' : t; continue; }
          damaged++;
          if (o.length === 1) { deduced++; s += '<span class="d">' + o[0] + "</span>"; }
          else { rest[o.length] = (rest[o.length] || 0) + 1; s += '<span class="u">.</span>'; }
        }
        return s;
      });
      var p2, stats = { guesses: 0 };
      try { p2 = repair(new Solver(board), stats).printTime().total; }
      catch (e) { if (!(e instanceof ParseError)) throw e; p2 = e.message; }
      var restTxt = Object.keys(rest).map(function (n) { return fmt(T.restItem, { n: n, k: nf.format(rest[n]) }); }).join(", ") || "—";
      var pct = damaged ? (100 * deduced / damaged).toFixed(1) : "0";
      if (lang === "fr") pct = pct.replace(".", ",");
      var cells = board.length * board[0].length;
      out.innerHTML =
        '<div class="equation"><span class="muted">' + T.part1 + ' · </span><span class="res">' + nf.format(p.total) + "</span> µs</div>" +
        '<div class="equation"><span class="muted">' + T.part2 + ' · </span>' + (typeof p2 === "number" ?
          '<span class="res">' + nf.format(p2) + "</span> µs" : '<span class="err">' + p2 + "</span>") + "</div>" +
        '<p class="msg">' + fmt(T.summary, { n: nf.format(damaged), k: nf.format(deduced), pct: pct, rest: restTxt }) + " " +
        fmt(T.checks, { c: nf.format(solver.checks), n: nf.format(solver.traces) }) +
        (typeof p2 === "number" ? " " + fmt(T.rounds, { r: stats.rounds, g: stats.guesses }) : "") + "</p>" +
        (cells > 40000 ? '<p class="msg">' + fmt(T.tooBig, { n: nf.format(cells) }) + "</p>" :
          '<pre class="pcb-text">' + lines.join("\n") + "</pre>");
    }

    $('[data-a="go"]', stage).addEventListener("click", run);
    $('[data-a="ex"]', stage).addEventListener("click", function () { ta.value = BOARDS[2]; run(); });
    run();
  }

  function each(id, fn) { var el = document.getElementById(id); if (el) fn(el); }
  each("fig-board", boardFigure);
  each("fig-loop", loopFigure);
  each("fig-try", tryIt);
})();
