/*
 * Jour 8 — figures interactives.
 *   fig-steps : la graine de l'exemple allongée étape par étape.
 *   fig-trace : remonter une lettre de la chaîne finale jusqu'à la graine.
 *   fig-far   : partie 2, le chemin de chaque lettre d'un mot de passe très lointain.
 *   fig-try   : le même algorithme appliqué aux paramètres du lecteur.
 */
(function () {
  "use strict";

  var lang = document.documentElement.lang === "en" ? "en" : "fr";
  var nf = new Intl.NumberFormat(lang === "fr" ? "fr-FR" : "en-US");

  var T = {
    fr: {
      step: "Étape", prev: "◀ Précédente", next: "Suivante ▶", reset: "Graine",
      showPwd: "Montrer le mot de passe (lettres {a} à {b})",
      seed: "Étape 0 : la graine <code>{s}</code>, {n} lettres. Aucune étape n'a encore été appliquée.",
      did: "Étape {n} : {what} recopiée{pl} à l'envers à la fin. La chaîne passe de {a} à {b} lettres.",
      one: "la lettre de la position 1 (<code>{src}</code>) est",
      many: "les {n} lettres des positions {from} à {to} (<code>{src}</code>) sont",
      pwdOk: " Elle contient maintenant la lettre {b} : le mot de passe <code>{p}</code> peut être lu.",
      pwdNo: " Il faut atteindre au moins {b} lettres pour lire le mot de passe.",
      legend: ["lettres lues", "lettres ajoutées", "mot de passe"],
      position: "Position",
      chain: "Chemin",
      seedLetter: "La position {p} fait partie de la graine : la lettre <code>{c}</code> n'a pas d'ancêtre.",
      traced: "La lettre <code>{c}</code> de la position {p} remonte à la position {o} de la graine, en {k} copie(s).",
      hop: "{p} (étape {n}, ajout n° {j})",
      thPos: "Position", thLetter: "Lettre", thPath: "Chemin jusqu'à la graine (positions)", thStep: "Ajoutée à l'étape",
      part1: "Partie 1", part2: "Partie 2 · départ + 100 000 000 000 000",
      tooFar: "Position trop grande pour être calculée exactement dans le navigateur (au-delà de 2<sup>53</sup>).",
      seedHop: "{p} (graine)",
      legendTrace: ["lettre choisie", "ancêtres", "origine dans la graine"],
      compute: "Calculer", useExample: "Remettre l'exemple",
      password: "Mot de passe", stepsLbl: "{k} étape(s), chaîne finale de {L} lettres.",
      bad: "Entrée non reconnue : il faut les trois lignes « Seed: », « Password start: » et « Password length: ».",
      badStart: "Le mot de passe doit commencer à la lettre 1 ou plus loin.",
      tooShort: "L'étape {n} doit lire {need} lettres, mais la chaîne n'en a que {have} : une graine d'une seule lettre ne suffit pas.",
      tooBig: "Plus de {m} lettres à construire : le calcul est refusé pour ne pas bloquer le navigateur.",
      origins: "Origine de chaque lettre dans la graine",
    },
    en: {
      step: "Step", prev: "◀ Previous", next: "Next ▶", reset: "Seed",
      showPwd: "Show the password (letters {a} to {b})",
      seed: "Step 0: the seed <code>{s}</code>, {n} letters. No step has been applied yet.",
      did: "Step {n}: {what} copied to the end in reverse order. The string grows from {a} to {b} letters.",
      one: "the letter at position 1 (<code>{src}</code>) is",
      many: "the {n} letters at positions {from} to {to} (<code>{src}</code>) are",
      pwdOk: " It now holds letter {b}: the password <code>{p}</code> can be read.",
      pwdNo: " The string must reach at least {b} letters before the password can be read.",
      legend: ["letters read", "letters added", "password"],
      position: "Position",
      chain: "Path",
      seedLetter: "Position {p} belongs to the seed: the letter <code>{c}</code> has no ancestor.",
      traced: "The letter <code>{c}</code> at position {p} goes back to position {o} of the seed, through {k} copy(ies).",
      hop: "{p} (step {n}, addition no. {j})",
      thPos: "Position", thLetter: "Letter", thPath: "Path back to the seed (positions)", thStep: "Added at step",
      part1: "Part 1", part2: "Part 2 · start + 100,000,000,000,000",
      tooFar: "Position too large to be computed exactly in the browser (beyond 2<sup>53</sup>).",
      seedHop: "{p} (seed)",
      legendTrace: ["chosen letter", "ancestors", "origin in the seed"],
      compute: "Compute", useExample: "Restore the example",
      password: "Password", stepsLbl: "{k} step(s), final string of {L} letters.",
      bad: "Input not recognised: the three lines “Seed:”, “Password start:” and “Password length:” are needed.",
      badStart: "The password must start at letter 1 or later.",
      tooShort: "Step {n} must read {need} letters, but the string only has {have}: a one-letter seed is not enough.",
      tooBig: "More than {m} letters to build: the computation is refused so as not to freeze the browser.",
      origins: "Origin of each letter in the seed",
    },
  }[lang];

  function fmt(s, v) { return s.replace(/\{(\w+)\}/g, function (_, k) { return v[k]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }

  var SEED = "abcde", START = 60, LENGTH = 8;
  var EXAMPLE = "Seed: abcde\nPassword start: 60\nPassword length: 8";
  var LIMIT = 2000000;
  var OFFSET = 100000000000000; // partie 2 (exact en JavaScript : < 2^53)

  /* --- Même logique que solution.py -------------------------------------- */

  // Renvoie les lettres (tableau) et le nombre d'étapes appliquées, ou lève une erreur.
  function extend(seed, size) {
    var letters = seed.split(""), step = 0;
    while (letters.length < size) {
      step += 1;
      if (letters.length < 2 * step - 1) {
        var e = new Error("short"); e.step = step; e.have = letters.length; throw e;
      }
      var block = letters.slice(step - 1, 2 * step - 1).reverse();
      for (var i = 0; i < block.length; i++) letters.push(block[i]);
    }
    return { letters: letters, steps: step };
  }

  // Les états successifs de l'exemple : states[k] = chaîne après k étapes.
  function states(seed, steps) {
    var out = [seed], letters = seed.split("");
    for (var n = 1; n <= steps; n++) {
      var block = letters.slice(n - 1, 2 * n - 1).reverse();
      letters = letters.concat(block);
      out.push(letters.join(""));
    }
    return out;
  }

  // Longueur après k étapes : s + k(k + 1)/2.
  function lengthAfter(s, k) { return s + k * (k + 1) / 2; }

  // Étape qui a ajouté la position p (comme step_of dans solution.py).
  function stepOf(s, p) {
    var m = p - s, n = Math.floor((Math.sqrt(8 * m + 1) - 1) / 2);
    while (n * (n + 1) / 2 > m) n--;          // corrige un éventuel arrondi
    while ((n + 1) * (n + 2) / 2 <= m) n++;
    return n * (n + 1) / 2 === m ? n : n + 1;
  }

  // Chemin d'une position (comptée à partir de 1) jusqu'à la graine.
  function trace(s, p) {
    var hops = [];
    while (p > s) {
      var n = stepOf(s, p);
      var j = p - lengthAfter(s, n - 1);  // p est la j-ième lettre ajoutée par l'étape n
      hops.push({ p: p, n: n, j: j });
      p = 2 * n - j;                      // elle copie la lettre de la position 2n − j
    }
    hops.push({ p: p, n: 0, j: 0 });
    return hops;
  }

  /* --- Dessin d'une chaîne en lignes de cases ----------------------------- */

  var S = 26, GAP = 3, ROWH = 46;

  function perRow(stage) {
    var w = stage.clientWidth || 600;
    return Math.max(10, Math.min(25, Math.floor((w - 8) / (S + GAP))));
  }

  // marks : position -> { cls: "...", tag: "..." }
  function ribbon(text, cols, marks, clickable) {
    var rows = Math.ceil(text.length / cols);
    var w = cols * (S + GAP) + 4, h = rows * ROWH + 4, html = "";
    for (var i = 0; i < text.length; i++) {
      var p = i + 1, x = 2 + (i % cols) * (S + GAP), y = 14 + Math.floor(i / cols) * ROWH;
      var m = marks[p] || {};
      html += '<g class="cell ' + (m.cls || "") + '"' + (clickable ? ' data-p="' + p + '"' : "") + ">" +
        '<text class="pos" x="' + (x + S / 2) + '" y="' + (y - 5) + '">' + p + "</text>" +
        '<rect x="' + x + '" y="' + y + '" width="' + S + '" height="' + S + '" rx="4"></rect>' +
        '<text class="ch" x="' + (x + S / 2) + '" y="' + (y + S / 2) + '">' + text[i] + "</text>" +
        (m.tag ? '<text class="tag" x="' + (x + S / 2) + '" y="' + (y + S + 9) + '">' + m.tag + "</text>" : "") +
        "</g>";
    }
    return '<svg class="word" viewBox="0 0 ' + w + " " + h + '" style="max-width:' + w + 'px">' + html + "</svg>";
  }

  function legend(items, classes) {
    return '<div class="legend">' + items.map(function (t, i) {
      return '<span><span class="sw ' + classes[i] + '"></span>' + t + "</span>";
    }).join("") + "</div>";
  }

  /* --- Figure 1 : les étapes de l'exemple --------------------------------- */

  function stepsFigure(root) {
    var stage = $(".stage", root);
    var all = states(SEED, 11), last = all.length - 1;
    var end = START - 1 + LENGTH;
    stage.innerHTML =
      '<div class="slider"><label for="s-k">' + T.step + '</label><input id="s-k" type="range" min="0" max="' + last + '" value="1"><output></output></div>' +
      '<div class="controls" style="margin-top:.2rem"><button class="btn" data-a="reset">' + T.reset + '</button>' +
      '<button class="btn" data-a="prev">' + T.prev + '</button><button class="btn primary" data-a="next">' + T.next + "</button>" +
      '<label class="toggle"><input type="checkbox" class="pwd"> ' + fmt(T.showPwd, { a: START, b: end }) + "</label></div>" +
      '<div class="word-wrap"></div>' + legend(T.legend, ["read", "added", "pwd"]) +
      '<p class="msg verdict" aria-live="polite"></p>';
    var kIn = $("#s-k", stage), out = $("output", stage), wrap = $(".word-wrap", stage);
    var verdict = $(".verdict", stage), pwd = $(".pwd", stage);

    function draw() {
      var k = Number(kIn.value), text = all[k], marks = {};
      out.textContent = k;
      if (k > 0) {
        var before = all[k - 1].length;
        for (var i = 0; i < k; i++) {
          marks[k + i] = { cls: "read", tag: i + 1 };       // i-ème lettre lue…
          marks[before + k - i] = { cls: "added", tag: i + 1 }; // …recopiée à l'envers
        }
      }
      if (pwd.checked) for (var p = START; p <= Math.min(end, text.length); p++) {
        marks[p] = { cls: ((marks[p] || {}).cls || "") + " pwd", tag: (marks[p] || {}).tag };
      }
      wrap.innerHTML = ribbon(text, perRow(stage), marks, false);
      var msg;
      if (k === 0) msg = fmt(T.seed, { s: SEED, n: SEED.length });
      else {
        var src = all[k - 1].slice(k - 1, 2 * k - 1);
        msg = fmt(T.did, {
          n: k, what: k === 1 ? fmt(T.one, { src: src }) : fmt(T.many, { n: k, from: k, to: 2 * k - 1, src: src }),
          pl: k === 1 || lang === "en" ? "" : "s", a: all[k - 1].length, b: text.length,
        });
      }
      msg += text.length >= end ? fmt(T.pwdOk, { b: end, p: text.slice(START - 1, end) }) : fmt(T.pwdNo, { b: end });
      verdict.innerHTML = msg;
      $('[data-a="prev"]', stage).disabled = k === 0;
      $('[data-a="next"]', stage).disabled = k === last;
    }

    function go(k) { kIn.value = Math.max(0, Math.min(last, k)); draw(); }
    kIn.addEventListener("input", draw);
    pwd.addEventListener("change", draw);
    $('[data-a="prev"]', stage).addEventListener("click", function () { go(Number(kIn.value) - 1); });
    $('[data-a="next"]', stage).addEventListener("click", function () { go(Number(kIn.value) + 1); });
    $('[data-a="reset"]', stage).addEventListener("click", function () { go(0); });
    window.addEventListener("resize", draw);
    draw();
  }

  /* --- Figure 2 : remonter une lettre jusqu'à la graine ------------------- */

  function traceFigure(root) {
    var stage = $(".stage", root);
    var text = states(SEED, 11)[11];
    stage.innerHTML =
      '<div class="slider"><label for="t-p">' + T.position + '</label><input id="t-p" type="range" min="1" max="' + text.length + '" value="' + START + '"><output></output></div>' +
      '<div class="word-wrap"></div>' + legend(T.legendTrace, ["chosen", "anc", "origin"]) +
      '<p class="msg verdict" aria-live="polite"></p><div class="stack hops"></div>';
    var pIn = $("#t-p", stage), out = $("output", stage), wrap = $(".word-wrap", stage);
    var verdict = $(".verdict", stage), hopsEl = $(".hops", stage);

    function draw() {
      var p = Number(pIn.value), hops = trace(SEED.length, p), marks = {};
      out.textContent = p;
      hops.forEach(function (h, i) {
        marks[h.p] = { cls: i === 0 ? "chosen" : h.n === 0 ? "origin" : "anc", tag: i === 0 ? "" : "↑" + i };
      });
      if (hops.length === 1) marks[p] = { cls: "chosen origin" };
      wrap.innerHTML = ribbon(text, perRow(stage), marks, true);
      wrap.querySelectorAll("[data-p]").forEach(function (g) {
        g.addEventListener("click", function () { pIn.value = g.dataset.p; draw(); });
      });
      var o = hops[hops.length - 1].p;
      verdict.innerHTML = hops.length === 1 ? fmt(T.seedLetter, { p: p, c: text[p - 1] }) :
        fmt(T.traced, { c: text[p - 1], p: p, o: o, k: hops.length - 1 });
      hopsEl.innerHTML = hops.length === 1 ? "" : "<span>" + T.chain + " :</span>" + hops.map(function (h) {
        return '<span class="chip">' + (h.n ? fmt(T.hop, h) : fmt(T.seedHop, h)) + "</span>";
      }).join("<span>←</span>");
    }

    pIn.addEventListener("input", draw);
    window.addEventListener("resize", draw);
    draw();
  }

  /* --- Figure 3 : partie 2, un mot de passe très lointain --------------- */

  function farFigure(root) {
    var rows = "";
    for (var p = START + OFFSET; p < START + OFFSET + LENGTH; p++) {
      var hops = trace(SEED.length, p), o = hops[hops.length - 1].p;
      rows += '<tr><td class="n">' + nf.format(p) + '</td><td class="n">' + nf.format(hops[0].n) + "</td><td>" +
        hops.slice(1).map(function (h) { return nf.format(h.p); }).join(" ← ").replace(/ ← ([^←]*)$/, ' ← <b>$1</b>') +
        '</td><td class="n"><b>' + SEED[o - 1] + "</b></td></tr>";
    }
    $(".stage", root).innerHTML = '<div style="overflow-x:auto"><table class="codes"><thead><tr><th style="text-align:right">' + T.thPos +
      '</th><th style="text-align:right">' + T.thStep + "</th><th>" + T.thPath + '</th><th style="text-align:right">' + T.thLetter +
      "</th></tr></thead><tbody>" + rows + "</tbody></table></div>";
  }

  /* --- Avec les paramètres du lecteur ------------------------------------- */

  function tryIt(root) {
    var stage = $(".stage", root);
    stage.innerHTML =
      '<textarea spellcheck="false" aria-label="input" style="min-height:5.5rem"></textarea>' +
      '<div class="controls"><button class="btn primary" data-a="go">' + T.compute + "</button>" +
      '<button class="btn" data-a="ex">' + T.useExample + "</button></div>" +
      '<div class="out"></div>';
    var ta = $("textarea", stage), out = $(".out", stage);
    ta.value = EXAMPLE;

    function run() {
      var m = ta.value.trim().match(/^Seed: ([a-z]+)\s+Password start: (\d+)\s+Password length: (\d+)$/);
      if (!m) { out.innerHTML = '<p class="msg err">' + T.bad + "</p>"; return; }
      var seed = m[1], start = Number(m[2]), length = Number(m[3]);
      if (start < 1) { out.innerHTML = '<p class="msg err">' + T.badStart + "</p>"; return; }
      var far = "", farOk = start + OFFSET + length <= Number.MAX_SAFE_INTEGER;
      if (farOk && seed.length >= 2) for (var q = start + OFFSET; q < start + OFFSET + length; q++) {
        var hq = trace(seed.length, q); far += seed[hq[hq.length - 1].p - 1];
      }
      var farHtml = '<div class="equation"><span class="muted">' + T.part2 + ' · </span>' +
        (farOk ? '<span class="res">' + (seed.length < 2 ? "—" : far || "∅") + "</span>" : '<span class="err">' + T.tooFar + "</span>") + "</div>";
      var size = start - 1 + length;
      if (size > LIMIT) { out.innerHTML = '<p class="msg err">' + fmt(T.tooBig, { m: nf.format(LIMIT) }) + "</p>" + farHtml; return; }
      var r;
      try { r = extend(seed, size); }
      catch (e) { out.innerHTML = '<p class="msg err">' + fmt(T.tooShort, { n: e.step, need: 2 * e.step - 1, have: e.have }) + "</p>" + farHtml; return; }
      var word = r.letters.slice(start - 1, size).join("");
      var origins = "";
      for (var p = start; p <= Math.min(size, start + 39); p++) {
        var hops = trace(seed.length, p);
        origins += '<span class="chip">' + r.letters[p - 1] + " ← " + hops[hops.length - 1].p + "</span>";
      }
      out.innerHTML =
        '<div class="equation"><span class="muted">' + T.part1 + ' · </span><span class="res">' + (word || "∅") + "</span></div>" + farHtml +
        '<p class="msg">' + fmt(T.stepsLbl, { k: nf.format(r.steps), L: nf.format(r.letters.length) }) + "</p>" +
        (origins ? '<div class="stack"><span>' + T.origins + " :</span>" + origins + "</div>" : "");
    }

    $('[data-a="go"]', stage).addEventListener("click", run);
    $('[data-a="ex"]', stage).addEventListener("click", function () { ta.value = EXAMPLE; run(); });
    run();
  }

  function each(id, fn) { var el = document.getElementById(id); if (el) fn(el); }
  each("fig-steps", stepsFigure);
  each("fig-trace", traceFigure);
  each("fig-far", farFigure);
  each("fig-try", tryIt);
})();
