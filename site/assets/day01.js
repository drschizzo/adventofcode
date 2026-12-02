/*
 * Jour 1 — figures interactives.
 *   Figure 1 : construction pas à pas du dictionnaire des comptes, puis tri.
 *   Figure 2 : coût comparé de l'approche naïve et de l'approche par dictionnaire.
 *   Figure 3 : le même algorithme appliqué à une liste fournie par le lecteur.
 */
(function () {
  "use strict";

  var lang = document.documentElement.lang === "en" ? "en" : "fr";
  var nf = new Intl.NumberFormat(lang === "fr" ? "fr-FR" : "en-US");
  var EXAMPLE = [57, 57, 55, 57, 76, 78, 57, 45, 43, 78, 43, 76, 43, 78, 57, 45, 57, 76, 43, 43, 76];

  var T = {
    fr: {
      key: "clé", count: "compte", bar: "occurrences",
      step: "Étape suivante", play: "Lecture", pause: "Pause", sort: "Trier par compte", reset: "Recommencer",
      start: "Le dictionnaire est vide. Chaque étape lit l'identifiant suivant de la liste.",
      isNew: "On lit <b>{id}</b> (position {i}). Cette clé n'existe pas encore : on la crée avec le compte 1.",
      isOld: "On lit <b>{id}</b> (position {i}). La clé existe déjà : son compte passe de {a} à {b}.",
      done: "La liste est entièrement lue : 21 identifiants, 6 clés distinctes. On peut maintenant trier.",
      sorted: "Après le tri, les trois premières lignes sont les trois identifiants les plus fréquents.",
      naive: "Approche naïve (k × n)", dict: "Dictionnaire puis tri (n + k log₂ k)",
      ratio: "L'approche par dictionnaire effectue environ <b>{r}</b> fois moins d'opérations.",
      ratioSmall: "Les deux approches effectuent un nombre d'opérations comparable.",
      ops: "opérations",
      compute: "Calculer", useExample: "Remettre l'exemple",
      bad: "« {t} » n'est pas un nombre entier.",
      empty: "La liste est vide.",
      few: "Il y a moins de trois identifiants distincts.",
      tie: "Attention : les identifiants classés 3e et 4e ont le même compte ({c}). La sélection des trois plus fréquents est ambiguë.",
      stats: "{n} identifiants, {k} distincts. Les dix plus fréquents :",
    },
    en: {
      key: "key", count: "count", bar: "occurrences",
      step: "Next step", play: "Play", pause: "Pause", sort: "Sort by count", reset: "Start over",
      start: "The dictionary is empty. Each step reads the next ID in the list.",
      isNew: "We read <b>{id}</b> (position {i}). This key does not exist yet: we create it with a count of 1.",
      isOld: "We read <b>{id}</b> (position {i}). The key already exists: its count goes from {a} to {b}.",
      done: "The whole list has been read: 21 IDs, 6 distinct keys. We can now sort.",
      sorted: "After sorting, the first three rows are the three most frequent IDs.",
      naive: "Naive approach (k × n)", dict: "Dictionary then sort (n + k log₂ k)",
      ratio: "The dictionary approach performs about <b>{r}</b> times fewer operations.",
      ratioSmall: "Both approaches perform a comparable number of operations.",
      ops: "operations",
      compute: "Compute", useExample: "Restore the example",
      bad: "“{t}” is not an integer.",
      empty: "The list is empty.",
      few: "There are fewer than three distinct IDs.",
      tie: "Warning: the IDs ranked 3rd and 4th have the same count ({c}). Choosing the three most frequent is ambiguous.",
      stats: "{n} IDs, {k} distinct. The ten most frequent:",
    },
  }[lang];

  function fmt(s, v) { return s.replace(/\{(\w+)\}/g, function (_, k) { return v[k]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  var reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Réordonne les lignes d'un conteneur en animant leur déplacement (technique FLIP). */
  function reorder(container, rows) {
    var before = rows.map(function (r) { return r.getBoundingClientRect().top; });
    var old = rows.slice();
    rows.sort(function (a, b) { return b._count - a._count; });
    rows.forEach(function (r) { container.appendChild(r); });
    if (reduceMotion) return;
    old.forEach(function (r, i) {
      var dy = before[i] - r.getBoundingClientRect().top;
      r.style.transition = "none";
      r.style.transform = "translateY(" + dy + "px)";
    });
    container.offsetHeight; // force le recalcul de la mise en page
    old.forEach(function (r) {
      r.style.transition = "transform .6s cubic-bezier(.2,.7,.2,1), background .3s";
      r.style.transform = "";
    });
  }

  /* --- Figure 1 : construction du dictionnaire --------------------------- */

  function tally(root) {
    var stage = $(".stage", root);
    stage.innerHTML =
      '<div class="chips"></div>' +
      '<div class="step-caption" aria-live="polite"><p class="text"></p><p class="code"></p></div>' +
      '<div class="bars"><div class="head"><span>' + T.key + "</span><span>" + T.count +
      "</span><span>" + T.bar + "</span></div></div>" +
      '<div class="equation" hidden></div>' +
      '<div class="controls">' +
      '<button class="btn primary" data-a="step">' + T.step + "</button>" +
      '<button class="btn" data-a="play">' + T.play + "</button>" +
      '<button class="btn" data-a="sort" disabled>' + T.sort + "</button>" +
      '<button class="btn" data-a="reset">' + T.reset + "</button></div>";

    var chips = $(".chips", stage), bars = $(".bars", stage), eq = $(".equation", stage);
    var text = $(".step-caption .text", stage), code = $(".step-caption .code", stage);
    var btn = {};
    stage.querySelectorAll("[data-a]").forEach(function (b) { btn[b.dataset.a] = b; });

    EXAMPLE.forEach(function (id) { chips.insertAdjacentHTML("beforeend", '<span class="chip">' + id + "</span>"); });
    var chipEls = chips.children;
    var MAX = 6; // compte maximal sur l'exemple, pour l'échelle des barres
    var i, rows, byId, timer;

    function reset() {
      stopPlay();
      i = 0; rows = []; byId = {};
      Array.prototype.forEach.call(chipEls, function (c) { c.className = "chip"; });
      bars.querySelectorAll(".row").forEach(function (r) { r.remove(); });
      text.innerHTML = T.start;
      code.textContent = "counts = {}";
      eq.hidden = true;
      btn.step.disabled = false; btn.play.disabled = false; btn.sort.disabled = true;
    }

    function step() {
      if (i >= EXAMPLE.length) return;
      var id = EXAMPLE[i];
      if (i > 0) chipEls[i - 1].className = "chip done";
      chipEls[i].className = "chip current";
      rows.forEach(function (r) { r.classList.remove("flash"); });

      var row = byId[id], before = row ? row._count : 0;
      if (!row) {
        row = document.createElement("div");
        row.className = "row";
        row._count = 0;
        row.innerHTML = '<span class="k">' + id + '</span><span class="c"></span>' +
          '<span class="track"><span class="fill"></span></span>';
        bars.appendChild(row);
        rows.push(row);
        byId[id] = row;
      }
      row._count++;
      $(".c", row).textContent = row._count;
      $(".fill", row).style.width = (row._count / MAX * 100) + "%";
      row.classList.add("flash");

      text.innerHTML = fmt(before ? T.isOld : T.isNew, { id: id, i: i + 1, a: before, b: row._count });
      code.textContent = "counts[" + id + "] = counts.get(" + id + ", 0) + 1   →   " + row._count;
      i++;

      if (i === EXAMPLE.length) {
        stopPlay();
        chipEls[i - 1].className = "chip done";
        rows.forEach(function (r) { r.classList.remove("flash"); });
        text.innerHTML = T.done;
        code.textContent = "counts = {" + rows.map(function (r) { return $(".k", r).textContent + ": " + r._count; }).join(", ") + "}";
        btn.step.disabled = true; btn.play.disabled = true; btn.sort.disabled = false;
      }
    }

    function sort() {
      btn.sort.disabled = true;
      reorder(bars, rows);
      rows.forEach(function (r, idx) { r.classList.add(idx < 3 ? "top" : "dim"); });
      var top = rows.slice(0, 3).map(function (r) { return Number($(".k", r).textContent); });
      text.innerHTML = T.sorted;
      code.textContent = "sorted(counts, key=lambda id_: counts[id_], reverse=True)[:3]   →   [" + top.join(", ") + "]";
      eq.innerHTML = top.join(" × ") + ' = <span class="res">' + nf.format(top[0] * top[1] * top[2]) + "</span>";
      eq.hidden = false;
    }

    function stopPlay() {
      if (timer) clearInterval(timer);
      timer = null;
      btn.play && (btn.play.textContent = T.play);
    }
    function togglePlay() {
      if (timer) return stopPlay();
      btn.play.textContent = T.pause;
      step();
      timer = setInterval(step, 700);
    }

    btn.step.addEventListener("click", function () { stopPlay(); step(); });
    btn.play.addEventListener("click", togglePlay);
    btn.sort.addEventListener("click", sort);
    btn.reset.addEventListener("click", reset);
    reset();
  }

  /* --- Figure 2 : coût comparé ------------------------------------------ */

  function cost(root) {
    var stage = $(".stage", root);
    stage.innerHTML =
      '<div class="slider"><label for="c-n">n (' + (lang === "fr" ? "longueur" : "length") + ')</label>' +
      '<input id="c-n" type="range" min="1" max="6" step="0.01" value="3"><output></output></div>' +
      '<div class="slider"><label for="c-k">k (' + (lang === "fr" ? "distincts" : "distinct") + ')</label>' +
      '<input id="c-k" type="range" min="0" max="1" step="0.001" value="0.5"><output></output></div>' +
      '<div class="meter a"><div class="lbl"><span>' + T.naive + '</span><b></b></div><div class="track"><div class="fill"></div></div></div>' +
      '<div class="meter b"><div class="lbl"><span>' + T.dict + '</span><b></b></div><div class="track"><div class="fill"></div></div></div>' +
      '<div class="scale"><span>1</span><span>10³</span><span>10⁶</span><span>10⁹</span><span>10¹²</span></div>' +
      '<p class="msg"></p>';

    var nIn = $("#c-n", stage), kIn = $("#c-k", stage);
    var outs = stage.querySelectorAll("output");
    var meters = stage.querySelectorAll(".meter");

    function setMeter(m, v) {
      $("b", m).textContent = nf.format(Math.round(v)) + " " + T.ops;
      $(".fill", m).style.width = Math.max(1, Math.log10(Math.max(v, 1)) / 12 * 100) + "%";
    }
    function update() {
      // Les deux curseurs suivent une échelle logarithmique ; k ne peut pas dépasser n.
      var n = Math.round(Math.pow(10, Number(nIn.value)));
      var k = Math.max(1, Math.round(Math.pow(n, Number(kIn.value))));
      outs[0].textContent = nf.format(n);
      outs[1].textContent = nf.format(k);
      var naive = k * n;
      var dict = n + (k > 1 ? k * Math.log2(k) : 0);
      setMeter(meters[0], naive);
      setMeter(meters[1], dict);
      var r = naive / dict;
      $(".msg", stage).innerHTML = r >= 2 ? fmt(T.ratio, { r: nf.format(Math.round(r)) }) : T.ratioSmall;
    }
    nIn.addEventListener("input", update);
    kIn.addEventListener("input", update);
    update();
  }

  /* --- Figure 3 : avec les données du lecteur --------------------------- */

  function tryIt(root) {
    var stage = $(".stage", root);
    stage.innerHTML =
      '<textarea spellcheck="false" aria-label="input"></textarea>' +
      '<div class="controls"><button class="btn primary" data-a="go">' + T.compute + "</button>" +
      '<button class="btn" data-a="ex">' + T.useExample + "</button></div>" +
      '<div class="out"></div>';
    var ta = $("textarea", stage), out = $(".out", stage);
    ta.value = EXAMPLE.join("\n");

    function run() {
      var tokens = ta.value.split(/\s+/).filter(Boolean);
      if (!tokens.length) { out.innerHTML = '<p class="msg err">' + T.empty + "</p>"; return; }
      var counts = new Map();
      for (var j = 0; j < tokens.length; j++) {
        if (!/^-?\d+$/.test(tokens[j])) {
          out.innerHTML = '<p class="msg err">' + fmt(T.bad, { t: tokens[j].slice(0, 20).replace(/</g, "&lt;") }) + "</p>";
          return;
        }
        var id = BigInt(tokens[j]);
        var key = id.toString();
        counts.set(key, (counts.get(key) || 0) + 1);
      }
      var ranked = Array.from(counts.keys()).sort(function (a, b) { return counts.get(b) - counts.get(a); });
      var max = counts.get(ranked[0]);
      var html = '<p class="msg">' + fmt(T.stats, { n: nf.format(tokens.length), k: nf.format(ranked.length) }) + "</p>" +
        '<div class="bars" style="margin-top:.6rem"><div class="head"><span>' + T.key + "</span><span>" + T.count +
        "</span><span>" + T.bar + "</span></div>";
      ranked.slice(0, 10).forEach(function (k, idx) {
        html += '<div class="row' + (idx < 3 ? " top" : "") + '"><span class="k">' + k + '</span><span class="c">' +
          counts.get(k) + '</span><span class="track"><span class="fill" style="width:' +
          (counts.get(k) / max * 100) + '%"></span></span></div>';
      });
      html += "</div>";
      if (ranked.length < 3) {
        html += '<p class="msg err">' + T.few + "</p>";
      } else {
        var top = ranked.slice(0, 3);
        var product = top.reduce(function (p, k) { return p * BigInt(k); }, 1n);
        html += '<div class="equation">' + top.join(" × ") + ' = <span class="res">' + product.toLocaleString(lang === "fr" ? "fr-FR" : "en-US") + "</span></div>";
        if (ranked.length > 3 && counts.get(ranked[2]) === counts.get(ranked[3])) {
          html += '<p class="msg err">' + fmt(T.tie, { c: counts.get(ranked[2]) }) + "</p>";
        }
      }
      out.innerHTML = html;
    }

    $('[data-a="go"]', stage).addEventListener("click", run);
    $('[data-a="ex"]', stage).addEventListener("click", function () { ta.value = EXAMPLE.join("\n"); run(); });
    run();
  }

  var f1 = document.getElementById("fig-tally"); if (f1) tally(f1);
  var f2 = document.getElementById("fig-cost"); if (f2) cost(f2);
  var f3 = document.getElementById("fig-try"); if (f3) tryIt(f3);
})();
