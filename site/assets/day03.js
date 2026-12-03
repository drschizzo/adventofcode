/*
 * Jour 3 — figures interactives.
 *   fig-maps, fig-maps2     : les cartes de l'énoncé et les carrés qu'elles contiennent (partie 1, partie 2).
 *   fig-search, fig-search2 : la recherche par paires d'arbres, pas à pas (partie 1, partie 2).
 *   fig-turn                : le quart de tour qui donne les deux autres coins d'un carré.
 *   fig-cost                : nombre de vérifications de chaque méthode sur une entrée réelle.
 *   fig-try                 : le même algorithme appliqué à la carte du lecteur.
 */
(function () {
  "use strict";

  var lang = document.documentElement.lang === "en" ? "en" : "fr";
  var nf = new Intl.NumberFormat(lang === "fr" ? "fr-FR" : "en-US");

  var T = {
    fr: {
      map: "Carte", squares: "carrés", square: "carré", all: "Tous",
      tilted: "Montrer aussi les carrés inclinés (non comptés dans la partie 1)",
      count1: "Cette carte contient <b>{n}</b> {word} alignés sur la grille.",
      count2: "Cette carte contient <b>{n}</b> {word}, toutes orientations confondues, dont {a} aligné(s) sur la grille.",
      tiltedCount: " Elle contient aussi {t} carré(s) incliné(s), en pointillés, que la partie 1 ne compte pas.",
      one: "Coins : {corners}. Côté A → B : ({dr}, {dc}).",
      step: "Paire suivante", next: "Jusqu'au carré suivant", play: "Lecture", pause: "Pause", reset: "Recommencer",
      pairs: "Paires examinées", found: "Carrés trouvés", skipped: "Paires écartées",
      start: "Les arbres sont rangés par ligne, puis par colonne. Pour chaque arbre A, on examine les arbres B qui le suivent dans cette liste.",
      skipNote: "{n} paire(s) écartée(s) : B n'est pas strictement à droite de A. ",
      breakNote: "On arrive sur un arbre d'une ligne plus basse : <code>break</code>, on passe à l'arbre A suivant. ",
      hit: "A = {A}, B = {B} : le côté vaut ({dr}, {dc}). Après un quart de tour, ({dc}, {mdr}) : " +
        "C = {C} et D = {D} sont des arbres, c'est un <b>carré</b>.",
      miss: "A = {A}, B = {B} : le côté vaut ({dr}, {dc}). Après un quart de tour, ({dc}, {mdr}) : " +
        "C = {C} et D = {D}, mais {which}.",
      missC: "C n'est pas un arbre", missD: "D n'est pas un arbre", missB: "ni C ni D ne sont des arbres",
      outside: " (hors de la carte)",
      done: "Toutes les paires ont été examinées : <b>{n}</b> carré(s).",
      size: "Taille de la boîte k", tilt: "Décalage dr",
      turnText: "Le côté A → B descend de <b>{dr}</b> et avance de <b>{dc}</b>. Tourné d'un quart de tour dans le sens des aiguilles d'une montre, " +
        "il descend de <b>{dc}</b> et recule de <b>{dr}</b> : c'est le côté B → C, et aussi A → D. Le carré tient dans une boîte de {k} × {k}.",
      brute1: "Partie 1 · tous les (coin, taille) possibles", pairs1: "Partie 1 · paires d'arbres sur une même ligne",
      brute2: "Partie 2 · tous les (coin, côté) possibles", pairs2: "Partie 2 · toutes les paires d'arbres",
      result1: "Partie 1 · carrés trouvés", result2: "Partie 2 · carrés trouvés",
      compute: "Compter", useExample: "Remettre l'exemple",
      ragged: "Les lignes n'ont pas toutes la même longueur (ligne {r} : {a} caractères au lieu de {b}).",
      bad: "Caractère inattendu : « {t} ». Seuls # et . sont acceptés.",
      empty: "La carte est vide : aucun carré.",
      p1: "Partie 1 (carrés alignés)", p2: "Partie 2 (toutes orientations)",
      stats: "Carte de {h} × {w}, {t} arbres, {p} paires d'arbres. Les carrés alignés sont en rouge, les carrés inclinés en gris.",
      tooBig: "La carte n'est dessinée que jusqu'à 200 × 200 cases.",
    },
    en: {
      map: "Map", squares: "squares", square: "square", all: "All",
      tilted: "Also show the tilted squares (not counted in part 1)",
      count1: "This map contains <b>{n}</b> grid-aligned {word}.",
      count2: "This map contains <b>{n}</b> {word} at any orientation, {a} of them grid-aligned.",
      tiltedCount: " It also contains {t} tilted square(s), dashed, which part 1 does not count.",
      one: "Corners: {corners}. Side A → B: ({dr}, {dc}).",
      step: "Next pair", next: "To the next square", play: "Play", pause: "Pause", reset: "Start over",
      pairs: "Pairs examined", found: "Squares found", skipped: "Pairs set aside",
      start: "The trees are sorted by row, then by column. For each tree A, we examine the trees B that come after it in that list.",
      skipNote: "{n} pair(s) set aside: B is not strictly to the right of A. ",
      breakNote: "We reach a tree on a lower row: <code>break</code>, and we move on to the next tree A. ",
      hit: "A = {A}, B = {B}: the side is ({dr}, {dc}). After a quarter turn, ({dc}, {mdr}): " +
        "C = {C} and D = {D} are trees, so this is a <b>square</b>.",
      miss: "A = {A}, B = {B}: the side is ({dr}, {dc}). After a quarter turn, ({dc}, {mdr}): " +
        "C = {C} and D = {D}, but {which}.",
      missC: "C is not a tree", missD: "D is not a tree", missB: "neither C nor D is a tree",
      outside: " (outside the map)",
      done: "Every pair has been examined: <b>{n}</b> square(s).",
      size: "Box size k", tilt: "Offset dr",
      turnText: "Side A → B goes down by <b>{dr}</b> and right by <b>{dc}</b>. Turned a quarter turn clockwise, " +
        "it goes down by <b>{dc}</b> and left by <b>{dr}</b>: this is side B → C, and also A → D. The square fits in a {k} × {k} box.",
      brute1: "Part 1 · every possible (corner, size)", pairs1: "Part 1 · pairs of trees on the same row",
      brute2: "Part 2 · every possible (corner, side)", pairs2: "Part 2 · every pair of trees",
      result1: "Part 1 · squares found", result2: "Part 2 · squares found",
      compute: "Count", useExample: "Restore the example",
      ragged: "The rows do not all have the same length (row {r}: {a} characters instead of {b}).",
      bad: "Unexpected character: “{t}”. Only # and . are accepted.",
      empty: "The map is empty: no squares.",
      p1: "Part 1 (grid-aligned squares)", p2: "Part 2 (any orientation)",
      stats: "{h} × {w} map, {t} trees, {p} pairs of trees. Grid-aligned squares are drawn in red, tilted ones in grey.",
      tooBig: "The map is only drawn up to 200 × 200 cells.",
    },
  }[lang];

  function fmt(s, v) { return s.replace(/\{(\w+)\}/g, function (_, k) { return v[k]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function pt(p) { return "(" + p[0] + ", " + p[1] + ")"; }

  /* Les cartes de l'énoncé : celles de la partie 1, puis celles de la partie 2. */
  var MAPS1 = [
    ["#...#", ".....", ".....", ".....", "#...#"],
    [".#..#", ".....", ".....", ".#..#", "....."],
    [".....", ".....", ".##..", ".##..", "....."],
    ["#.###", ".##.#", "##.##", ".#.#.", ".##.#"],
    ["#..#", ".##.", ".##.", "#..#"],
    ["#...#", ".....", "..#.#", ".....", "#.#.#"],
    ["#...#..", ".......", "..#...#", ".......", "#...#..", ".......", "..#...#"],
    [".##..", ".##.#", ".....", "#.##.", "..##."],
    ["#.#.#", ".....", "#.#.#", ".....", "#.#.#"],
    ["#####", "#####", "#####", "#####", "#####"],
  ];
  var MAPS2 = [
    ["#...#", ".....", ".....", ".....", "#...#"],
    [".#...", "....#", ".....", "#....", "...#."],
    ["..#..", ".....", "#...#", ".....", "..#.."],
    ["....#..", ".......", "#......", ".......", "......#", ".......", "..#...."],
    ["#..#..#", ".......", ".......", "#..#..#", ".......", ".......", "#..#..#"],
    ["..#....", "....#..", ".#....#", "...#...", "#....#.", "..#....", "....#.."],
    ["#.###", ".##.#", "##.##", ".#.#.", ".##.#"],
    ["#######", "#######", "#######", "#######", "#######", "#######", "#######"],
  ];

  /* --- Même logique que solution.py -------------------------------------- */

  function treePositions(rows) {
    var out = [];
    rows.forEach(function (row, r) {
      for (var c = 0; c < row.length; c++) if (row[c] === "#") out.push([r, c]);
    });
    return out;
  }

  /*
   * Parcourt les paires comme squares(rows, rotated) et renvoie chaque paire
   * examinée avec son issue : "skip" (dc < 1), "break" (partie 1, ligne suivante),
   * "hit" ou "miss".
   */
  function search(rows, rotated) {
    var trees = treePositions(rows), present = {}, events = [];
    trees.forEach(function (p) { present[p[0] + "," + p[1]] = true; });
    function has(p) { return present[p[0] + "," + p[1]] === true; }
    function inside(p) { return p[0] >= 0 && p[0] < rows.length && p[1] >= 0 && p[1] < rows[0].length; }
    for (var i = 0; i < trees.length; i++) {
      var a = trees[i];
      for (var j = i + 1; j < trees.length; j++) {
        var b = trees[j], dr = b[0] - a[0], dc = b[1] - a[1];
        if (dr > 0 && !rotated) { events.push({ kind: "break", a: a, b: b }); break; }
        if (dc < 1) { events.push({ kind: "skip", a: a, b: b }); continue; }
        var c = [b[0] + dc, b[1] - dr], d = [a[0] + dc, a[1] - dr];
        var hc = has(c), hd = has(d);
        events.push({ kind: hc && hd ? "hit" : "miss", a: a, b: b, c: c, d: d, dr: dr, dc: dc,
          hc: hc, hd: hd, ic: inside(c), id: inside(d) });
      }
    }
    return events;
  }

  function squares(rows, rotated) {
    return search(rows, rotated).filter(function (e) { return e.kind === "hit"; });
  }

  /* --- Dessin d'une carte ------------------------------------------------- */

  var SVGNS = "http://www.w3.org/2000/svg";

  function forest(rows, opts) {
    opts = opts || {};
    var h = rows.length, w = rows[0].length;
    var P = opts.pitch || 24, labels = opts.labels;
    var pad = labels ? 14 : 2;
    var svg = document.createElementNS(SVGNS, "svg");
    svg.setAttribute("class", "forest" + (opts.big ? " big" : ""));
    svg.setAttribute("viewBox", -pad + " " + -pad + " " + (w * P + pad + (labels ? 14 : 2)) + " " + (h * P + pad + 2));
    if (!opts.big) svg.style.maxWidth = Math.max(10, Math.min(22, w * 2.6 + 2)) + "rem";
    var html = '<rect class="bg" x="0" y="0" width="' + w * P + '" height="' + h * P + '" rx="' + (P / 4) + '"></rect>';
    html += '<g class="under"></g>';
    if (!opts.big) {
      for (var x = 1; x < w; x++) html += '<line class="gridline" x1="' + x * P + '" y1="0" x2="' + x * P + '" y2="' + h * P + '"></line>';
      for (var y = 1; y < h; y++) html += '<line class="gridline" x1="0" y1="' + y * P + '" x2="' + w * P + '" y2="' + y * P + '"></line>';
    }
    if (labels) {
      for (var c = 0; c < w; c++) html += '<text class="label" x="' + (c * P + P / 2) + '" y="-7">' + c + "</text>";
      for (var r = 0; r < h; r++) html += '<text class="label" x="-7" y="' + (r * P + P / 2) + '">' + r + "</text>";
    }
    html += "<g>";
    for (r = 0; r < h; r++) for (c = 0; c < w; c++) {
      var cx = c * P + P / 2, cy = r * P + P / 2;
      if (rows[r][c] === "#") html += '<circle class="tree" cx="' + cx + '" cy="' + cy + '" r="' + P * 0.3 + '"></circle>';
      else if (!opts.big) html += '<circle class="ground" cx="' + cx + '" cy="' + cy + '" r="' + P * 0.06 + '"></circle>';
    }
    html += '</g><g class="over"></g>';
    svg.innerHTML = html;
    svg._P = P;
    return svg;
  }

  function center(svg, p) { var P = svg._P; return [p[1] * P + P / 2, p[0] * P + P / 2]; }
  function polygon(svg, pts, cls) {
    return '<polygon class="' + cls + '" points="' + pts.map(function (p) { return center(svg, p).join(","); }).join(" ") + '"></polygon>';
  }
  function line(svg, p, q, cls) {
    var a = center(svg, p), b = center(svg, q);
    return '<line class="' + cls + '" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"></line>';
  }
  function ring(svg, p, cls) {
    var c = center(svg, p);
    return '<circle class="' + cls + '" cx="' + c[0] + '" cy="' + c[1] + '" r="' + svg._P * 0.42 + '"></circle>';
  }
  function tag(svg, p, text) {
    var c = center(svg, p), o = svg._P * 0.42;
    return '<text class="vlabel" x="' + (c[0] + o) + '" y="' + (c[1] - o) + '">' + text + "</text>";
  }
  function corners(e) { return [e.a, e.b, e.c, e.d]; }
  function aligned(e) { return e.dr === 0; }

  function mapButtons(list) {
    return '<div class="controls" style="margin:0 0 .8rem"><span class="muted">' + T.map + " :</span> " +
      list.map(function (m, i) { return '<button class="btn" data-m="' + i + '">' + (i + 1) + "</button>"; }).join("") + "</div>";
  }
  function pressMap(stage, i) {
    stage.querySelectorAll("[data-m]").forEach(function (b) {
      var on = Number(b.dataset.m) === i;
      b.classList.toggle("primary", on); b.setAttribute("aria-pressed", on);
    });
  }

  /* --- Cartes de l'énoncé (partie 1 ou partie 2) -------------------------- */

  function gallery(root, part) {
    var stage = $(".stage", root);
    var maps = part === 1 ? MAPS1 : MAPS2;
    stage.innerHTML = mapButtons(maps) +
      '<div class="forest-wrap"></div><p class="msg count"></p>' +
      '<div class="chips list" style="margin-top:.6rem"></div><p class="msg one" aria-live="polite"></p>' +
      (part === 1 ? '<div class="controls"><label class="toggle"><input type="checkbox"> ' + T.tilted + "</label></div>" : "");
    var wrap = $(".forest-wrap", stage), list = $(".list", stage), one = $(".one", stage), count = $(".count", stage);
    var box = $("input", stage);
    var svg, sqs, tilt, sel = -1;

    function draw() {
      var html = "";
      if (box && box.checked) tilt.forEach(function (e) { html += polygon(svg, corners(e), "sq tilted"); });
      sqs.forEach(function (e, k) {
        if (sel === -1 || sel === k) html += polygon(svg, corners(e), part === 2 && !aligned(e) ? "sq rot" : "sq");
      });
      if (sel !== -1) {
        var e = sqs[sel];
        corners(e).forEach(function (p, k) { html += ring(svg, p, "corner") + tag(svg, p, "ABCD"[k]); });
      }
      $(".over", svg).innerHTML = html;
      list.querySelectorAll(".chip").forEach(function (ch) { ch.classList.toggle("current", Number(ch.dataset.k) === sel); });
      one.innerHTML = sel === -1 ? "" : fmt(T.one, {
        corners: corners(sqs[sel]).map(function (p, k) { return "ABCD"[k] + " " + pt(p); }).join(", "),
        dr: sqs[sel].dr, dc: sqs[sel].dc,
      });
      var word = sqs.length > 1 ? T.squares : T.square;
      count.innerHTML = part === 1 ?
        fmt(T.count1, { n: sqs.length, word: word }) + (box.checked && tilt.length ? fmt(T.tiltedCount, { t: tilt.length }) : "") :
        fmt(T.count2, { n: sqs.length, word: word, a: sqs.filter(aligned).length });
    }

    function load(i) {
      var rows = maps[i];
      sqs = squares(rows, part === 2);
      tilt = squares(rows, true).filter(function (e) { return !aligned(e); });
      sel = sqs.length === 1 ? 0 : -1;
      pressMap(stage, i);
      wrap.innerHTML = "";
      svg = forest(rows, { labels: true });
      wrap.appendChild(svg);
      var html = '<button class="chip btnlike" data-k="-1">' + T.all + "</button>";
      sqs.forEach(function (e, k) { html += '<button class="chip btnlike" data-k="' + k + '">' + pt(e.a) + " → " + pt(e.b) + "</button>"; });
      list.innerHTML = html;
      list.querySelectorAll(".chip").forEach(function (ch) {
        ch.addEventListener("click", function () { sel = Number(ch.dataset.k); draw(); });
      });
      draw();
    }

    if (box) box.addEventListener("change", draw);
    stage.querySelectorAll("[data-m]").forEach(function (b) {
      b.addEventListener("click", function () { load(Number(b.dataset.m)); });
    });
    load(part === 1 ? 8 : 2);
  }

  /* --- La recherche pas à pas (partie 1 ou partie 2) ---------------------- */

  function stepper(root, part) {
    var stage = $(".stage", root);
    var maps = part === 1 ? [MAPS1[8], MAPS1[3], MAPS1[6]] : [MAPS2[2], MAPS1[8], MAPS2[5]];
    stage.innerHTML = mapButtons(maps) +
      '<div class="forest-wrap"></div>' +
      '<div class="counters"><span>' + T.pairs + ' : <b class="n-p">0</b></span><span>' + T.skipped +
      ' : <b class="n-s">0</b></span><span>' + T.found + ' : <b class="n-f">0</b></span></div>' +
      '<div class="step-caption" aria-live="polite"><p class="text"></p><p class="code"></p></div>' +
      '<div class="controls">' +
      '<button class="btn primary" data-a="step">' + T.step + "</button>" +
      '<button class="btn" data-a="next">' + T.next + "</button>" +
      '<button class="btn" data-a="play">' + T.play + "</button>" +
      '<button class="btn" data-a="reset">' + T.reset + "</button></div>";
    var wrap = $(".forest-wrap", stage), text = $(".text", stage), code = $(".code", stage);
    var nP = $(".n-p", stage), nF = $(".n-f", stage), nS = $(".n-s", stage);
    var btn = {};
    stage.querySelectorAll("[data-a]").forEach(function (b) { btn[b.dataset.a] = b; });
    var svg, events, i, found, timer, stats;

    function load(m) {
      events = search(maps[m], part === 2);
      pressMap(stage, m);
      wrap.innerHTML = "";
      svg = forest(maps[m], { labels: true });
      wrap.appendChild(svg);
      reset();
    }

    function reset() {
      stopPlay();
      i = 0; found = []; stats = { p: 0, f: 0, s: 0 };
      $(".over", svg).innerHTML = "";
      text.innerHTML = T.start;
      code.textContent = "trees = tree_positions(rows)";
      showStats();
      btn.step.disabled = btn.next.disabled = btn.play.disabled = false;
    }
    function showStats() { nP.textContent = stats.p; nF.textContent = stats.f; nS.textContent = stats.s; }

    /* Avance jusqu'à la prochaine paire réellement testée ; les paires écartées sont résumées. */
    function step() {
      var skips = 0, brk = false, e;
      while (i < events.length) {
        e = events[i++];
        if (e.kind === "skip") { skips++; stats.s++; continue; }
        if (e.kind === "break") { brk = true; continue; }
        break;
      }
      var note = (brk ? T.breakNote : "") + (skips ? fmt(T.skipNote, { n: skips }) : "");
      var over = "";
      found.forEach(function (f) { over += polygon(svg, corners(f), "sq faint"); });
      if (e && (e.kind === "hit" || e.kind === "miss")) {
        stats.p++;
        if (e.kind === "hit") { stats.f++; found.push(e); over += polygon(svg, corners(e), "sq"); }
        over += line(svg, e.a, e.b, "edge") + line(svg, e.b, e.c, "drop") + line(svg, e.a, e.d, "drop") +
          ring(svg, e.c, "probe " + (e.hc ? "hit" : "miss")) + ring(svg, e.d, "probe " + (e.hd ? "hit" : "miss")) +
          tag(svg, e.a, "A") + tag(svg, e.b, "B") + tag(svg, e.c, "C") + tag(svg, e.d, "D");
        var v = {
          A: pt(e.a), B: pt(e.b), C: pt(e.c) + (e.ic ? "" : T.outside), D: pt(e.d) + (e.id ? "" : T.outside),
          dr: e.dr, dc: e.dc, mdr: -e.dr,
        };
        v.which = !e.hc && !e.hd ? T.missB : !e.hc ? T.missC : T.missD;
        text.innerHTML = note + fmt(e.kind === "hit" ? T.hit : T.miss, v);
        code.textContent = "dr, dc = " + e.dr + ", " + e.dc + "   c = " + pt(e.c) + " " + (e.hc ? "in" : "not in") +
          " present   d = " + pt(e.d) + " " + (e.hd ? "in" : "not in") + " present";
      } else {
        text.innerHTML = note;
        code.textContent = "";
      }
      $(".over", svg).innerHTML = over;
      showStats();
      var last = i >= events.length;
      if (last) {
        stopPlay();
        text.innerHTML += "<br>" + fmt(T.done, { n: stats.f });
        btn.step.disabled = btn.next.disabled = btn.play.disabled = true;
      }
      return e && e.kind === "hit";
    }

    function toNext() { stopPlay(); while (i < events.length && !step()) { /* avance */ } }

    function stopPlay() {
      if (timer) clearInterval(timer);
      timer = null;
      if (btn.play) btn.play.textContent = T.play;
    }
    function togglePlay() {
      if (timer) return stopPlay();
      btn.play.textContent = T.pause;
      step();
      timer = setInterval(step, 1100);
    }

    btn.step.addEventListener("click", function () { stopPlay(); step(); });
    btn.next.addEventListener("click", toNext);
    btn.play.addEventListener("click", togglePlay);
    btn.reset.addEventListener("click", reset);
    stage.querySelectorAll("[data-m]").forEach(function (b) {
      b.addEventListener("click", function () { load(Number(b.dataset.m)); });
    });
    load(0);
  }

  /* --- Le quart de tour --------------------------------------------------- */

  function turn(root) {
    var stage = $(".stage", root);
    stage.innerHTML =
      '<div class="slider"><label for="t-k">' + T.size + '</label><input id="t-k" type="range" min="1" max="6" value="4"><output></output></div>' +
      '<div class="slider"><label for="t-dr">' + T.tilt + '</label><input id="t-dr" type="range" min="0" max="3" value="1"><output></output></div>' +
      '<div class="forest-wrap"></div><div class="equation"></div><p class="msg"></p>';
    var kIn = $("#t-k", stage), drIn = $("#t-dr", stage), outs = stage.querySelectorAll("output");
    var wrap = $(".forest-wrap", stage), eq = $(".equation", stage), msg = $(".msg", stage);
    var N = 8; // grille de 8 × 8 points

    function draw() {
      var k = Number(kIn.value);
      drIn.max = k - 1;
      if (Number(drIn.value) > k - 1) drIn.value = k - 1;
      var dr = Number(drIn.value), dc = k - dr;
      outs[0].textContent = k; outs[1].textContent = dr;
      var top = 1, left = 1;
      var a = [top, left + dr], b = [a[0] + dr, a[1] + dc], c = [b[0] + dc, b[1] - dr], d = [a[0] + dc, a[1] - dr];
      var rows = [];
      for (var r = 0; r < N; r++) rows.push(new Array(N + 1).join("."));
      wrap.innerHTML = "";
      var svg = forest(rows, { labels: true });
      wrap.appendChild(svg);
      var P = svg._P;
      var html = '<rect class="box" x="' + (left * P + P / 2) + '" y="' + (top * P + P / 2) + '" width="' + k * P + '" height="' + k * P + '"></rect>';
      // Les autres carrés de la même boîte, en pointillés.
      for (var o = 0; o < k; o++) {
        if (o === dr) continue;
        var a2 = [top, left + o], b2 = [top + o, left + k], c2 = [top + k, left + k - o], d2 = [top + k - o, left];
        html += polygon(svg, [a2, b2, c2, d2], "sq tilted");
      }
      html += polygon(svg, [a, b, c, d], "sq") + line(svg, a, b, "edge") + line(svg, b, c, "drop") + line(svg, a, d, "drop");
      [a, b, c, d].forEach(function (p, j) { html += ring(svg, p, "corner") + tag(svg, p, "ABCD"[j]); });
      $(".over", svg).innerHTML = html;
      eq.innerHTML = "A → B = (" + dr + ", " + dc + ") &nbsp;⟶&nbsp; B → C = (" + dc + ", " + -dr + ")";
      msg.innerHTML = fmt(T.turnText, { dr: dr, dc: dc, k: k });
    }
    kIn.addEventListener("input", draw);
    drIn.addEventListener("input", draw);
    draw();
  }

  /* --- Coût sur une entrée réelle ----------------------------------------- */

  function cost(root) {
    // Valeurs agrégées mesurées sur une entrée réelle (141 × 141, 1 442 arbres).
    var groups = [
      [[T.brute1, 924490, "a"], [T.pairs1, 8158, "b"], [T.result1, 355, "b"]],
      [[T.brute2, 32936190, "a"], [T.pairs2, 1038961, "b"], [T.result2, 1573, "b"]],
    ];
    $(".stage", root).innerHTML = groups.map(function (items) {
      var max = items[0][1];
      return '<div style="margin-bottom:1.2rem">' + items.map(function (it) {
        return '<div class="meter ' + it[2] + '"><div class="lbl"><span>' + it[0] + "</span><b>" + nf.format(it[1]) +
          '</b></div><div class="track"><div class="fill" style="width:' + Math.max(0.4, it[1] / max * 100) + '%"></div></div></div>';
      }).join("") + "</div>";
    }).join("");
  }

  /* --- Avec la carte du lecteur ------------------------------------------- */

  function tryIt(root) {
    var stage = $(".stage", root);
    var EX = MAPS2[5].join("\n");
    stage.innerHTML =
      '<textarea spellcheck="false" aria-label="input"></textarea>' +
      '<div class="controls"><button class="btn primary" data-a="go">' + T.compute + "</button>" +
      '<button class="btn" data-a="ex">' + T.useExample + "</button></div>" +
      '<div class="out"></div>';
    var ta = $("textarea", stage), out = $(".out", stage);
    ta.value = EX;

    function run() {
      var rows = ta.value.split(/\s+/).filter(Boolean);
      if (!rows.length) { out.innerHTML = '<p class="msg">' + T.empty + "</p>"; return; }
      for (var r = 0; r < rows.length; r++) {
        if (rows[r].length !== rows[0].length) {
          out.innerHTML = '<p class="msg err">' + fmt(T.ragged, { r: r, a: rows[r].length, b: rows[0].length }) + "</p>";
          return;
        }
        var bad = rows[r].match(/[^#.]/);
        if (bad) { out.innerHTML = '<p class="msg err">' + fmt(T.bad, { t: bad[0].replace(/[<&]/g, "") }) + "</p>"; return; }
      }
      var all = squares(rows, true), one = all.filter(aligned);
      var n = treePositions(rows).length;
      out.innerHTML =
        '<div class="equation"><span class="muted">' + T.p1 + ' · </span><span class="res">' + nf.format(one.length) + "</span></div>" +
        '<div class="equation"><span class="muted">' + T.p2 + ' · </span><span class="res">' + nf.format(all.length) + "</span></div>" +
        '<p class="msg">' + fmt(T.stats, { h: rows.length, w: rows[0].length, t: nf.format(n), p: nf.format(n * (n - 1) / 2) }) + "</p>" +
        '<div class="forest-wrap" style="margin-top:.8rem"></div>';
      var wrap = $(".forest-wrap", out);
      if (rows.length <= 200 && rows[0].length <= 200) {
        var big = rows.length > 24 || rows[0].length > 24;
        var svg = forest(rows, { big: big, pitch: big ? 8 : 24, labels: !big });
        wrap.appendChild(svg);
        // Les carrés inclinés d'abord, les carrés alignés par-dessus.
        $(".over", svg).innerHTML = all.filter(function (e) { return !aligned(e); }).map(function (e) {
          return polygon(svg, corners(e), "sq rot" + (big ? " faint" : ""));
        }).join("") + one.map(function (e) { return polygon(svg, corners(e), "sq" + (big ? " faint" : "")); }).join("");
      } else {
        wrap.innerHTML = '<p class="msg muted">' + T.tooBig + "</p>";
      }
    }

    $('[data-a="go"]', stage).addEventListener("click", run);
    $('[data-a="ex"]', stage).addEventListener("click", function () { ta.value = EX; run(); });
    run();
  }

  function each(id, fn) { var el = document.getElementById(id); if (el) fn(el); }
  each("fig-maps", function (el) { gallery(el, 1); });
  each("fig-search", function (el) { stepper(el, 1); });
  each("fig-maps2", function (el) { gallery(el, 2); });
  each("fig-turn", turn);
  each("fig-search2", function (el) { stepper(el, 2); });
  each("fig-cost", cost);
  each("fig-try", tryIt);
})();
