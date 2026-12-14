/*
 * Jour 10 — figures interactives.
 *   fig-paths     : partie 1, les régions de l'exemple et le plus court chemin de chaque robot.
 *   fig-broadcast : partie 2, envoyer soi-même des instructions à tous les robots,
 *                   ou rejouer une séquence la plus courte trouvée par A*.
 *   fig-try       : les deux parties sur les données du lecteur.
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

  function drawRegion(stage, reg, s) {
    var svg = svgEl("svg", { "class": "ice", width: reg.W * s, height: reg.H * s, viewBox: "0 0 " + reg.W * s + " " + reg.H * s, role: "img" });
    var part = parts(reg);
    for (var r = 0; r < reg.H; r++) {
      for (var c = 0; c < reg.W; c++) {
        var id = r * reg.W + c, open = reg.open(r, c);
        svg.appendChild(svgEl("rect", {
          "class": open ? "open" + (part[id] % 2 ? " alt" : "") : "wall",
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

  /* --- Figure 1 : les plus courts chemins de la partie 1 ------------------ */

  function initPaths() {
    var fig = document.getElementById("fig-paths");
    if (!fig) return;
    var stage = $(".stage", fig);
    var wrap = document.createElement("div"), info = document.createElement("p");
    wrap.className = "ice-wrap";
    info.className = "ice-status";
    var current = 0;
    var pick = regionButtons(stage, REGIONS.length, function (k) { current = k; draw(); });
    stage.appendChild(wrap);
    stage.appendChild(info);
    stage.insertAdjacentHTML("beforeend", legend(
      ["ice-wall", "ice-part", "ice-robot", "ice-shelter", "ice-route"], T.legend1));

    function draw() {
      var reg = REGIONS[current], s = cellSize(stage, reg), res = fewestMoves(reg);
      var svg = drawRegion(stage, reg, s), terms = [];
      reg.robots.forEach(function (rb, i) {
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
      reg.robots.forEach(function (rb) {
        var p = center(reg, rb, s);
        svg.appendChild(svgEl("circle", { "class": "robot", cx: p[0], cy: p[1], r: s * 0.32 }));
      });
      wrap.innerHTML = "";
      wrap.appendChild(svg);
      info.innerHTML = fmt(T.sum, { terms: terms.join(" + "), total: res.total });
    }
    pick(0);
    window.addEventListener("resize", draw);
  }

  /* --- Figure 2 : mode diffusion ----------------------------------------- */

  function initBroadcast() {
    var fig = document.getElementById("fig-broadcast");
    if (!fig) return;
    var stage = $(".stage", fig);
    stage.tabIndex = 0;
    var current = 0, seq = [], script = null, optimal = [];
    var pick = regionButtons(stage, REGIONS.length, function (k) {
      current = k; seq = []; script = null; optimal[k] = optimal[k] || broadcastMoves(REGIONS[k]); draw();
    });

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
    button(T.best, function () { seq = []; script = optimal[current].seq; draw(); });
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
      var reg = REGIONS[current], s = cellSize(stage, reg), rem = remainingMaps(reg);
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

      var best = optimal[current].total;
      var text = fmt(T.count, { n: seq.length }) + fmt(T.home, { k: home, r: pos.length });
      if (home === pos.length) text += T.done + (seq.length === best ? T.optimal : fmt(T.notOptimal, { best: best }));
      else text += fmt(T.estimate, { h: h });
      status.innerHTML = text;
      undoBtn.disabled = !seq.length;
      nextBtn.disabled = !todo;
    }
    pick(0);
    window.addEventListener("resize", draw);
  }

  /* --- Figure 3 : essayer avec ses données ------------------------------- */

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
  initBroadcast();
  initTry();
})();
