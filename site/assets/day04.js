/*
 * Jour 4 — figures interactives.
 *   fig-fold  : un code-barres replié en lignes de n cases ; chaque colonne est une instruction.
 *   fig-fold2 : la même figure pour le long code-barres de la partie 2.
 *   fig-stats : répartition du nombre minimal d'instructions sur une entrée réelle.
 *   fig-try   : le même algorithme appliqué à la liste du lecteur.
 */
(function () {
  "use strict";

  var lang = document.documentElement.lang === "en" ? "en" : "fr";
  var nf = new Intl.NumberFormat(lang === "fr" ? "fr-FR" : "en-US");

  var T = {
    fr: {
      barcode: "Code-barres", length: "Instructions n",
      ok: "Avec <b>{n}</b> instruction(s), chaque colonne ne contient qu'une seule couleur connue : le programme <code>{p}</code> convient{free}.",
      free: " (un <code>?</code> désigne une instruction libre : n'importe quelle couleur)",
      ko: "Avec <b>{n}</b> instruction(s), {k} colonne(s) contiennent deux couleurs connues différentes (en rouge) : impossible.",
      best: " C'est le plus petit nombre possible pour ce code-barres.",
      chipsLbl: "n essayés : vert si possible, barré sinon ; le minimum est en gras.",
      instr: "instr.", pos: "pos. {a}–{b}", pos1: "pos. {a}",
      count: "barcodes", oneOf: "{n} instruction(s)",
      compute: "Calculer", useExample: "Remettre l'exemple",
      total: "Partie 1 · total des instructions", giant: "Partie 2 · lignes mises bout à bout", codes: "{c} code(s)-barres, de longueur {a} à {b}.",
      thCode: "Code-barres", thN: "Minimum", thP: "Programme",
      bad: "Caractère inattendu : « {t} ». Seuls r, o, y, g, b, v et ? sont acceptés.",
      empty: "La liste est vide : le total vaut 0.",
      more: "… et {n} autre(s) ligne(s) non affichée(s).",
    },
    en: {
      barcode: "Barcode", length: "Instructions n",
      ok: "With <b>{n}</b> instruction(s), every column holds a single known colour: the program <code>{p}</code> works{free}.",
      free: " (a <code>?</code> marks a free instruction: any colour will do)",
      ko: "With <b>{n}</b> instruction(s), {k} column(s) hold two different known colours (in red): impossible.",
      best: " This is the smallest possible number for this barcode.",
      chipsLbl: "Values of n tried: green when possible, struck through otherwise; the minimum is in bold.",
      instr: "instr.", pos: "pos. {a}–{b}", pos1: "pos. {a}",
      count: "barcodes", oneOf: "{n} instruction(s)",
      compute: "Compute", useExample: "Restore the example",
      total: "Part 1 · total number of instructions", giant: "Part 2 · lines joined together", codes: "{c} barcode(s), of length {a} to {b}.",
      thCode: "Barcode", thN: "Minimum", thP: "Program",
      bad: "Unexpected character: “{t}”. Only r, o, y, g, b, v and ? are accepted.",
      empty: "The list is empty: the total is 0.",
      more: "… and {n} more line(s) not shown.",
    },
  }[lang];

  function fmt(s, v) { return s.replace(/\{(\w+)\}/g, function (_, k) { return v[k]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }

  var EXAMPLE = ["rgbrgbrgbr", "?rv", "o??v???y", "??bg?v??", "??b?????", "???"];
  var EXTRA = "o?v"; // le piège des voisins, discuté dans la page
  var EXAMPLE2 = ["rro??", "?g", "?g???", "??r?????", "??g?", "??", "yy?v?o", "???v", "b?g??", "?y??v?or", "????r?o", "??", "?????", "?r??v?r"];

  /* --- Même logique que solution.py -------------------------------------- */

  function instructions(code, n) {
    var program = [];
    for (var s = 0; s < n; s++) program.push("?");
    for (var i = 0; i < code.length; i++) {
      var color = code[i];
      if (color === "?") continue;
      var slot = i % n;
      if (program[slot] === "?") program[slot] = color;
      else if (program[slot] !== color) return null;
    }
    return program.join("");
  }

  function fewest(code) {
    for (var n = 1; n <= code.length; n++) if (instructions(code, n) !== null) return n;
    return 0;
  }

  /* Version détaillée pour le dessin : couleurs de chaque colonne et colonnes en conflit. */
  function columns(code, n) {
    var cols = [];
    for (var s = 0; s < n; s++) cols.push({ colors: {}, list: [] });
    for (var i = 0; i < code.length; i++) {
      if (code[i] === "?") continue;
      var col = cols[i % n];
      if (!col.colors[code[i]]) { col.colors[code[i]] = true; col.list.push(code[i]); }
    }
    return cols.map(function (c) { return { list: c.list, bad: c.list.length > 1 }; });
  }

  /* --- Dessin d'un code-barres replié en lignes de n cases ---------------- */

  var S = 34, GAP = 2;

  function cell(x, y, ch, extra) {
    var cls = ch === "?" ? "cell unk" : ch === "" ? "cell pad" : "cell wp-" + ch;
    return '<g class="' + cls + (extra ? " " + extra : "") + '"><rect x="' + x + '" y="' + y + '" width="' + S + '" height="' + S + '" rx="4"></rect>' +
      '<text x="' + (x + S / 2) + '" y="' + (y + S / 2) + '">' + ch + "</text></g>";
  }

  function fold(code, n) {
    var rows = Math.ceil(code.length / n), cols = columns(code, n);
    var left = 62, top = 16, w = left + n * (S + GAP) + 4;
    var instrY = top + rows * (S + GAP) + 14;
    var h = instrY + S + 6;
    var html = "";
    cols.forEach(function (c, s) {
      var x = left + s * (S + GAP) - 1;
      if (c.bad) html += '<rect class="col bad" x="' + x + '" y="' + (top - 2) + '" width="' + (S + 2) + '" height="' + (instrY - top + S + 4) + '" rx="5"></rect>';
      html += '<text class="label" x="' + (x + 1 + S / 2) + '" y="' + (top - 8) + '">' + s + "</text>";
    });
    for (var r = 0; r < rows; r++) {
      var y = top + r * (S + GAP);
      var a = r * n, b = Math.min(code.length, a + n) - 1;
      html += '<text class="side" x="' + (left - 8) + '" y="' + (y + S / 2) + '">' + fmt(a === b ? T.pos1 : T.pos, { a: a, b: b }) + "</text>";
      for (var s = 0; s < n; s++) {
        var i = r * n + s;
        html += cell(left + s * (S + GAP), y, i < code.length ? code[i] : "");
      }
    }
    html += '<line class="sep" x1="' + left + '" x2="' + (left + n * (S + GAP) - GAP) + '" y1="' + (instrY - 7) + '" y2="' + (instrY - 7) + '"></line>';
    html += '<text class="side" x="' + (left - 8) + '" y="' + (instrY + S / 2) + '">' + T.instr + "</text>";
    cols.forEach(function (c, s) {
      var x = left + s * (S + GAP);
      if (c.bad) html += cell(x, instrY, "✕", "instr bad").replace("cell wp-✕", "cell");
      else if (!c.list.length) html += cell(x, instrY, "?", "instr free").replace("cell unk", "cell");
      else html += cell(x, instrY, c.list[0], "instr");
    });
    var svg = '<svg class="barcode" viewBox="0 0 ' + w + " " + h + '" style="width:' + w + 'px">' + html + "</svg>";
    return { svg: svg, bad: cols.filter(function (c) { return c.bad; }).length };
  }

  /* --- Figure 1 : replier le code-barres ---------------------------------- */

  function foldFigure(root, codes, start, firstN) {
    var stage = $(".stage", root);
    stage.innerHTML =
      (codes.length > 1 ? '<div class="controls" style="margin:0 0 .8rem"><span class="muted">' + T.barcode + " :</span> " +
      codes.map(function (c, i) { return '<button class="btn" data-c="' + i + '" style="font-family:var(--font-mono)">' + c + "</button>"; }).join("") + "</div>" :
      '<p class="msg" style="margin:0 0 .8rem;font-family:var(--font-mono);word-break:break-all">' + codes[0] + "</p>") +
      '<div class="slider"><label for="f-n">' + T.length + '</label><input id="f-n" type="range" min="1" value="1"><output></output></div>' +
      '<div class="chips ns" style="margin:.3rem 0 .2rem" role="group"></div><p class="msg muted" style="margin-top:.2rem">' + T.chipsLbl + "</p>" +
      '<div class="barcode-wrap"></div><p class="msg verdict" aria-live="polite"></p>';
    var nIn = $("#f-n", stage), out = $("output", stage), chips = $(".ns", stage);
    var wrap = $(".barcode-wrap", stage), verdict = $(".verdict", stage);
    var code, best;

    function draw() {
      var n = Number(nIn.value);
      out.textContent = n;
      var f = fold(code, n);
      wrap.innerHTML = f.svg;
      var p = instructions(code, n);
      verdict.innerHTML = p === null ? fmt(T.ko, { n: n, k: f.bad }) :
        fmt(T.ok, { n: n, p: p, free: p.indexOf("?") >= 0 ? T.free : "" }) + (n === best ? T.best : "");
      chips.querySelectorAll(".chip").forEach(function (ch) { ch.classList.toggle("current", Number(ch.dataset.n) === n); });
    }

    function load(i) {
      code = codes[i];
      best = fewest(code);
      stage.querySelectorAll("[data-c]").forEach(function (b) {
        var on = Number(b.dataset.c) === i;
        b.classList.toggle("primary", on); b.setAttribute("aria-pressed", on);
      });
      nIn.max = code.length;
      nIn.value = Math.min(code.length, firstN(i));
      var html = "";
      for (var n = 1; n <= code.length; n++) {
        var ok = instructions(code, n) !== null;
        html += '<button class="chip btnlike ' + (ok ? "ok" : "ko") + (n === best ? " best" : "") + '" data-n="' + n + '">' + n + "</button>";
      }
      chips.innerHTML = html;
      chips.querySelectorAll(".chip").forEach(function (ch) {
        ch.addEventListener("click", function () { nIn.value = ch.dataset.n; draw(); });
      });
      draw();
    }

    nIn.addEventListener("input", draw);
    stage.querySelectorAll("[data-c]").forEach(function (b) {
      b.addEventListener("click", function () { load(Number(b.dataset.c)); });
    });
    load(start);
  }

  /* --- Figure : répartition sur une entrée réelle ------------------------- */

  function stats(root) {
    // Valeurs agrégées mesurées sur une entrée réelle (4 021 codes-barres de 2 à 8 couleurs).
    var counts = [2224, 677, 530, 323, 162, 60, 30, 15];
    var max = counts[0];
    $(".stage", root).innerHTML = counts.map(function (c, i) {
      return '<div class="meter b"><div class="lbl"><span>' + fmt(T.oneOf, { n: i + 1 }) + "</span><b>" + nf.format(c) +
        '</b></div><div class="track"><div class="fill" style="width:' + Math.max(0.6, c / max * 100) + '%"></div></div></div>';
    }).join("");
  }

  /* --- Avec la liste du lecteur ------------------------------------------- */

  function tryIt(root) {
    var stage = $(".stage", root);
    var EX = EXAMPLE.join("\n");
    stage.innerHTML =
      '<textarea spellcheck="false" aria-label="input"></textarea>' +
      '<div class="controls"><button class="btn primary" data-a="go">' + T.compute + "</button>" +
      '<button class="btn" data-a="ex">' + T.useExample + "</button></div>" +
      '<div class="out"></div>';
    var ta = $("textarea", stage), out = $(".out", stage);
    ta.value = EX;

    function run() {
      var codes = ta.value.split(/\s+/).filter(Boolean);
      if (!codes.length) { out.innerHTML = '<p class="msg">' + T.empty + "</p>"; return; }
      for (var k = 0; k < codes.length; k++) {
        var bad = codes[k].match(/[^roygbv?]/);
        if (bad) { out.innerHTML = '<p class="msg err">' + fmt(T.bad, { t: bad[0].replace(/[<&]/g, "") }) + "</p>"; return; }
      }
      var giant = fewest(codes.join(""));
      var total = 0, lo = Infinity, hi = 0, rows = "";
      codes.forEach(function (c, k) {
        var n = fewest(c);
        total += n; lo = Math.min(lo, c.length); hi = Math.max(hi, c.length);
        if (k < 50) rows += "<tr><td>" + c + '</td><td class="n">' + n + "</td><td>" + instructions(c, n) + "</td></tr>";
      });
      out.innerHTML =
        '<div class="equation"><span class="muted">' + T.total + ' · </span><span class="res">' + nf.format(total) + "</span></div>" +
        '<div class="equation"><span class="muted">' + T.giant + ' · </span><span class="res">' + nf.format(giant) + "</span></div>" +
        '<p class="msg">' + fmt(T.codes, { c: nf.format(codes.length), a: lo, b: hi }) + "</p>" +
        '<div style="overflow-x:auto"><table class="codes"><thead><tr><th>' + T.thCode + '</th><th style="text-align:right">' + T.thN +
        "</th><th>" + T.thP + "</th></tr></thead><tbody>" + rows + "</tbody></table></div>" +
        (codes.length > 50 ? '<p class="msg muted">' + fmt(T.more, { n: nf.format(codes.length - 50) }) + "</p>" : "");
    }

    $('[data-a="go"]', stage).addEventListener("click", run);
    $('[data-a="ex"]', stage).addEventListener("click", function () { ta.value = EX; run(); });
    run();
  }

  function each(id, fn) { var el = document.getElementById(id); if (el) fn(el); }
  each("fig-fold", function (el) {
    foldFigure(el, EXAMPLE.concat([EXTRA]), 2, function (i) { return i === 0 ? 3 : i === 2 ? 4 : 1; });
  });
  each("fig-fold2", function (el) {
    foldFigure(el, [EXAMPLE2.join("")], 0, function () { return 12; });
  });
  each("fig-stats", stats);
  each("fig-try", tryIt);
})();
