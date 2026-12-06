/*
 * Jour 5 — figures interactives.
 *   fig-oven   : le micro-ondes de l'exemple ; on appuie soi-même sur au plus trois boutons.
 *   fig-layers : l'exploration appui par appui, avec les valeurs déjà vues écartées.
 *   fig-map    : partie 2, les 10 000 nombres de l'écran, atteints appui après appui.
 *   fig-try    : le même algorithme appliqué aux boutons du lecteur.
 * Les valeurs sont des BigInt : avec beaucoup d'appuis, elles dépassent vite 2^53.
 */
(function () {
  "use strict";

  var lang = document.documentElement.lang === "en" ? "en" : "fr";
  var nf = new Intl.NumberFormat(lang === "fr" ? "fr-FR" : "en-US");

  var T = {
    fr: {
      screen: "Écran", pressed: "Appuis : {s}", none: "aucun", left: "({n} restant(s))", full: "(plus d'appui possible)",
      clear: "Remettre à 0", found: "Nombres de la liste de l'énoncé déjà obtenus : <b>{k}</b> sur {n}.",
      allFound: " Vous les avez tous trouvés.",
      presses: "Appuis au plus", col: "{k} appui(s)", newv: "nouvelles", dup: "déjà vues",
      seq: "Séquences de {k} appui(s) : <b>{s}</b> · calculs effectués : <b>{c}</b> · valeurs nouvelles : <b>{n}</b>",
      total: "Au total : <b>{v}</b> valeurs distinctes, pour <b>{s}</b> séquences possibles.",
      pick: "Cliquez sur une valeur pour voir une séquence qui l'obtient.",
      path: "<b>{v}</b> s'obtient avec {p}.", path0: "<b>0</b> est affiché au départ, sans appui.",
      compute: "Calculer", useExample: "Remettre l'exemple", sum: "Somme des valeurs atteignables",
      count: "{v} valeur(s) distincte(s) avec au plus {p} appui(s), {b} bouton(s).",
      list: "Les {n} plus petites :", bad: "Texte non reconnu : « {t} ».", zero: "Division par zéro : « {t} ».",
      tooMany: "Arrêt après {p} appui(s) : plus de {m} valeurs à explorer. Réduisez le nombre d'appuis.",
      part2: "Partie 2 : écran de quatre chiffres, appuis illimités",
      count2: "{v} valeur(s) distincte(s) sur 10 000, atteintes en {p} appui(s) au plus, avec {b} bouton(s).",
      mapPresses: "Appuis", mapNew: "atteints au dernier appui", mapOld: "atteints avant", mapNever: "jamais atteints",
      mapStat: "Après {p} appui(s) : <b>{v}</b> nombres atteints sur 10 000, dont <b>{n}</b> nouveaux.",
      mapEnd: " Un appui de plus n'apporte rien : l'exploration est terminée.",
      mapHover: "<b>{v}</b> : {w}", mapAt: "atteint en {k} appui(s), par exemple {p}", mapNo: "jamais atteint",
      mapNoYet: "pas encore atteint",
      layerLbl: "{k} appui(s)",
    },
    en: {
      screen: "Screen", pressed: "Presses: {s}", none: "none", left: "({n} left)", full: "(no press left)",
      clear: "Reset to 0", found: "Numbers of the statement's list obtained so far: <b>{k}</b> of {n}.",
      allFound: " You have found them all.",
      presses: "At most presses", col: "{k} press(es)", newv: "new", dup: "already seen",
      seq: "Sequences of {k} press(es): <b>{s}</b> · computations: <b>{c}</b> · new values: <b>{n}</b>",
      total: "In all: <b>{v}</b> distinct values, for <b>{s}</b> possible sequences.",
      pick: "Click a value to see a sequence that produces it.",
      path: "<b>{v}</b> is obtained with {p}.", path0: "<b>0</b> is displayed at the start, with no press.",
      compute: "Compute", useExample: "Restore the example", sum: "Sum of the reachable values",
      count: "{v} distinct value(s) with at most {p} press(es), {b} button(s).",
      list: "The {n} smallest:", bad: "Unrecognised text: “{t}”.", zero: "Division by zero: “{t}”.",
      tooMany: "Stopped after {p} press(es): more than {m} values to explore. Lower the number of presses.",
      part2: "Part 2: four-digit screen, any number of presses",
      count2: "{v} distinct value(s) out of 10,000, reached in at most {p} press(es), with {b} button(s).",
      mapPresses: "Presses", mapNew: "reached at the last press", mapOld: "reached earlier", mapNever: "never reached",
      mapStat: "After {p} press(es): <b>{v}</b> numbers reached out of 10,000, <b>{n}</b> of them new.",
      mapEnd: " One more press brings nothing: the exploration is over.",
      mapHover: "<b>{v}</b>: {w}", mapAt: "reached in {k} press(es), for instance {p}", mapNo: "never reached",
      mapNoYet: "not reached yet",
      layerLbl: "{k} press(es)",
    },
  }[lang];

  function fmt(s, v) { return s.replace(/\{(\w+)\}/g, function (_, k) { return v[k]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function esc(s) { return String(s).replace(/[<&>]/g, function (c) { return { "<": "&lt;", "&": "&amp;", ">": "&gt;" }[c]; }); }

  var EXAMPLE = "[9] [*9] [/2] [1->9] [oct] [bksp]";
  var STATEMENT = [0, 1, 2, 4, 5, 8, 9, 11, 13, 36, 40, 49, 81, 89, 99, 119, 121, 143, 729, 819, 891, 999];

  /* --- Même logique que solution.py -------------------------------------- */

  var BUTTON = /\[(?:(\d+)|\*(\d+)|\/(\d+)|(\d+)->(\d+)|(oct)|(bksp))\]/g;

  function button(m) {
    if (m[1] !== undefined) { var d = m[1]; return function (v) { return v ? BigInt(String(v) + d) : BigInt(d); }; }
    if (m[2] !== undefined) { var f = BigInt(m[2]); return function (v) { return v * f; }; }
    if (m[3] !== undefined) {
      var q = BigInt(m[3]);
      if (!q) throw { msg: T.zero, t: m[0] };
      return function (v) { return v / q; }; // division entière : arrondi vers le bas pour v ≥ 0
    }
    if (m[4] !== undefined) { var a = m[4], b = m[5]; return function (v) { return BigInt(String(v).split(a).join(b)); }; }
    if (m[6] !== undefined) return function (v) { return BigInt(v.toString(8)); };
    return function (v) { return v / 10n; };
  }

  function parse(text) {
    var buttons = [], pos = 0, m;
    BUTTON.lastIndex = 0;
    while ((m = BUTTON.exec(text))) {
      var gap = text.slice(pos, m.index).trim();
      if (gap) throw { msg: T.bad, t: gap };
      pos = BUTTON.lastIndex;
      buttons.push({ label: m[0], press: button(m) });
    }
    var rest = text.slice(pos).trim();
    if (rest) throw { msg: T.bad, t: rest };
    return buttons;
  }

  /* Exploration appui par appui. Garde, pour chaque valeur, l'appui qui l'a
   * atteinte en premier, afin de pouvoir reconstituer une séquence. */
  function explore(buttons, presses, limit, largest) {
    var from = new Map([[0n, null]]);
    var frontier = [0n], layers = [{ values: [0n], computed: 0, dup: 0 }];
    for (var k = 1; k <= presses && frontier.length; k++) {
      if (limit && frontier.length * buttons.length > limit) return { from: from, layers: layers, stopped: k - 1 };
      var next = [], computed = 0, dup = 0;
      frontier.forEach(function (v) {
        buttons.forEach(function (b) {
          var w = b.press(v);
          computed++;
          if (largest !== undefined && w > largest) return; // l'écran refuse : le bouton ne fait rien
          if (from.has(w)) { dup++; return; }
          from.set(w, [v, b.label]);
          next.push(w);
        });
      });
      next.sort(function (a, b) { return a < b ? -1 : a > b ? 1 : 0; });
      if (!next.length && presses === Infinity) break;
      layers.push({ values: next, computed: computed, dup: dup });
      frontier = next;
    }
    return { from: from, layers: layers };
  }

  function pathTo(from, v) {
    var steps = [];
    while (from.get(v)) { steps.unshift(from.get(v)[1]); v = from.get(v)[0]; }
    return steps;
  }

  function sequences(b, k) { var s = 1n; for (var i = 0; i < k; i++) s *= BigInt(b); return s; }
  function big(n) { return nf.format(n); }

  /* --- Figure 1 : le micro-ondes ------------------------------------------ */

  function oven(root) {
    var stage = $(".stage", root), buttons = parse(EXAMPLE);
    stage.innerHTML =
      '<div class="oven"><div class="oven-screen" aria-live="polite"><span class="lbl">' + T.screen + '</span><output>0</output></div>' +
      '<div class="controls oven-keys" style="margin-top:.6rem">' +
      buttons.map(function (b, i) { return '<button class="btn" data-b="' + i + '">' + b.label + "</button>"; }).join("") +
      '</div><p class="msg seqline"></p><div class="controls" style="margin-top:.4rem"><button class="btn" data-a="clear">' + T.clear + "</button></div></div>" +
      '<div class="chips targets" style="margin-top:1rem"></div><p class="msg foundline"></p>';
    var out = $("output", stage), seqline = $(".seqline", stage), targets = $(".targets", stage), foundline = $(".foundline", stage);
    var value = 0n, seq = [], found = new Set(["0"]);

    function draw() {
      out.textContent = value.toString();
      seqline.innerHTML = fmt(T.pressed, { s: seq.length ? "<code>" + seq.join("") + "</code>" : T.none }) + " " +
        (seq.length < 3 ? fmt(T.left, { n: 3 - seq.length }) : T.full);
      stage.querySelectorAll("[data-b]").forEach(function (b) { b.disabled = seq.length >= 3; });
      targets.innerHTML = STATEMENT.map(function (n) {
        var on = found.has(String(n));
        return '<span class="chip' + (on ? " hit" : "") + (String(n) === value.toString() ? " current" : "") + '">' + n + "</span>";
      }).join("");
      foundline.innerHTML = fmt(T.found, { k: found.size, n: STATEMENT.length }) + (found.size === STATEMENT.length ? T.allFound : "");
    }

    stage.querySelectorAll("[data-b]").forEach(function (el) {
      el.addEventListener("click", function () {
        var b = buttons[Number(el.dataset.b)];
        value = b.press(value);
        seq.push(b.label);
        found.add(value.toString());
        draw();
      });
    });
    $('[data-a="clear"]', stage).addEventListener("click", function () { value = 0n; seq = []; draw(); });
    draw();
  }

  /* --- Figure 2 : l'exploration appui par appui --------------------------- */

  function layers(root) {
    var stage = $(".stage", root), buttons = parse(EXAMPLE);
    stage.innerHTML =
      '<div class="slider"><label for="l-p">' + T.presses + '</label><input id="l-p" type="range" min="0" max="4" value="3"><output></output></div>' +
      '<div class="layers"></div><p class="msg path" aria-live="polite">' + T.pick + '</p><div class="layer-stats"></div>';
    var pIn = $("#l-p", stage), out = $("output", stage), grid = $(".layers", stage);
    var path = $(".path", stage), statsEl = $(".layer-stats", stage), res;

    function draw() {
      var p = Number(pIn.value);
      out.textContent = p;
      res = explore(buttons, p);
      grid.innerHTML = res.layers.map(function (l, k) {
        return '<div class="layer"><div class="head">' + fmt(T.col, { k: k }) + "</div>" +
          '<div class="sub">' + l.values.length + " " + T.newv + (k ? " · " + l.dup + " " + T.dup : "") + "</div>" +
          '<div class="chips">' + l.values.map(function (v) {
            return '<button class="chip btnlike" data-v="' + v + '">' + v + "</button>";
          }).join("") + "</div></div>";
      }).join("");
      var seqTotal = 0n, rows = "";
      res.layers.forEach(function (l, k) {
        seqTotal += sequences(buttons.length, k);
        if (k) rows += '<p class="msg">' + fmt(T.seq, { k: k, s: big(sequences(buttons.length, k)), c: l.computed, n: l.values.length }) + "</p>";
      });
      statsEl.innerHTML = rows + '<p class="msg">' + fmt(T.total, { v: res.from.size, s: big(seqTotal) }) + "</p>";
      grid.querySelectorAll("[data-v]").forEach(function (el) {
        el.addEventListener("click", function () {
          var v = BigInt(el.dataset.v), steps = pathTo(res.from, v);
          grid.querySelectorAll(".chip").forEach(function (c) { c.classList.toggle("current", c === el); });
          path.innerHTML = steps.length ? fmt(T.path, { v: v, p: "<code>" + steps.join("") + "</code>" }) : T.path0;
        });
      });
      path.innerHTML = T.pick;
    }

    pIn.addEventListener("input", draw);
    draw();
  }

  /* --- Figure : partie 2, la carte des 10 000 nombres -------------------- */

  function map(root) {
    var stage = $(".stage", root), buttons = parse(EXAMPLE);
    var res = explore(buttons, Infinity, 0, 9999n), last = res.layers.length - 1;
    var layerOf = new Int16Array(10000).fill(-1);
    res.layers.forEach(function (l, k) { l.values.forEach(function (v) { layerOf[Number(v)] = k; }); });
    stage.innerHTML =
      '<div class="slider"><label for="m-p">' + T.mapPresses + '</label><input id="m-p" type="range" min="0" max="' + (last + 1) + '" value="5"><output></output></div>' +
      '<div class="map-wrap"><canvas width="500" height="500" aria-hidden="true"></canvas></div>' +
      '<div class="legend"><span><i class="sw new"></i>' + T.mapNew + '</span><span><i class="sw old"></i>' + T.mapOld + '</span><span><i class="sw never"></i>' + T.mapNever + "</span></div>" +
      '<p class="msg stat" aria-live="polite"></p><p class="msg hover muted">&nbsp;</p>';
    var pIn = $("#m-p", stage), out = $("output", stage), canvas = $("canvas", stage), ctx = canvas.getContext("2d");
    var stat = $(".stat", stage), hover = $(".hover", stage);
    var css = getComputedStyle(document.documentElement);
    function col(name) { return css.getPropertyValue(name).trim(); }

    function draw() {
      var p = Number(pIn.value), reached = 0, fresh = 0;
      out.textContent = p;
      var cNew = col("--hl"), cOld = col("--accent"), cNever = col("--surface-2");
      for (var v = 0; v < 10000; v++) {
        var k = layerOf[v];
        ctx.fillStyle = k < 0 || k > p ? cNever : k === p ? cNew : cOld;
        if (k >= 0 && k <= p) { reached++; if (k === p) fresh++; }
        ctx.fillRect((v % 100) * 5, Math.floor(v / 100) * 5, 4.5, 4.5);
      }
      stat.innerHTML = fmt(T.mapStat, { p: p, v: nf.format(reached), n: nf.format(fresh) }) + (p > last ? T.mapEnd : "");
    }

    canvas.addEventListener("mousemove", function (e) {
      var r = canvas.getBoundingClientRect();
      var x = Math.floor((e.clientX - r.left) / r.width * 100), y = Math.floor((e.clientY - r.top) / r.height * 100);
      if (x < 0 || y < 0 || x > 99 || y > 99) return;
      var v = y * 100 + x, k = layerOf[v];
      var w = k < 0 ? T.mapNo : k > Number(pIn.value) ? T.mapNoYet :
        fmt(T.mapAt, { k: k, p: "<code>" + (pathTo(res.from, BigInt(v)).join("") || "—") + "</code>" });
      hover.innerHTML = fmt(T.mapHover, { v: v, w: w });
    });
    pIn.addEventListener("input", draw);
    // Les couleurs viennent des variables CSS : on redessine quand le thème change.
    new MutationObserver(draw).observe(document.documentElement, { attributes: true });
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", draw);
    draw();
  }

  /* --- Avec les boutons du lecteur ---------------------------------------- */

  function tryIt(root) {
    var stage = $(".stage", root), LIMIT = 2000000;
    stage.innerHTML =
      '<textarea spellcheck="false" aria-label="input" style="min-height:4rem"></textarea>' +
      '<div class="slider"><label for="t-p">' + T.presses + '</label><input id="t-p" type="range" min="0" max="8" value="3"><output></output></div>' +
      '<label class="toggle"><input type="checkbox" id="t-2"> ' + T.part2 + "</label>" +
      '<div class="controls"><button class="btn primary" data-a="go">' + T.compute + "</button>" +
      '<button class="btn" data-a="ex">' + T.useExample + "</button></div>" +
      '<div class="out"></div>';
    var ta = $("textarea", stage), pIn = $("#t-p", stage), pOut = $("output", stage), out = $(".out", stage), two = $("#t-2", stage);
    ta.value = EXAMPLE;

    function run() {
      var p = two.checked ? Infinity : Number(pIn.value), buttons;
      pIn.disabled = two.checked;
      pOut.textContent = two.checked ? "∞" : p;
      try { buttons = parse(ta.value); } catch (e) {
        out.innerHTML = '<p class="msg err">' + fmt(e.msg, { t: esc(e.t) }) + "</p>"; return;
      }
      var res = explore(buttons, p, LIMIT, two.checked ? 9999n : undefined);
      if (res.stopped !== undefined) {
        out.innerHTML = '<p class="msg err">' + fmt(T.tooMany, { p: res.stopped, m: big(LIMIT) }) + "</p>"; return;
      }
      var all = Array.from(res.from.keys()).sort(function (a, b) { return a < b ? -1 : a > b ? 1 : 0; });
      var sum = all.reduce(function (s, v) { return s + v; }, 0n), shown = all.slice(0, 60);
      out.innerHTML =
        '<div class="equation"><span class="muted">' + T.sum + ' · </span><span class="res">' + big(sum) + "</span></div>" +
        '<p class="msg">' + (two.checked ? fmt(T.count2, { v: big(all.length), p: res.layers.length - 1, b: buttons.length }) :
          fmt(T.count, { v: big(all.length), p: p, b: buttons.length })) + "</p>" +
        '<p class="msg muted">' + fmt(T.list, { n: shown.length }) + "</p>" +
        '<div class="chips" style="margin-top:.4rem">' + shown.map(function (v) {
          return '<span class="chip" title="' + esc(pathTo(res.from, v).join("")) + '">' + v + "</span>";
        }).join("") + "</div>";
    }

    pIn.addEventListener("input", run);
    two.addEventListener("change", run);
    $('[data-a="go"]', stage).addEventListener("click", run);
    $('[data-a="ex"]', stage).addEventListener("click", function () { ta.value = EXAMPLE; run(); });
    run();
  }

  function each(id, fn) { var el = document.getElementById(id); if (el) fn(el); }
  each("fig-oven", oven);
  each("fig-layers", layers);
  each("fig-map", map);
  each("fig-try", tryIt);
})();
