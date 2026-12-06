/*
 * Jour 6 — figures interactives.
 *   fig-tangle : l'exemple, emmêlé puis déplié ; couleur selon le nombre de voisins.
 *   fig-peel   : une grille 7 × 7 épluchée anneau par anneau.
 *   fig-coords : partie 2, les distances à deux coins donnent la position de chaque lumière.
 *   fig-orient : les huit orientations de l'exemple ; une seule place 1, 2 et 3 au bon endroit.
 *   fig-try    : le même algorithme appliqué au manuel du lecteur.
 * Les dessins utilisent x vers la droite et y vers le bas, comme l'écran.
 */
(function () {
  "use strict";

  var lang = document.documentElement.lang === "en" ? "en" : "fr";
  var nf = new Intl.NumberFormat(lang === "fr" ? "fr-FR" : "en-US");

  var T = {
    fr: {
      unfold: "Déplier", tangle: "Emmêler",
      deg2: "2 voisines (coin)", deg3: "3 voisines (bord)", deg4: "4 voisines (intérieur)",
      show: "Afficher :", showIds: "les identifiants", showLeft: "les voisines restantes",
      peel: "Retirer l'anneau", restart: "Recommencer",
      peel0: "Les <b>{n}</b> lumières en rouge ont moins de 4 voisines : elles forment le bord de la grille.",
      peelK: "Anneau {k} retiré. Il reste <b>{r}</b> lumières ; les <b>{n}</b> en rouge ont maintenant moins de 4 voisines restantes.",
      peelEnd: "Anneau {k} retiré. Il ne reste qu'une lumière, <b>{m}</b> : c'est le milieu de la grille.",
      ring: "bord actuel", gone: "retirée", middle: "milieu",
      fromA: "distance à a", fromB: "distance à b", pos: "position (x, y)",
      pick: "Cliquez sur une lumière pour voir le calcul de sa position.",
      calc: "Lumière <b>{l}</b> : d<sub>a</sub> = {a}, d<sub>b</sub> = {b}, donc x = ({a} − {b} + {m}) / 2 = <b>{x}</b> et y = ({a} + {b} − {m}) / 2 = <b>{y}</b>.",
      fits: "convient", nofit: "ne convient pas",
      target: "Cibles : 2 doit être à ({x2}, {y2}) de 1, et 3 à ({x3}, {y3}).",
      compute: "Calculer", useExample: "Remettre l'exemple", useReal: "Coordonnées de l'énoncé (vraie entrée)",
      anchors: "Ancres", wanted: "Lumière cherchée",
      p1: "Partie 1 · milieu", p2: "Partie 2 · lumière {w}",
      stats: "{l} lumières, {w} fils, grille de {n} × {n}, {r} anneau(x).",
      noMiddle: "pas de milieu unique ({c})",
      bad: "Ligne non reconnue : « {t} ».", self: "La lumière {t} est reliée à elle-même.",
      notSquare: "{t} lumières ne forment pas un carré.", corners: "{t} coins au lieu de 4.",
      notGrid: "Ce manuel ne décrit pas une grille.", badAnchors: "Ancres illisibles : écrire par exemple « 1:47,30 2:29,59 3:56,35 ».",
      unknown: "La lumière {t} n'existe pas.", orient: "{t} orientation(s) conviennent au lieu d'une.",
      legendRing: "anneaux (alternés)", legendMid: "milieu", legendAnchor: "ancres", legendWanted: "lumière cherchée",
    },
    en: {
      unfold: "Unfold", tangle: "Tangle",
      deg2: "2 neighbours (corner)", deg3: "3 neighbours (side)", deg4: "4 neighbours (inside)",
      show: "Show:", showIds: "IDs", showLeft: "remaining neighbours",
      peel: "Remove the ring", restart: "Start again",
      peel0: "The <b>{n}</b> lights in red have fewer than 4 neighbours: they form the border of the grid.",
      peelK: "Ring {k} removed. <b>{r}</b> lights are left; the <b>{n}</b> in red now have fewer than 4 remaining neighbours.",
      peelEnd: "Ring {k} removed. Only one light is left, <b>{m}</b>: it is the middle of the grid.",
      ring: "current border", gone: "removed", middle: "middle",
      fromA: "distance to a", fromB: "distance to b", pos: "position (x, y)",
      pick: "Click a light to see how its position is computed.",
      calc: "Light <b>{l}</b>: d<sub>a</sub> = {a}, d<sub>b</sub> = {b}, so x = ({a} − {b} + {m}) / 2 = <b>{x}</b> and y = ({a} + {b} − {m}) / 2 = <b>{y}</b>.",
      fits: "fits", nofit: "does not fit",
      target: "Targets: 2 must be at ({x2}, {y2}) from 1, and 3 at ({x3}, {y3}).",
      compute: "Compute", useExample: "Restore the example", useReal: "Coordinates of the statement (real input)",
      anchors: "Anchors", wanted: "Wanted light",
      p1: "Part 1 · middle", p2: "Part 2 · light {w}",
      stats: "{l} lights, {w} wires, {n} × {n} grid, {r} ring(s).",
      noMiddle: "no single middle ({c})",
      bad: "Unrecognised line: “{t}”.", self: "Light {t} is wired to itself.",
      notSquare: "{t} lights cannot form a square.", corners: "{t} corners instead of 4.",
      notGrid: "This manual does not describe a grid.", badAnchors: "Unreadable anchors: write for instance “1:47,30 2:29,59 3:56,35”.",
      unknown: "Light {t} does not exist.", orient: "{t} orientation(s) fit instead of one.",
      legendRing: "rings (alternating)", legendMid: "middle", legendAnchor: "anchors", legendWanted: "wanted light",
    },
  }[lang];

  function fmt(s, v) { return s.replace(/\{(\w+)\}/g, function (_, k) { return v[k]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function esc(s) { return String(s).replace(/[<&>]/g, function (c) { return { "<": "&lt;", "&": "&amp;", ">": "&gt;" }[c]; }); }
  function each(id, fn) { var el = document.getElementById(id); if (el) fn(el); }
  var NS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var EXAMPLE = "7-8\n6-9,8\n1-4,6\n5-7,6,2\n9-2,4\n3-1\n8-3";
  var EXAMPLE_ANCHORS = "1:11,20 2:10,22 3:12,20", EXAMPLE_WANTED = 7;
  var REAL_ANCHORS = "1:47,30 2:29,59 3:56,35", REAL_WANTED = 2026;

  /* --- Même logique que solution.py -------------------------------------- */

  function parse(text) {
    var wires = new Map();
    function add(a, b) { if (!wires.has(a)) wires.set(a, new Set()); wires.get(a).add(b); }
    text.split(/\s+/).filter(Boolean).forEach(function (line) {
      var m = /^(\d+)-(\d+(?:,\d+)*)$/.exec(line);
      if (!m) throw { msg: T.bad, t: line };
      var a = Number(m[1]);
      m[2].split(",").forEach(function (o) {
        var b = Number(o);
        if (a === b) throw { msg: T.self, t: a };
        add(a, b); add(b, a);
      });
    });
    return wires;
  }

  function rings(wires) {
    var count = new Map(), left = new Set(wires.keys()), peeled = [];
    wires.forEach(function (o, l) { count.set(l, o.size); });
    var ring = Array.from(left).filter(function (l) { return count.get(l) < 4; });
    while (ring.length) {
      peeled.push(ring);
      ring.forEach(function (l) { left.delete(l); });
      var touched = new Set();
      ring.forEach(function (l) {
        wires.get(l).forEach(function (o) { if (left.has(o)) { count.set(o, count.get(o) - 1); touched.add(o); } });
      });
      ring = Array.from(touched).filter(function (l) { return count.get(l) < 4; });
    }
    if (left.size) throw { msg: T.notGrid, t: "" };
    return peeled;
  }

  function distances(wires, start) {
    var d = new Map([[start, 0]]), queue = [start];
    for (var i = 0; i < queue.length; i++) {
      var l = queue[i];
      wires.get(l).forEach(function (o) { if (!d.has(o)) { d.set(o, d.get(l) + 1); queue.push(o); } });
    }
    return d;
  }

  function layout(wires) {
    var size = wires.size, n = Math.round(Math.sqrt(size));
    if (n * n !== size) throw { msg: T.notSquare, t: size };
    var pos = new Map();
    if (n === 1) { wires.forEach(function (_, l) { pos.set(l, [0, 0]); }); return { pos: pos, n: n }; }
    var corners = [];
    wires.forEach(function (o, l) { if (o.size === 2) corners.push(l); });
    corners.sort(function (x, y) { return x - y; });
    if (corners.length !== 4) throw { msg: T.corners, t: corners.length };
    var a = corners[0], da = distances(wires, a);
    var b = corners.find(function (c) { return da.get(c) === n - 1; });
    if (b === undefined) throw { msg: T.notGrid, t: "" };
    var db = distances(wires, b), seen = new Set(), count = 0;
    wires.forEach(function (o, l) {
      if (!da.has(l)) throw { msg: T.notGrid, t: "" };
      var x = (da.get(l) - db.get(l) + n - 1) / 2, y = (da.get(l) + db.get(l) - n + 1) / 2;
      if (x !== Math.floor(x) || x < 0 || y < 0 || x >= n || y >= n || seen.has(x + "," + y)) throw { msg: T.notGrid, t: "" };
      seen.add(x + "," + y);
      pos.set(l, [x, y]);
      count += o.size;
    });
    if (count !== 4 * n * (n - 1)) throw { msg: T.notGrid, t: "" };
    wires.forEach(function (o, l) {
      o.forEach(function (m) {
        var p = pos.get(l), q = pos.get(m);
        if (Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) !== 1) throw { msg: T.notGrid, t: "" };
      });
    });
    return { pos: pos, n: n, a: a, b: b, da: da, db: db };
  }

  var SYMMETRIES = [
    { f: function (x, y) { return [x, y]; }, label: "(x, y)" },
    { f: function (x, y) { return [-y, x]; }, label: "(−y, x)" },
    { f: function (x, y) { return [-x, -y]; }, label: "(−x, −y)" },
    { f: function (x, y) { return [y, -x]; }, label: "(y, −x)" },
    { f: function (x, y) { return [y, x]; }, label: "(y, x)" },
    { f: function (x, y) { return [-x, y]; }, label: "(−x, y)" },
    { f: function (x, y) { return [-y, -x]; }, label: "(−y, −x)" },
    { f: function (x, y) { return [x, -y]; }, label: "(x, −y)" },
  ];

  /* Pour chaque orientation : les positions tournées puis décalées pour que la
   * première ancre tombe sur sa cible, et si les autres ancres tombent sur les leurs. */
  function orientations(pos, anchors) {
    var first = anchors[0];
    if (!pos.has(first[0])) throw { msg: T.unknown, t: first[0] };
    return SYMMETRIES.map(function (s) {
      var p = s.f.apply(null, pos.get(first[0])), dx = first[1] - p[0], dy = first[2] - p[1];
      var moved = new Map();
      pos.forEach(function (q, l) { var t = s.f(q[0], q[1]); moved.set(l, [t[0] + dx, t[1] + dy]); });
      var fits = anchors.every(function (a) {
        if (!moved.has(a[0])) throw { msg: T.unknown, t: a[0] };
        var m = moved.get(a[0]); return m[0] === a[1] && m[1] === a[2];
      });
      return { sym: s, moved: moved, fits: fits };
    });
  }

  function parseAnchors(text) {
    var out = [], re = /(\d+)\s*:\s*(-?\d+)\s*,\s*(-?\d+)/g, m, rest = text;
    while ((m = re.exec(text))) out.push([Number(m[1]), Number(m[2]), Number(m[3])]);
    rest = text.replace(re, "").trim();
    if (!out.length || rest) throw { msg: T.badAnchors, t: "" };
    return out;
  }

  /* Petit générateur pseudo-aléatoire, pour que les figures soient toujours les mêmes. */
  function random(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* Une grille n × n dont les lumières portent des identifiants mélangés. */
  function makeGrid(n, seed, lo, hi) {
    var rnd = random(seed), pool = [];
    for (var v = lo; v <= hi; v++) pool.push(v);
    for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    var grid = [], wires = new Map(), tangled = new Map();
    for (var y = 0; y < n; y++) { grid.push(pool.slice(y * n, (y + 1) * n)); }
    grid.forEach(function (row) { row.forEach(function (l) { wires.set(l, new Set()); tangled.set(l, [rnd(), rnd()]); }); });
    for (y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      if (x + 1 < n) { wires.get(grid[y][x]).add(grid[y][x + 1]); wires.get(grid[y][x + 1]).add(grid[y][x]); }
      if (y + 1 < n) { wires.get(grid[y][x]).add(grid[y + 1][x]); wires.get(grid[y + 1][x]).add(grid[y][x]); }
    }
    var straight = new Map();
    grid.forEach(function (row, y) { row.forEach(function (l, x) { straight.set(l, [x, y]); }); });
    return { grid: grid, wires: wires, tangled: tangled, straight: straight };
  }

  /* --- Dessin d'un réseau de lumières ------------------------------------ */

  /* Crée les fils et les lumières une fois ; `move` les déplace en douceur
   * entre deux dispositions (positions en coordonnées du dessin). */
  function network(svg, wires, r) {
    var gW = svgEl("g", { class: "wires" }, svg), gL = svgEl("g", {}, svg);
    var lines = [], nodes = new Map(), at = new Map();
    wires.forEach(function (o, l) {
      o.forEach(function (m) { if (l < m) lines.push({ a: l, b: m, el: svgEl("line", {}, gW) }); });
      var g = svgEl("g", { class: "light", "data-l": l }, gL);
      svgEl("circle", { r: r }, g);
      var t = svgEl("text", {}, g);
      t.textContent = l;
      nodes.set(l, { g: g, text: t });
    });
    function place(p) {
      at = p;
      nodes.forEach(function (n, l) { var q = p.get(l); n.g.setAttribute("transform", "translate(" + q[0].toFixed(1) + "," + q[1].toFixed(1) + ")"); });
      lines.forEach(function (w) {
        var a = p.get(w.a), b = p.get(w.b);
        w.el.setAttribute("x1", a[0].toFixed(1)); w.el.setAttribute("y1", a[1].toFixed(1));
        w.el.setAttribute("x2", b[0].toFixed(1)); w.el.setAttribute("y2", b[1].toFixed(1));
      });
    }
    var anim = 0;
    function move(p) {
      var from = at, start = null, id = ++anim;
      if (reduced || !from.size) { place(p); return; }
      function step(t) {
        if (id !== anim) return;
        if (start === null) start = t;
        var k = Math.min(1, (t - start) / 700), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, mid = new Map();
        p.forEach(function (q, l) { var f = from.get(l); mid.set(l, [f[0] + (q[0] - f[0]) * e, f[1] + (q[1] - f[1]) * e]); });
        place(mid);
        if (k < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    return { nodes: nodes, lines: lines, place: place, move: move };
  }

  function scale(p, ox, oy, s) {
    var out = new Map();
    p.forEach(function (q, l) { out.set(l, [ox + q[0] * s, oy + q[1] * s]); });
    return out;
  }

  function legend(items) {
    return '<div class="legend">' + items.map(function (i) { return '<span><span class="sw ' + i[0] + '"></span>' + i[1] + "</span>"; }).join("") + "</div>";
  }

  /* --- Figure 1 : l'exemple, emmêlé puis déplié -------------------------- */

  function tangle(root) {
    var stage = $(".stage", root), wires = parse(EXAMPLE);
    stage.innerHTML = '<svg class="lights" viewBox="0 0 320 260" role="img"></svg>' +
      legend([["d2", T.deg2], ["d3", T.deg3], ["d4", T.deg4]]) +
      '<div class="controls"><button class="btn primary" data-a="t">' + T.unfold + "</button></div>";
    var svg = $("svg", stage), net = network(svg, wires, 15);
    net.nodes.forEach(function (n, l) { n.g.classList.add("d" + wires.get(l).size); });
    // Emmêlée : les lumières dans l'ordre où le manuel les cite, sur un cercle.
    var order = [];
    EXAMPLE.split(/[\s,-]+/).forEach(function (s) { var v = Number(s); if (order.indexOf(v) < 0) order.push(v); });
    var circle = new Map();
    order.forEach(function (l, i) {
      var a = -Math.PI / 2 + i * 4 * Math.PI / order.length + (i >= order.length / 2 ? Math.PI / order.length : 0);
      circle.set(l, [160 + 105 * Math.cos(a), 130 + 105 * Math.sin(a)]);
    });
    // Dépliée : le dessin de l'énoncé.
    var drawing = [[4, 9, 2], [1, 6, 5], [3, 8, 7]], grid = new Map();
    drawing.forEach(function (row, y) { row.forEach(function (l, x) { grid.set(l, [80 + 80 * x, 50 + 80 * y]); }); });
    var open = false, btn = $("[data-a]", stage);
    net.place(circle);
    btn.addEventListener("click", function () {
      open = !open;
      net.move(open ? grid : circle);
      btn.textContent = open ? T.tangle : T.unfold;
    });
  }

  /* --- Figure 2 : éplucher une grille 7 × 7 ------------------------------ */

  function peel(root) {
    var stage = $(".stage", root), g = makeGrid(7, 6, 10, 99), wires = g.wires;
    stage.innerHTML = '<svg class="lights small" viewBox="0 0 340 340" role="img"></svg>' +
      legend([["ring", T.ring], ["gone", T.gone], ["mid", T.middle]]) +
      '<p class="msg" aria-live="polite"></p>' +
      '<div class="controls"><button class="btn primary" data-a="peel">' + T.peel + '</button>' +
      '<button class="btn" data-a="reset">' + T.restart + '</button>' +
      '<button class="btn" data-a="t">' + T.tangle + "</button></div>" +
      '<div class="controls"><span class="muted">' + T.show + '</span>' +
      '<label class="toggle"><input type="radio" name="p-show" value="left" checked> ' + T.showLeft + "</label>" +
      '<label class="toggle"><input type="radio" name="p-show" value="ids"> ' + T.showIds + "</label></div>";
    var svg = $("svg", stage), net = network(svg, wires, 14), msg = $(".msg", stage);
    var straight = scale(g.straight, 35, 35, 45), tangled = scale(g.tangled, 25, 25, 290);
    var open = true, count, left, ring, k, showIds = false;

    function reset() {
      count = new Map(); left = new Set(wires.keys()); k = 0;
      wires.forEach(function (o, l) { count.set(l, o.size); });
      ring = Array.from(left).filter(function (l) { return count.get(l) < 4; });
      draw();
    }
    function step() {
      if (left.size <= 1) return;
      k++;
      ring.forEach(function (l) { left.delete(l); });
      var touched = new Set();
      ring.forEach(function (l) { wires.get(l).forEach(function (o) { if (left.has(o)) { count.set(o, count.get(o) - 1); touched.add(o); } }); });
      ring = Array.from(touched).filter(function (l) { return count.get(l) < 4; });
      draw();
    }
    function draw() {
      var inRing = new Set(ring), last = left.size === 1;
      net.nodes.forEach(function (n, l) {
        n.g.classList.toggle("gone", !left.has(l));
        n.g.classList.toggle("ring", inRing.has(l) && !last);
        n.g.classList.toggle("mid", last && left.has(l));
        n.text.textContent = showIds || !left.has(l) ? l : count.get(l);
      });
      net.lines.forEach(function (w) { w.el.classList.toggle("gone", !left.has(w.a) || !left.has(w.b)); });
      var middle = last ? Array.from(left)[0] : null;
      msg.innerHTML = last ? fmt(T.peelEnd, { k: k, m: middle }) :
        k ? fmt(T.peelK, { k: k, r: left.size, n: ring.length }) : fmt(T.peel0, { n: ring.length });
      $('[data-a="peel"]', stage).disabled = last;
    }
    $('[data-a="peel"]', stage).addEventListener("click", step);
    $('[data-a="reset"]', stage).addEventListener("click", reset);
    $('[data-a="t"]', stage).addEventListener("click", function (e) {
      open = !open; net.move(open ? straight : tangled); e.target.textContent = open ? T.tangle : T.unfold;
    });
    stage.querySelectorAll('input[name="p-show"]').forEach(function (r) {
      r.addEventListener("change", function () { showIds = r.value === "ids" && r.checked; draw(); });
    });
    net.place(straight);
    reset();
  }

  /* --- Figure 3 : les positions à partir de deux distances --------------- */

  function coords(root) {
    var stage = $(".stage", root), g = makeGrid(5, 26, 10, 60), wires = g.wires, L = layout(wires), n = L.n;
    stage.innerHTML = '<svg class="lights small" viewBox="0 0 300 300" role="img"></svg>' +
      '<div class="controls"><span class="muted">' + T.show + '</span>' +
      '<label class="toggle"><input type="radio" name="c-show" value="a" checked> ' + T.fromA + "</label>" +
      '<label class="toggle"><input type="radio" name="c-show" value="b"> ' + T.fromB + "</label>" +
      '<label class="toggle"><input type="radio" name="c-show" value="p"> ' + T.pos + "</label></div>" +
      '<p class="msg" aria-live="polite">' + T.pick + "</p>";
    var svg = $("svg", stage), net = network(svg, wires, 19), msg = $(".msg", stage), mode = "a", picked = null;
    net.place(scale(L.pos, 40, 40, 55));
    // Les deux coins de départ, a et b.
    [[L.a, "a"], [L.b, "b"]].forEach(function (c) {
      var p = L.pos.get(c[0]), t = svgEl("text", { class: "corner-tag", x: 40 + p[0] * 55, y: 40 + p[1] * 55 - 25 }, svg);
      t.textContent = c[1];
      net.nodes.get(c[0]).g.classList.add("anchor");
    });
    function draw() {
      net.nodes.forEach(function (nd, l) {
        var p = L.pos.get(l);
        nd.text.textContent = mode === "a" ? L.da.get(l) : mode === "b" ? L.db.get(l) : p[0] + "," + p[1];
        nd.g.classList.toggle("ring", l === picked);
        nd.g.classList.toggle("wide", mode === "p");
      });
      if (picked !== null) {
        var p = L.pos.get(picked);
        msg.innerHTML = fmt(T.calc, { l: picked, a: L.da.get(picked), b: L.db.get(picked), m: n - 1, x: p[0], y: p[1] });
      }
    }
    stage.querySelectorAll('input[name="c-show"]').forEach(function (r) {
      r.addEventListener("change", function () { if (r.checked) { mode = r.value; draw(); } });
    });
    net.nodes.forEach(function (nd, l) {
      nd.g.style.cursor = "pointer";
      nd.g.addEventListener("click", function () { picked = l; draw(); });
    });
    draw();
  }

  /* --- Figure 4 : les huit orientations de l'exemple --------------------- */

  function orient(root) {
    var stage = $(".stage", root), wires = parse(EXAMPLE), L = layout(wires);
    var anchors = parseAnchors(EXAMPLE_ANCHORS), first = anchors[0];
    var all = orientations(L.pos, anchors);
    stage.innerHTML = '<p class="msg" style="margin-top:0">' + fmt(T.target, {
      x2: anchors[1][1] - first[1], y2: anchors[1][2] - first[2], x3: anchors[2][1] - first[1], y3: anchors[2][2] - first[2],
    }) + '</p><div class="orients"></div>';
    var box = $(".orients", stage), C = 34;
    all.forEach(function (o) {
      var cell = document.createElement("div");
      cell.className = "orient" + (o.fits ? " fits" : "");
      // Positions relatives à la lumière 1, placée au centre du petit dessin.
      var one = o.moved.get(first[0]), rel = new Map();
      o.moved.forEach(function (q, l) { rel.set(l, [q[0] - one[0], q[1] - one[1]]); });
      var svg = svgEl("svg", { class: "lights tiny", viewBox: "-86 -86 172 172" });
      anchors.slice(1).forEach(function (a) {
        svgEl("circle", { class: "target", cx: (a[1] - first[1]) * C, cy: (a[2] - first[2]) * C, r: 15 }, svg);
      });
      var net = network(svg, wires, 13);
      net.place(scale(rel, 0, 0, C));
      net.nodes.forEach(function (nd, l) { if (l <= 3) nd.g.classList.add(l === 1 ? "anchor" : "key"); });
      cell.appendChild(svg);
      var cap = document.createElement("div");
      cap.className = "cap";
      cap.innerHTML = "<code>" + o.sym.label + "</code><br>" + (o.fits ? "✓ " + T.fits : T.nofit);
      cell.appendChild(cap);
      box.appendChild(cell);
    });
  }

  /* --- Figure 5 : essayer avec ses données ------------------------------- */

  function tryIt(root) {
    var stage = $(".stage", root);
    stage.innerHTML =
      '<textarea spellcheck="false" aria-label="input"></textarea>' +
      '<div class="try-row"><label>' + T.anchors + ' <input type="text" class="t-anchors" spellcheck="false"></label>' +
      '<label>' + T.wanted + ' <input type="text" class="t-wanted" inputmode="numeric"></label></div>' +
      '<div class="controls"><button class="btn primary" data-a="go">' + T.compute + "</button>" +
      '<button class="btn" data-a="ex">' + T.useExample + "</button>" +
      '<button class="btn" data-a="real">' + T.useReal + "</button></div>" +
      '<div class="out"></div>';
    var ta = $("textarea", stage), an = $(".t-anchors", stage), wa = $(".t-wanted", stage), out = $(".out", stage);
    function example() { ta.value = EXAMPLE; an.value = EXAMPLE_ANCHORS; wa.value = EXAMPLE_WANTED; }

    function run() {
      var wires, peeled, L, n;
      try {
        wires = parse(ta.value);
        peeled = rings(wires);
        L = layout(wires);
        n = L.n;
      } catch (e) { out.innerHTML = '<p class="msg err">' + fmt(e.msg, { t: esc(e.t) }) + "</p>"; return; }
      var centre = peeled.length ? peeled[peeled.length - 1] : [];
      var p1 = centre.length === 1 ? String(centre[0]) : fmt(T.noMiddle, { c: centre.join(", ") });
      var p2, placed = null, anchors = [], wanted = Number(wa.value);
      try {
        anchors = parseAnchors(an.value);
        var fit = orientations(L.pos, anchors).filter(function (o) { return o.fits; });
        if (fit.length !== 1) throw { msg: T.orient, t: fit.length };
        placed = fit[0].moved;
        if (!placed.has(wanted)) throw { msg: T.unknown, t: wa.value };
        p2 = placed.get(wanted).join(",");
      } catch (e) { p2 = '<span class="err">' + fmt(e.msg, { t: esc(e.t) }) + "</span>"; }
      var edges = 0;
      wires.forEach(function (o) { edges += o.size; });
      out.innerHTML =
        '<div class="equation"><span class="muted">' + T.p1 + ' · </span><span class="res">' + p1 + "</span></div>" +
        '<div class="equation"><span class="muted">' + fmt(T.p2, { w: esc(wa.value) }) + ' · </span><span class="res">' + p2 + "</span></div>" +
        '<p class="msg">' + fmt(T.stats, { l: nf.format(wires.size), w: nf.format(edges / 2), n: n, r: peeled.length }) + "</p>" +
        '<div class="map-wrap"><canvas></canvas></div>' +
        legend([["rings", T.legendRing], ["mid", T.legendMid], ["anchor", T.legendAnchor], ["wanted", T.legendWanted]]);
      drawMap($("canvas", out), placed || L.pos, peeled, n, centre.length === 1 ? centre[0] : null,
        placed ? anchors.map(function (a) { return a[0]; }) : [], placed ? wanted : null);
    }

    function drawMap(canvas, pos, peeled, n, middle, anchors, wanted) {
      var css = getComputedStyle(document.documentElement), col = function (v) { return css.getPropertyValue(v).trim(); };
      var cell = Math.max(4, Math.min(40, Math.floor(480 / n))), size = cell * n;
      canvas.width = size; canvas.height = size;
      var ctx = canvas.getContext("2d"), minX = Infinity, minY = Infinity, ringOf = new Map();
      pos.forEach(function (p) { minX = Math.min(minX, p[0]); minY = Math.min(minY, p[1]); });
      peeled.forEach(function (r, k) { r.forEach(function (l) { ringOf.set(l, k); }); });
      ctx.fillStyle = col("--surface"); ctx.fillRect(0, 0, size, size);
      pos.forEach(function (p, l) {
        var c = l === wanted ? col("--accent") : anchors.indexOf(l) >= 0 ? col("--hl") : l === middle ? col("--gold") :
          ringOf.get(l) % 2 ? col("--surface-2") : col("--accent-soft");
        ctx.fillStyle = c;
        ctx.fillRect((p[0] - minX) * cell + .5, (p[1] - minY) * cell + .5, cell - 1, cell - 1);
        if (cell >= 22) {
          ctx.fillStyle = col("--ink"); ctx.font = Math.floor(cell / 3) + "px " + col("--font-mono");
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText(l, (p[0] - minX + .5) * cell, (p[1] - minY + .5) * cell);
        }
      });
    }

    $('[data-a="go"]', stage).addEventListener("click", run);
    $('[data-a="ex"]', stage).addEventListener("click", function () { example(); run(); });
    $('[data-a="real"]', stage).addEventListener("click", function () { an.value = REAL_ANCHORS; wa.value = REAL_WANTED; run(); });
    example();
    run();
  }

  each("fig-tangle", tangle);
  each("fig-peel", peel);
  each("fig-coords", coords);
  each("fig-orient", orient);
  each("fig-try", tryIt);
})();
