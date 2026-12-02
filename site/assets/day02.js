/*
 * Jour 2 — figures interactives.
 *   Figure 1 : le robot suit un programme d'exemple sur le ruban des points de passage.
 *   Figure 2 : le cercle des six couleurs et le calcul de la distance par le modulo.
 *   Figure 3 : répartition des distances parcourues à chaque instruction (entrée réelle).
 *   Figure 4 : le même algorithme appliqué au programme du lecteur (parties 1 et 2).
 *   Figure 5 : partie 2, la règle gloutonne appliquée pas à pas.
 */
(function () {
  "use strict";

  var lang = document.documentElement.lang === "en" ? "en" : "fr";
  var nf = new Intl.NumberFormat(lang === "fr" ? "fr-FR" : "en-US");
  var COLORS = "roygbv";
  var NAMES = {
    fr: ["rouge", "orange", "jaune", "vert", "bleu", "violet"],
    en: ["red", "orange", "yellow", "green", "blue", "violet"],
  }[lang];

  var T = {
    fr: {
      step: "Instruction suivante", play: "Lecture", pause: "Pause", reset: "Recommencer",
      program: "Programme",
      start: "Le robot est sur le point de passage n° 0, qui est rouge (indice 0). Distance parcourue : 0.",
      move: "Instruction {k} sur {n} : <b>{c}</b> ({cname}). Le robot est sur un point {hname} (indice {h}) ; " +
        "le {cname} a l'indice {t}. Il avance de <b>{d}</b> et arrive au point n° {pos}.",
      full: " Même couleur : l'écart calculé vaut 0, mais le prochain point {cname} est un cycle plus loin, à 6.",
      done: "Programme terminé. Le robot a parcouru <b>{tot}</b>, et se trouve au point n° {tot} : " +
        "comme il n'avance jamais en arrière, la distance totale est aussi sa position finale.",
      from: "Couleur actuelle", to: "Instruction",
      wheelSame: "La couleur demandée est celle du point actuel. Le calcul donne 0, que l'on remplace par 6 : " +
        "le robot doit faire un tour complet.",
      wheelNeg: "La différence {t} − {h} est négative. L'opérateur <code>%</code> de Python la ramène entre 0 et 5 " +
        "en ajoutant 6, ce qui revient à passer par le rouge.",
      wheelPos: "La différence {t} − {h} est déjà comprise entre 1 et 5 : le modulo ne change rien.",
      dist: "distance", hops: "instructions",
      compute: "Calculer", useExample: "Remettre l'exemple",
      bad: "Caractère inattendu : « {t} ». Seules les lettres r, o, y, g, b et v sont acceptées.",
      empty: "Le programme est vide : le robot ne bouge pas, distance 0.",
      stats: "{n} instructions. Distance totale : <b>{tot}</b> (moyenne {avg} par instruction).",
      tooLong: "Le ruban n'est dessiné que pour les programmes de 40 instructions au plus.",
      p1: "Partie 1 (programme tel quel)", p2: "Partie 2 (programme réordonné)",
      remaining: "Instructions restantes", prefs: "Préférences depuis un point {hname}", built: "Programme réordonné",
      gStart: "Le robot est sur le rouge de départ. Chaque étape choisit, parmi les instructions restantes, celle qui l'envoie le plus loin.",
      gPick: "Depuis un point {hname}, on essaie les couleurs de la plus lointaine à la plus proche. {skipped}" +
        "On prend <b>{c}</b> ({cname}) : distance <b>{d}</b>, total {tot}.",
      gSkip: "Plus de {list} disponible. ",
      gDone: "Toutes les instructions sont placées. Distance totale : <b>{tot}</b> = 6 × {n} − {drop}.",
    },
    en: {
      step: "Next instruction", play: "Play", pause: "Pause", reset: "Start over",
      program: "Program",
      start: "The robot is on waypoint no. 0, which is red (index 0). Distance travelled: 0.",
      move: "Instruction {k} of {n}: <b>{c}</b> ({cname}). The robot is on a {hname} waypoint (index {h}); " +
        "{cname} has index {t}. It moves forward by <b>{d}</b> and reaches waypoint no. {pos}.",
      full: " Same colour: the computed gap is 0, but the next {cname} waypoint is one full cycle ahead, at 6.",
      done: "Program finished. The robot has travelled <b>{tot}</b> and stands on waypoint no. {tot}: " +
        "since it never moves backwards, the total distance is also its final position.",
      from: "Current colour", to: "Instruction",
      wheelSame: "The requested colour is the current one. The formula gives 0, which we replace with 6: " +
        "the robot has to go all the way round.",
      wheelNeg: "The difference {t} − {h} is negative. Python's <code>%</code> operator brings it back between 0 and 5 " +
        "by adding 6, which amounts to going past red.",
      wheelPos: "The difference {t} − {h} is already between 1 and 5: the modulo changes nothing.",
      dist: "distance", hops: "instructions",
      compute: "Compute", useExample: "Restore the example",
      bad: "Unexpected character: “{t}”. Only the letters r, o, y, g, b and v are accepted.",
      empty: "The program is empty: the robot does not move, distance 0.",
      stats: "{n} instructions. Total distance: <b>{tot}</b> (average {avg} per instruction).",
      tooLong: "The ribbon is only drawn for programs of at most 40 instructions.",
      p1: "Part 1 (program as given)", p2: "Part 2 (rearranged program)",
      remaining: "Instructions left", prefs: "Preferences from {hname}", built: "Rearranged program",
      gStart: "The robot is on the starting red. Each step picks, among the instructions left, the one that sends it furthest.",
      gPick: "From {hname}, we try the colours from the furthest to the nearest. {skipped}" +
        "We take <b>{c}</b> ({cname}): distance <b>{d}</b>, total {tot}.",
      gSkip: "No {list} left. ",
      gDone: "Every instruction has been placed. Total distance: <b>{tot}</b> = 6 × {n} − {drop}.",
    },
  }[lang];

  function fmt(s, v) { return s.replace(/\{(\w+)\}/g, function (_, k) { return v[k]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  var SVGNS = "http://www.w3.org/2000/svg";

  /* Même logique que solution.py : distance(here, color) et le parcours complet. */
  function distance(here, color) {
    var gap = ((COLORS.indexOf(color) - here) % 6 + 6) % 6; // en JavaScript, % peut être négatif
    return gap || 6;
  }
  function hops(program) {
    var here = 0, pos = 0, list = [];
    for (var i = 0; i < program.length; i++) {
      var d = distance(here, program[i]);
      list.push({ color: program[i], here: here, to: COLORS.indexOf(program[i]), d: d, from: pos, pos: pos + d });
      pos += d;
      here = COLORS.indexOf(program[i]);
    }
    return list;
  }

  /* Même logique que rearrange() : à chaque pas, la couleur restante la plus lointaine. */
  function greedy(program) {
    var remaining = [0, 0, 0, 0, 0, 0];
    for (var i = 0; i < program.length; i++) remaining[COLORS.indexOf(program[i])]++;
    var here = 0, steps = [];
    for (var n = 0; n < program.length; n++) {
      var before = remaining.slice(), skipped = [], color;
      for (var step = 6; step >= 1; step--) {
        var k = (here + step) % 6;
        if (remaining[k]) { color = k; break; }
        skipped.push(k);
      }
      remaining[color]--;
      steps.push({ here: here, color: color, skipped: skipped, remaining: before });
      here = color;
    }
    return steps;
  }
  function rearrange(program) {
    return greedy(program).map(function (s) { return COLORS[s.color]; }).join("");
  }

  /* --- Le ruban : cases colorées, arcs des sauts, marqueur du robot ------- */

  var PITCH = 32, CELL = 28, TOP = 74;

  function ribbon(cells) {
    var svg = document.createElementNS(SVGNS, "svg");
    svg.setAttribute("class", "ribbon");
    svg.setAttribute("viewBox", "-4 0 " + (cells * PITCH + 4) + " 132");
    svg.style.minWidth = cells * 18 + "px";
    var html = '<g class="hops"></g>';
    for (var x = 0; x < cells; x++) {
      var c = COLORS[x % 6];
      html += '<g class="cell wp-' + c + '"><rect x="' + x * PITCH + '" y="' + TOP + '" width="' + CELL +
        '" height="' + CELL + '" rx="4"></rect><text x="' + (x * PITCH + CELL / 2) + '" y="' + (TOP + CELL / 2) +
        '">' + c + '</text></g><text class="pos" x="' + (x * PITCH + CELL / 2) + '" y="128">' + x + "</text>";
    }
    html += '<path class="robot" d="M0 -6 L6 4 L-6 4 Z"></path>';
    svg.innerHTML = html;
    return svg;
  }

  function drawHops(svg, list, upto) {
    var g = $(".hops", svg);
    var html = "";
    for (var i = 0; i < upto; i++) {
      var h = list[i];
      var x1 = h.from * PITCH + CELL / 2, x2 = h.pos * PITCH + CELL / 2;
      var lift = 10 + h.d * 7; // les sauts longs montent plus haut
      var y0 = TOP - 3, yc = y0 - lift * 1.33;
      html += '<g class="hop' + (i === upto - 1 ? " last" : "") + '"><path d="M' + (x1 + 3) + " " + y0 + " C" +
        (x1 + 3) + " " + yc + " " + (x2 - 3) + " " + yc + " " + (x2 - 3) + " " + y0 + '"></path>' +
        '<text x="' + (x1 + x2) / 2 + '" y="' + (y0 - lift - 4) + '">' + h.d + "</text></g>";
    }
    g.innerHTML = html;
    var at = upto ? list[upto - 1].pos : 0;
    $(".robot", svg).setAttribute("transform", "translate(" + (at * PITCH + CELL / 2) + " " + (TOP + CELL + 9) + ")");
    svg.querySelectorAll(".cell").forEach(function (cell, x) { cell.classList.toggle("reached", x === at); });
    svg.querySelectorAll(".pos").forEach(function (p, x) { p.classList.toggle("here", x === at); });
  }

  function cellsFor(list) {
    var total = list.length ? list[list.length - 1].pos : 0;
    return Math.max(24, Math.ceil((total + 1) / 6) * 6);
  }

  /* --- Figure 1 : le robot sur l'exemple --------------------------------- */

  function walk(root) {
    var stage = $(".stage", root);
    var EXAMPLES = ["obbvb", "roygbv", "vbgyor", "vvvvvv"];
    stage.innerHTML =
      '<div class="controls" style="margin:0 0 .8rem"><span class="muted">' + T.program + " :</span> " +
      EXAMPLES.map(function (p) { return '<button class="btn" data-p="' + p + '">' + p + "</button>"; }).join("") +
      "</div>" +
      '<div class="chips"></div><div class="ribbon-wrap"></div>' +
      '<div class="step-caption" aria-live="polite"><p class="text"></p><p class="code"></p></div>' +
      '<div class="controls">' +
      '<button class="btn primary" data-a="step">' + T.step + "</button>" +
      '<button class="btn" data-a="play">' + T.play + "</button>" +
      '<button class="btn" data-a="reset">' + T.reset + "</button></div>";

    var chips = $(".chips", stage), wrap = $(".ribbon-wrap", stage);
    var text = $(".step-caption .text", stage), code = $(".step-caption .code", stage);
    var btn = {};
    stage.querySelectorAll("[data-a]").forEach(function (b) { btn[b.dataset.a] = b; });
    var program, list, svg, i, timer;

    function load(p) {
      program = p;
      list = hops(p);
      stage.querySelectorAll("[data-p]").forEach(function (b) {
        b.classList.toggle("primary", b.dataset.p === p);
        b.setAttribute("aria-pressed", b.dataset.p === p);
      });
      chips.innerHTML = p.split("").map(function (c) { return '<span class="chip wp wp-' + c + '">' + c + "</span>"; }).join("");
      wrap.innerHTML = "";
      svg = ribbon(cellsFor(list));
      wrap.appendChild(svg);
      reset();
    }

    function reset() {
      stopPlay();
      i = 0;
      Array.prototype.forEach.call(chips.children, function (c) { c.classList.remove("current", "done"); });
      drawHops(svg, list, 0);
      text.innerHTML = T.start;
      code.textContent = "here = 0, total = 0";
      btn.step.disabled = false; btn.play.disabled = false;
    }

    function step() {
      if (i >= list.length) return;
      var h = list[i];
      if (i > 0) { chips.children[i - 1].classList.remove("current"); chips.children[i - 1].classList.add("done"); }
      chips.children[i].classList.add("current");
      i++;
      drawHops(svg, list, i);
      var msg = fmt(T.move, {
        k: i, n: list.length, c: h.color, cname: NAMES[h.to], hname: NAMES[h.here], h: h.here, t: h.to, d: h.d, pos: h.pos,
      });
      if (h.to === h.here) msg += fmt(T.full, { cname: NAMES[h.to] });
      text.innerHTML = msg;
      code.textContent = "distance(" + h.here + ', "' + h.color + '") = (' + h.to + " - " + h.here + ") % 6 = " +
        (h.d % 6) + (h.d === 6 ? " → 6" : "") + "    total = " + h.pos;
      if (i === list.length) {
        stopPlay();
        text.innerHTML = msg + "<br>" + fmt(T.done, { tot: h.pos });
        btn.step.disabled = true; btn.play.disabled = true;
      }
    }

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
    btn.play.addEventListener("click", togglePlay);
    btn.reset.addEventListener("click", reset);
    stage.querySelectorAll("[data-p]").forEach(function (b) {
      b.addEventListener("click", function () { load(b.dataset.p); });
    });
    load(EXAMPLES[0]);
  }

  /* --- Figure 2 : le cercle des couleurs --------------------------------- */

  function wheel(root) {
    var stage = $(".stage", root);
    function row(kind, label) {
      return '<div class="swatches" role="group" aria-label="' + label + '"><span class="lbl">' + label + "</span>" +
        COLORS.split("").map(function (c, k) {
          return '<button class="btn wp-' + c + '" data-' + kind + '="' + k + '" title="' + NAMES[k] + '">' + c + "</button>";
        }).join("") + "</div>";
    }
    stage.innerHTML = row("from", T.from) + row("to", T.to) +
      '<svg class="wheel" viewBox="-150 -150 300 300"></svg>' +
      '<div class="equation"></div><p class="msg"></p>';
    var svg = $("svg", stage), eq = $(".equation", stage), msg = $(".msg", stage);
    var from = 3, to = 1; // vert → orange : la différence est négative

    function polar(r, deg) {
      var a = deg * Math.PI / 180;
      return [r * Math.cos(a), r * Math.sin(a)];
    }
    function angle(k) { return -90 + k * 60; }

    function draw() {
      var d = distance(from, COLORS[to]);
      var R = 88, A = 116;
      var html = "";
      // L'arc parcouru, dans le sens des aiguilles d'une montre, découpé en morceaux de 60°.
      var a0 = angle(from) + 9, a1 = angle(from) + d * 60 - 9;
      var p = polar(A, a0), path = "M" + p[0].toFixed(1) + " " + p[1].toFixed(1);
      for (var a = a0; a < a1;) {
        a = Math.min(a + 60, a1);
        p = polar(A, a);
        path += " A" + A + " " + A + " 0 0 1 " + p[0].toFixed(1) + " " + p[1].toFixed(1);
      }
      html += '<path class="arc" d="' + path + '"></path>';
      var rad = a1 * Math.PI / 180, tx = -Math.sin(rad), ty = Math.cos(rad);
      var nx = Math.cos(rad), ny = Math.sin(rad);
      html += '<path class="head" d="M' + (p[0] + tx * 7) + " " + (p[1] + ty * 7) + " L" + (p[0] + nx * 6 - tx * 3) + " " +
        (p[1] + ny * 6 - ty * 3) + " L" + (p[0] - nx * 6 - tx * 3) + " " + (p[1] - ny * 6 - ty * 3) + ' Z"></path>';
      for (var j = 1; j <= d; j++) {
        var q = polar(136, angle(from) + j * 60 - 30);
        html += '<text class="stepno" x="' + q[0].toFixed(1) + '" y="' + q[1].toFixed(1) + '">' + j + "</text>";
      }
      for (var k = 0; k < 6; k++) {
        var c = polar(R, angle(k)), ci = polar(R - 34, angle(k));
        html += '<g class="node wp-' + COLORS[k] + (k === from ? " from" : "") + (k === to ? " to" : "") + '">' +
          '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="19"></circle>' +
          '<text x="' + c[0] + '" y="' + c[1] + '">' + COLORS[k] + "</text>" +
          '<text class="idx" x="' + ci[0] + '" y="' + ci[1] + '">' + k + "</text></g>";
      }
      svg.innerHTML = html;

      var raw = to - from, mod = ((raw % 6) + 6) % 6;
      eq.innerHTML = "(" + to + " − " + from + ") % 6 = " + (raw < 0 ? "(" + raw + ") % 6 = " : "") + mod +
        (mod === 0 ? " → 6" : "") + ' &nbsp;·&nbsp; <span class="res">' + d + "</span>";
      msg.innerHTML = fmt(mod === 0 ? T.wheelSame : raw < 0 ? T.wheelNeg : T.wheelPos, { t: to, h: from });
      stage.querySelectorAll("[data-from]").forEach(function (b) {
        var on = Number(b.dataset.from) === from;
        b.classList.toggle("primary", on); b.setAttribute("aria-pressed", on);
      });
      stage.querySelectorAll("[data-to]").forEach(function (b) {
        var on = Number(b.dataset.to) === to;
        b.classList.toggle("primary", on); b.setAttribute("aria-pressed", on);
      });
    }
    stage.querySelectorAll("[data-from]").forEach(function (b) {
      b.addEventListener("click", function () { from = Number(b.dataset.from); draw(); });
    });
    stage.querySelectorAll("[data-to]").forEach(function (b) {
      b.addEventListener("click", function () { to = Number(b.dataset.to); draw(); });
    });
    draw();
  }

  /* --- Figure 3 : répartition des distances sur une entrée réelle -------- */

  function histogram(counts) {
    var max = Math.max.apply(null, counts.concat([1]));
    var html = '<div class="bars"><div class="head"><span>' + T.dist + "</span><span>" + T.hops + "</span><span></span></div>";
    counts.forEach(function (n, k) {
      html += '<div class="row' + (k === 5 ? " low" : "") + '"><span class="k">' + (k + 1) + '</span><span class="c">' +
        nf.format(n) + '</span><span class="track"><span class="fill" style="width:' + (n / max * 100) + '%"></span></span></div>';
    });
    return html + "</div>";
  }

  function distribution(root) {
    // Statistiques agrégées d'une entrée réelle : nombre d'instructions pour chaque distance de 1 à 6.
    $(".stage", root).innerHTML = histogram([178, 141, 202, 144, 148, 229]);
  }

  /* --- Figure 4 : avec le programme du lecteur --------------------------- */

  function tryIt(root) {
    var stage = $(".stage", root);
    var EX = "obbvb";
    stage.innerHTML =
      '<textarea spellcheck="false" aria-label="input" style="min-height:5rem"></textarea>' +
      '<div class="controls"><button class="btn primary" data-a="go">' + T.compute + "</button>" +
      '<button class="btn" data-a="ex">' + T.useExample + "</button></div>" +
      '<div class="out"></div>';
    var ta = $("textarea", stage), out = $(".out", stage);
    ta.value = EX;

    function run() {
      var program = ta.value.replace(/\s+/g, "");
      var bad = program.match(/[^roygbv]/);
      if (bad) {
        out.innerHTML = '<p class="msg err">' + fmt(T.bad, { t: bad[0].replace(/[<&]/g, "") }) + "</p>";
        return;
      }
      if (!program) { out.innerHTML = '<p class="msg">' + T.empty + "</p>"; return; }
      var list = hops(program), total = list[list.length - 1].pos;
      var counts = [0, 0, 0, 0, 0, 0];
      list.forEach(function (h) { counts[h.d - 1]++; });
      var re = rearrange(program), list2 = hops(re), total2 = list2[list2.length - 1].pos;
      var runs = "rvbgyo".split("").map(function (c) {
        var k = re.split(c).length - 1;
        return k ? '<span class="chip wp wp-' + c + '">' + c + " × " + nf.format(k) + "</span>" : "";
      }).join("");
      out.innerHTML = '<div class="equation"><span class="muted">' + T.p1 + ' · </span><span class="res">' +
        nf.format(total) + '</span></div><div class="equation"><span class="muted">' + T.p2 +
        ' · </span><span class="res">' + nf.format(total2) + '</span></div>' +
        '<p class="msg">' + T.built + ' :</p><div class="chips" style="margin-top:.4rem">' + runs + "</div>" +
        '<p class="msg">' + fmt(T.stats, {
        n: nf.format(list.length), tot: nf.format(total),
        avg: (total / list.length).toLocaleString(lang === "fr" ? "fr-FR" : "en-US", { maximumFractionDigits: 2 }),
      }) + '</p><div class="ribbon-wrap" style="margin-top:.8rem"></div>' + histogram(counts);
      var wrap = $(".ribbon-wrap", out);
      if (list.length <= 40) {
        var svg = ribbon(cellsFor(list));
        wrap.appendChild(svg);
        drawHops(svg, list, list.length);
        svg.querySelectorAll(".hop").forEach(function (g) { g.classList.remove("last"); });
      } else {
        wrap.innerHTML = '<p class="msg muted">' + T.tooLong + "</p>";
      }
    }

    $('[data-a="go"]', stage).addEventListener("click", run);
    $('[data-a="ex"]', stage).addEventListener("click", function () { ta.value = EX; run(); });
    run();
  }

  /* --- Figure 5 : la règle gloutonne pas à pas -------------------------- */

  function greedyFig(root) {
    var stage = $(".stage", root);
    var EXAMPLES = ["rybryb", "vrvbvg", "groovyyoyo"];
    stage.innerHTML =
      '<div class="controls" style="margin:0 0 .8rem"><span class="muted">' + T.program + " :</span> " +
      EXAMPLES.map(function (p) { return '<button class="btn" data-p="' + p + '">' + p + "</button>"; }).join("") +
      "</div>" +
      '<p class="msg muted">' + T.remaining + '</p><div class="chips g-left"></div>' +
      '<p class="msg muted g-prefs-lbl"></p><div class="chips g-prefs"></div>' +
      '<p class="msg muted">' + T.built + '</p><div class="chips g-built"></div>' +
      '<div class="ribbon-wrap"></div>' +
      '<div class="step-caption" aria-live="polite"><p class="text"></p><p class="code"></p></div>' +
      '<div class="controls">' +
      '<button class="btn primary" data-a="step">' + T.step + "</button>" +
      '<button class="btn" data-a="play">' + T.play + "</button>" +
      '<button class="btn" data-a="reset">' + T.reset + "</button></div>";

    var left = $(".g-left", stage), prefs = $(".g-prefs", stage), prefsLbl = $(".g-prefs-lbl", stage);
    var built = $(".g-built", stage), wrap = $(".ribbon-wrap", stage);
    var text = $(".step-caption .text", stage), code = $(".step-caption .code", stage);
    var btn = {};
    stage.querySelectorAll("[data-a]").forEach(function (b) { btn[b.dataset.a] = b; });
    var program, steps, list, svg, i, timer;

    function showLeft(rem) {
      left.innerHTML = COLORS.split("").map(function (c, k) {
        return '<span class="chip wp wp-' + c + (rem[k] ? "" : " off") + '">' + c + " × " + rem[k] + "</span>";
      }).join("");
    }
    function showPrefs(here, rem, chosen) {
      prefsLbl.textContent = fmt(T.prefs, { hname: NAMES[here] });
      var html = "";
      for (var step = 6; step >= 1; step--) {
        var k = (here + step) % 6;
        var cls = k === chosen ? " current" : rem[k] ? "" : " off";
        html += '<span class="chip wp wp-' + COLORS[k] + cls + '">' + COLORS[k] + " → " + step + "</span>";
      }
      prefs.innerHTML = html;
    }

    function load(p) {
      program = p;
      steps = greedy(p);
      list = hops(rearrange(p));
      stage.querySelectorAll("[data-p]").forEach(function (b) {
        b.classList.toggle("primary", b.dataset.p === p);
        b.setAttribute("aria-pressed", b.dataset.p === p);
      });
      wrap.innerHTML = "";
      svg = ribbon(cellsFor(list));
      wrap.appendChild(svg);
      reset();
    }

    function reset() {
      stopPlay();
      i = 0;
      showLeft(steps[0].remaining);
      showPrefs(0, steps[0].remaining, -1);
      built.innerHTML = "";
      drawHops(svg, list, 0);
      text.innerHTML = T.gStart;
      code.textContent = "remaining = {" + COLORS.split("").map(function (c, k) {
        return '"' + c + '": ' + steps[0].remaining[k];
      }).join(", ") + "}";
      btn.step.disabled = false; btn.play.disabled = false;
    }

    function step() {
      if (i >= steps.length) return;
      var s = steps[i], h = list[i];
      showPrefs(s.here, s.remaining, s.color);
      var rem = s.remaining.slice(); rem[s.color]--;
      showLeft(rem);
      built.insertAdjacentHTML("beforeend", '<span class="chip wp wp-' + COLORS[s.color] + '">' + COLORS[s.color] + "</span>");
      i++;
      drawHops(svg, list, i);
      var skipped = s.skipped.length ?
        fmt(T.gSkip, { list: s.skipped.map(function (k) { return "<b>" + COLORS[k] + "</b>"; }).join(", ") }) : "";
      var msg = fmt(T.gPick, {
        hname: NAMES[s.here], skipped: skipped, c: COLORS[s.color], cname: NAMES[s.color], d: h.d, tot: h.pos,
      });
      code.textContent = "step " + (6 - s.skipped.length) + ": COLORS[(" + s.here + " + " + (6 - s.skipped.length) +
        ") % 6] = \"" + COLORS[s.color] + "\"    total = " + h.pos;
      if (i === steps.length) {
        stopPlay();
        var last = steps[steps.length - 1].color;
        msg += "<br>" + fmt(T.gDone, { tot: h.pos, n: steps.length, drop: (6 - last) % 6 });
        btn.step.disabled = true; btn.play.disabled = true;
      }
      text.innerHTML = msg;
    }

    function stopPlay() {
      if (timer) clearInterval(timer);
      timer = null;
      if (btn.play) btn.play.textContent = T.play;
    }
    function togglePlay() {
      if (timer) return stopPlay();
      btn.play.textContent = T.pause;
      step();
      timer = setInterval(step, 1300);
    }

    btn.step.addEventListener("click", function () { stopPlay(); step(); });
    btn.play.addEventListener("click", togglePlay);
    btn.reset.addEventListener("click", reset);
    stage.querySelectorAll("[data-p]").forEach(function (b) {
      b.addEventListener("click", function () { load(b.dataset.p); });
    });
    load(EXAMPLES[0]);
  }

  var f1 = document.getElementById("fig-walk"); if (f1) walk(f1);
  var f2 = document.getElementById("fig-wheel"); if (f2) wheel(f2);
  var f3 = document.getElementById("fig-dist"); if (f3) distribution(f3);
  var f4 = document.getElementById("fig-try"); if (f4) tryIt(f4);
  var f5 = document.getElementById("fig-greedy"); if (f5) greedyFig(f5);
})();
