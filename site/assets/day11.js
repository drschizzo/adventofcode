/*
 * Jour 11 — figures interactives.
 *   fig-trace : exécuter le programme de l'exemple ligne par ligne, sur une droite graduée.
 *   fig-ops   : ce qu'une instruction fait à toute une plage de valeurs (translation,
 *               symétrie, pliage quand une condition coupe la droite en deux).
 *   fig-flow  : le programme entier appliqué à une plage de valeurs de départ, ligne après ligne.
 *   fig-graph : le programme vu comme une fonction, tracée après k lignes.
 *   fig-pre   : partie 2, les antécédents d'un ensemble de valeurs par une instruction.
 *   fig-back  : partie 2, l'exemple parcouru à l'envers depuis 2026, intervalle par intervalle.
 *   fig-cost2 : partie 2, morceaux (sens direct) contre intervalles (sens inverse) sur l'entrée.
 *   fig-try   : exécuter le programme du lecteur (entiers exacts, BigInt), deux parties.
 */
(function () {
  "use strict";

  var lang = document.documentElement.lang === "en" ? "en" : "fr";
  var nf = new Intl.NumberFormat(lang === "fr" ? "fr-FR" : "en-US");

  var T = {
    fr: {
      start: "Valeur de départ",
      next: "Ligne suivante ▶", all: "Tout exécuter", reset: "Recommencer",
      thLine: "#", thInstr: "Instruction", thCond: "Condition", thAcc: "acc après",
      noCond: "—", condTrue: "vraie", condFalse: "fausse",
      traceStart: "L'accumulateur contient la valeur de départ, <b>{v}</b>. Aucune ligne n'a encore été exécutée.",
      traceNoCond: "Ligne {i} : pas de condition, l'instruction est exécutée. ",
      traceTrue: "Ligne {i} : la condition <code>acc {op} {b}</code> est vraie pour acc = {v}, l'instruction est exécutée. ",
      traceFalse: "Ligne {i} : la condition <code>acc {op} {b}</code> est fausse pour acc = {v} ; l'instruction est ignorée et acc reste à <b>{v}</b>.",
      traceAdd: "acc = {a} + {x} = <b>{r}</b>.",
      traceSub: "acc = {x} − {a} = <b>{r}</b>, le symétrique de {a} par rapport à {x}/2 = {h}.",
      traceEnd: " Le programme est terminé : l'emplacement est <b>{r}</b>.",
      legendTrace: ["valeur avant la ligne", "valeur après", "zone où la condition est vraie", "centre de symétrie X/2"],
      kindAdd: "acc = acc + X", kindSub: "acc = X − acc",
      condNone: "sans condition", condLt: "if acc < Y", condGt: "if acc > Y",
      presets: "Exemples :", pTrans: "translation", pSym: "symétrie", pFold: "pliage", pShift: "chevauchement",
      before: "avant", after: "après",
      opsInfo: "<b>{m}</b> valeur(s) sur {n} changent, {s} restent en place. Valeurs distinctes après l'instruction : <b>{d}</b>.",
      opsCollide: " {c} valeur(s) d'arrivée reçoivent deux valeurs de départ (en rouge) : on ne peut plus savoir d'où elles viennent.",
      opsNone: " Aucune valeur d'arrivée n'est atteinte deux fois : l'instruction est réversible sur cette plage.",
      legendOps: ["valeur déplacée", "valeur inchangée", "valeur atteinte deux fois", "zone où la condition est vraie"],
      flowWindow: "Valeurs de départ : de", flowTo: "à", flowApply: "Afficher",
      flowFold: "De 400 à 520", flowAround: "Autour de 2026", flowFar: "Autour de −1107",
      flowStart: "départ", flowDistinct: "{d} val.",
      flowInfo: "Valeur suivie : <b>{s}</b> → <b>{e}</b>. Elle partage son emplacement final avec {k} autre(s) valeur(s) de départ de la plage.",
      flowInfoAlone: "Valeur suivie : <b>{s}</b> → <b>{e}</b>. Aucune autre valeur de départ de la plage n'arrive au même emplacement.",
      flowSummary: " {n} valeurs de départ, {d} emplacements distincts à l'arrivée.",
      flowTooMany: "La plage est limitée à {m} valeurs.",
      flowHelp: "Un clic sur la figure choisit la valeur suivie.",
      legendFlow: ["petites valeurs de départ", "grandes valeurs de départ", "valeur suivie"],
      gLines: "Lignes exécutées", gRange: "Plage :", gWhole: "De −1 500 à 7 000", gFold: "De 380 à 540", gNear: "De 1 990 à 2 060",
      gInfo: "{w} entrées, <b>{d}</b> valeurs distinctes en sortie, <b>{p}</b> morceau(x) de pente +1 ou −1.",
      gHover: "acc = {x} au départ donne <b>{y}</b> après {k} ligne(s).",
      gHoverHint: "Survoler la courbe pour lire une valeur.",
      gAxisX: "valeur de départ", gAxisY: "acc après k lignes",
      legendGraph: ["acc après k lignes", "droite y = x", "valeur de départ 2026"],
      item: "Numéro d'objet", compute: "Exécuter", useExample: "Remettre l'exemple",
      result: "Emplacement de l'objet {i} : <b>{r}</b>.",
      stats: "{n} instructions, dont {c} avec condition ; {e} ont été exécutées. Plus grande valeur absolue prise par acc : {m}.",
      showTrace: "Afficher la trace complète",
      errLine: "Ligne {n} illisible : « {l} ».",
      errEmpty: "Aucune instruction reconnue.",
      errItem: "Le numéro d'objet doit être un entier.",
      executed: "exécutée", skipped: "ignorée",
      gTarget: "y = 2026",
      gHits: " Valeurs de départ de la plage qui donnent 2026 après {k} ligne(s) : <b>{c}</b>.",
      preHelp: "Un clic sur une valeur de la ligne du bas l'ajoute à l'ensemble des valeurs voulues ou l'en retire.",
      preWanted: "Valeurs voulues après l'instruction : {w}.",
      preRuns: "Exécutée : les valeurs où la condition est vraie et dont le résultat est voulu, {r}.",
      preRunsNoCond: "Sans condition, l'instruction s'applique partout : les antécédents sont {r}.",
      preStays: "Ignorée : les valeurs où la condition est fausse et qui sont déjà voulues, {t}.",
      preTotal: "Au total, <b>{c}</b> valeur(s) avant l'instruction mènent à une valeur voulue.",
      preNone: "aucune",
      legendPre: ["valeur voulue", "antécédent : instruction exécutée", "antécédent : instruction ignorée", "zone où la condition est vraie"],
      clear: "Vider",
      backStep: "◀ Remonter d'une ligne", backAll: "Jusqu'au début", backReset: "Recommencer",
      backEnd: "fin",
      backRow: "{c} int. · {v} val.",
      backStart: "Après la dernière ligne, une seule valeur est voulue : <b>2026</b>. Chaque clic remonte d'une ligne dans le programme.",
      backInfo: "Ligne {i} : <code>{code}</code>. Voulues après : {w}. ",
      backRuns: "Exécutée sur {r}. ",
      backStays: "Ignorée sur {t}. ",
      backTotal: "Voulues avant la ligne {i} : <b>{c}</b> valeur(s) en {k} intervalle(s).",
      backDone: " C'est l'ensemble cherché : <b>{c}</b> valeurs de départ donnent 2026.",
      legendBack: ["antécédents : instruction exécutée", "antécédents : instruction ignorée", "lignes déjà traitées"],
      costAxis: "nombre de morceaux ou d'intervalles (échelle logarithmique)",
      costLine: "ligne du programme",
      legendCost2: ["sens direct : morceaux après la ligne", "sens inverse : intervalles avant la ligne"],
      costStop: "arrêté",
      costHover: "Ligne {i} : {f} ; {b}.",
      costF: "{v} morceau(x) en sens direct", costFStop: "sens direct arrêté",
      costB: "{v} intervalle(s) en sens inverse",
      costHint: "Survoler le graphique pour lire les valeurs.",
      result2: "Valeurs de départ qui donnent {i} : <b>{c}</b>, en {k} intervalle(s).",
      firstIv: "Premiers intervalles : {l}.",
    },
    en: {
      start: "Starting value",
      next: "Next line ▶", all: "Run everything", reset: "Start again",
      thLine: "#", thInstr: "Instruction", thCond: "Condition", thAcc: "acc after",
      noCond: "—", condTrue: "true", condFalse: "false",
      traceStart: "The accumulator holds the starting value, <b>{v}</b>. No line has been run yet.",
      traceNoCond: "Line {i}: no condition, the instruction is run. ",
      traceTrue: "Line {i}: the condition <code>acc {op} {b}</code> holds for acc = {v}, so the instruction is run. ",
      traceFalse: "Line {i}: the condition <code>acc {op} {b}</code> does not hold for acc = {v}; the instruction is skipped and acc stays at <b>{v}</b>.",
      traceAdd: "acc = {a} + {x} = <b>{r}</b>.",
      traceSub: "acc = {x} − {a} = <b>{r}</b>, the mirror image of {a} about {x}/2 = {h}.",
      traceEnd: " The program is over: the location is <b>{r}</b>.",
      legendTrace: ["value before the line", "value after", "range where the condition holds", "centre of symmetry X/2"],
      kindAdd: "acc = acc + X", kindSub: "acc = X − acc",
      condNone: "no condition", condLt: "if acc < Y", condGt: "if acc > Y",
      presets: "Examples:", pTrans: "translation", pSym: "reflection", pFold: "fold", pShift: "overlap",
      before: "before", after: "after",
      opsInfo: "<b>{m}</b> of {n} values change, {s} stay in place. Distinct values after the instruction: <b>{d}</b>.",
      opsCollide: " {c} resulting value(s) receive two starting values (in red): we can no longer tell where they came from.",
      opsNone: " No resulting value is reached twice: the instruction can be undone on this range.",
      legendOps: ["moved value", "unchanged value", "value reached twice", "range where the condition holds"],
      flowWindow: "Starting values: from", flowTo: "to", flowApply: "Show",
      flowFold: "From 400 to 520", flowAround: "Around 2026", flowFar: "Around −1107",
      flowStart: "start", flowDistinct: "{d} val.",
      flowInfo: "Value followed: <b>{s}</b> → <b>{e}</b>. It shares its final location with {k} other starting value(s) of the range.",
      flowInfoAlone: "Value followed: <b>{s}</b> → <b>{e}</b>. No other starting value of the range ends at the same location.",
      flowSummary: " {n} starting values, {d} distinct locations at the end.",
      flowTooMany: "The range is limited to {m} values.",
      flowHelp: "Clicking on the figure chooses the value followed.",
      legendFlow: ["small starting values", "large starting values", "value followed"],
      gLines: "Lines run", gRange: "Range:", gWhole: "From −1,500 to 7,000", gFold: "From 380 to 540", gNear: "From 1,990 to 2,060",
      gInfo: "{w} inputs, <b>{d}</b> distinct output values, <b>{p}</b> piece(s) of slope +1 or −1.",
      gHover: "Starting with acc = {x} gives <b>{y}</b> after {k} line(s).",
      gHoverHint: "Hover over the curve to read a value.",
      gAxisX: "starting value", gAxisY: "acc after k lines",
      legendGraph: ["acc after k lines", "line y = x", "starting value 2026"],
      item: "Item number", compute: "Run", useExample: "Restore the example",
      result: "Location of item {i}: <b>{r}</b>.",
      stats: "{n} instructions, {c} of them with a condition; {e} were run. Largest absolute value taken by acc: {m}.",
      showTrace: "Show the full trace",
      errLine: "Line {n} cannot be read: “{l}”.",
      errEmpty: "No instruction found.",
      errItem: "The item number must be an integer.",
      executed: "run", skipped: "skipped",
      gTarget: "y = 2026",
      gHits: " Starting values in the range that give 2026 after {k} line(s): <b>{c}</b>.",
      preHelp: "Clicking a value on the bottom line adds it to the set of wanted values, or removes it.",
      preWanted: "Values wanted after the instruction: {w}.",
      preRuns: "Run: the values where the condition holds and whose result is wanted, {r}.",
      preRunsNoCond: "Without a condition the instruction applies everywhere: the preimages are {r}.",
      preStays: "Skipped: the values where the condition fails and which are already wanted, {t}.",
      preTotal: "In all, <b>{c}</b> value(s) before the instruction lead to a wanted value.",
      preNone: "none",
      legendPre: ["wanted value", "preimage: instruction run", "preimage: instruction skipped", "range where the condition holds"],
      clear: "Clear",
      backStep: "◀ Go up one line", backAll: "Up to the start", backReset: "Start again",
      backEnd: "end",
      backRow: "{c} int. · {v} val.",
      backStart: "After the last line, a single value is wanted: <b>2026</b>. Each click goes up one line in the program.",
      backInfo: "Line {i}: <code>{code}</code>. Wanted after it: {w}. ",
      backRuns: "Run on {r}. ",
      backStays: "Skipped on {t}. ",
      backTotal: "Wanted before line {i}: <b>{c}</b> value(s) in {k} interval(s).",
      backDone: " This is the set we were looking for: <b>{c}</b> starting values give 2026.",
      legendBack: ["preimages: instruction run", "preimages: instruction skipped", "lines already handled"],
      costAxis: "number of pieces or intervals (logarithmic scale)",
      costLine: "line of the program",
      legendCost2: ["forwards: pieces after the line", "backwards: intervals before the line"],
      costStop: "stopped",
      costHover: "Line {i}: {f}; {b}.",
      costF: "{v} piece(s) forwards", costFStop: "forward run stopped",
      costB: "{v} interval(s) backwards",
      costHint: "Hover over the chart to read the values.",
      result2: "Starting values that give {i}: <b>{c}</b>, in {k} interval(s).",
      firstIv: "First intervals: {l}.",
    },
  }[lang];

  function fmt(s, v) { return s.replace(/\{(\w+)\}/g, function (_, k) { return v[k]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function n(v) { return nf.format(v); }

  var EXAMPLE = [
    "acc = acc + 48 if acc < 460",
    "acc = 1538 - acc",
    "acc = 2109 - acc if acc > 1055",
    "acc = acc + 513",
    "acc = acc + -8 if acc > 1554",
    "acc = 3937 - acc",
    "acc = 4773 - acc if acc > 2385",
    "acc = acc + 1 if acc > 2380",
    "acc = 4765 - acc if acc < 2382",
    "acc = acc + -1 if acc < 2384",
    "acc = 4769 - acc if acc < 2385",
    "acc = acc + -359",
  ].join("\n");
  var ITEM = 2026;

  /* --- Même logique que solution.py -------------------------------------- */

  var LINE = /^acc = (?:acc \+ (-?\d+)|(-?\d+) - acc)(?: if acc ([<>]) (-?\d+))?$/;

  // `num` convertit un nombre écrit en valeur : Number pour les figures, BigInt pour l'outil.
  function parse(text, num) {
    num = num || Number;
    var program = [];
    text.replace(/\r/g, "").split("\n").forEach(function (raw, i) {
      var line = raw.trim();
      if (!line) return;
      var m = LINE.exec(line);
      if (!m) { var e = new Error(fmt(T.errLine, { n: i + 1, l: esc(line) })); e.known = true; throw e; }
      program.push({
        kind: m[1] != null ? "add" : "sub",
        x: num(m[1] != null ? m[1] : m[2]),
        op: m[3] || null,
        bound: m[4] != null ? num(m[4]) : null,
        text: line,
      });
    });
    return program;
  }
  function applies(acc, ins) {
    if (!ins.op) return true;
    return ins.op === "<" ? acc < ins.bound : acc > ins.bound;
  }
  function run1(acc, ins) {
    if (!applies(acc, ins)) return acc;
    return ins.kind === "add" ? acc + ins.x : ins.x - acc;
  }
  function execute(program, acc, upTo) {
    var k = upTo == null ? program.length : upTo;
    for (var i = 0; i < k; i++) acc = run1(acc, program[i]);
    return acc;
  }

  // Partie 2 : intervalles d'entiers [lo, hi]. `one` vaut 1 (Number) ou 1n (BigInt).
  function cmp(a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0; }
  function merge(iv, one) {
    var out = [];
    iv.slice().sort(cmp).forEach(function (p) {
      var last = out[out.length - 1];
      if (last && p[0] <= last[1] + one) { if (p[1] > last[1]) last[1] = p[1]; }
      else out.push([p[0], p[1]]);
    });
    return out;
  }
  // Les parties des intervalles où la condition est vraie, et le reste.
  function split(iv, op, bound, one) {
    var holds = [], fails = [], cut = op === "<" ? bound - one : bound;
    iv.forEach(function (p) {
      var low = [p[0], p[1] < cut ? p[1] : cut], high = [p[0] > cut + one ? p[0] : cut + one, p[1]];
      if (low[0] <= low[1]) (op === "<" ? holds : fails).push(low);
      if (high[0] <= high[1]) (op === "<" ? fails : holds).push(high);
    });
    return { holds: holds, fails: fails };
  }
  // Une étape à rebours : les valeurs avant l'instruction qui mènent à `wanted`.
  function stepBack(wanted, ins, one) {
    var moved = wanted.map(function (p) {
      return ins.kind === "add" ? [p[0] - ins.x, p[1] - ins.x] : [ins.x - p[1], ins.x - p[0]];
    });
    if (!ins.op) return { runs: merge(moved, one), stays: [], wanted: merge(moved, one) };
    var runs = merge(split(moved, ins.op, ins.bound, one).holds, one);
    var stays = merge(split(wanted, ins.op, ins.bound, one).fails, one);
    return { runs: runs, stays: stays, wanted: merge(runs.concat(stays), one) };
  }
  function preimage(program, target, one) {
    var wanted = [[target, target]];
    for (var i = program.length - 1; i >= 0; i--) wanted = stepBack(wanted, program[i], one).wanted;
    return wanted;
  }
  function size(iv, one) {
    return iv.reduce(function (t, p) { return t + (p[1] - p[0] + one); }, one - one);
  }
  function ivText(iv, max) {
    if (!iv.length) return T.preNone;
    var parts = iv.slice(0, max || 8).map(function (p) {
      return p[0] === p[1] ? n(p[0]) : "[" + n(p[0]) + (lang === "fr" ? " ; " : ", ") + n(p[1]) + "]";
    });
    return parts.join(lang === "fr" ? " ∪ " : " ∪ ") + (iv.length > (max || 8) ? " ∪ …" : "");
  }

  var PROGRAM = parse(EXAMPLE);

  /* --- Outils de dessin ---------------------------------------------------- */

  // Graduations « rondes » entre lo et hi, environ `count` d'entre elles.
  function ticks(lo, hi, count) {
    var span = hi - lo, raw = span / (count || 6), mag = Math.pow(10, Math.floor(Math.log10(raw)));
    var step = [1, 2, 5, 10].map(function (k) { return k * mag; }).find(function (s) { return s >= raw; });
    var out = [];
    for (var t = Math.ceil(lo / step) * step; t <= hi; t += step) out.push(Math.round(t) + 0);
    return out;
  }
  function legend(items) {
    return '<div class="legend" style="margin-top:.6rem">' + items.map(function (it) {
      return '<span><span class="sw ' + it[0] + '"></span>' + it[1] + "</span>";
    }).join("") + "</div>";
  }
  function codeText(s) { return esc(s).replace(/ - acc/, " − acc"); }

  /* --- Figure 1 : exécution pas à pas ------------------------------------ */

  (function () {
    var fig = document.getElementById("fig-trace");
    if (!fig) return;
    var stage = $(".stage", fig);
    var rows = PROGRAM.map(function (ins, i) {
      return '<tr data-i="' + i + '"><td class="n">' + (i + 1) + "</td><td>" + codeText(ins.text) +
        '</td><td class="state"></td><td class="n acc"></td></tr>';
    }).join("");
    stage.innerHTML =
      '<div class="acc-field"><label>' + T.start + ' <input type="number" step="1" value="' + ITEM + '"></label></div>' +
      '<div class="trace-table"><table class="codes trace"><thead><tr><th>' + T.thLine + "</th><th>" + T.thInstr +
      "</th><th>" + T.thCond + '</th><th class="n">' + T.thAcc + "</th></tr></thead><tbody>" + rows + "</tbody></table></div>" +
      '<svg class="numline" viewBox="0 0 640 130" role="img"></svg>' +
      legend([["nl-before", T.legendTrace[0]], ["nl-after", T.legendTrace[1]], ["nl-zone", T.legendTrace[2]], ["nl-mid", T.legendTrace[3]]]) +
      '<div class="step-caption"><p></p></div>' +
      '<div class="controls"><button type="button" class="btn primary">' + T.next + '</button>' +
      '<button type="button" class="btn">' + T.all + '</button><button type="button" class="btn">' + T.reset + "</button></div>";

    var input = $("input", stage), svg = $("svg", stage), cap = $(".step-caption p", stage);
    var btns = stage.querySelectorAll(".controls .btn");
    var trs = stage.querySelectorAll("tbody tr");
    var values, pos, lo, hi;

    function restart() {
      var v = parseInt(input.value, 10);
      if (!isFinite(v)) v = ITEM;
      values = [v];
      PROGRAM.forEach(function (ins) { values.push(run1(values[values.length - 1], ins)); });
      // Une seule échelle pour toute l'exécution, qui contient aussi les bornes et les centres.
      var pts = values.slice();
      PROGRAM.forEach(function (ins) {
        if (ins.op) pts.push(ins.bound);
        if (ins.kind === "sub") pts.push(ins.x / 2);
      });
      lo = Math.min.apply(null, pts); hi = Math.max.apply(null, pts);
      var pad = (hi - lo) * 0.06 || 10;
      lo -= pad; hi += pad;
      pos = 0;
      draw();
    }

    function X(v) { return 20 + (v - lo) / (hi - lo) * 600; }

    function draw() {
      var y = 92, s = "";
      s += '<defs><marker id="d11-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">' +
        '<path class="arrowhead" d="M0,0 L10,5 L0,10 z"/></marker></defs>';
      var ins = pos > 0 ? PROGRAM[pos - 1] : null;
      if (ins && ins.op) {
        var b = X(ins.bound), x0 = ins.op === "<" ? 20 : b, x1 = ins.op === "<" ? b : 620;
        s += '<rect class="zone" x="' + x0 + '" y="' + (y - 14) + '" width="' + (x1 - x0) + '" height="28"/>';
        s += '<circle class="bound" cx="' + b + '" cy="' + y + '" r="4"/>';
        s += '<text class="lbl" x="' + b + '" y="' + (y + 30) + '">Y = ' + n(ins.bound) + "</text>";
      }
      s += '<line class="axis" x1="20" y1="' + y + '" x2="620" y2="' + y + '"/>';
      ticks(lo, hi, 7).forEach(function (t) {
        s += '<line class="tick" x1="' + X(t) + '" y1="' + (y - 4) + '" x2="' + X(t) + '" y2="' + (y + 4) + '"/>' +
          '<text class="tick" x="' + X(t) + '" y="' + (y + 16) + '">' + n(t) + "</text>";
      });
      var cur = values[pos];
      if (ins) {
        var prev = values[pos - 1];
        if (ins.kind === "sub" && applies(prev, ins)) {
          var h = X(ins.x / 2);
          s += '<line class="mid" x1="' + h + '" y1="18" x2="' + h + '" y2="' + (y + 10) + '"/>' +
            '<text class="lbl mid" x="' + h + '" y="12">X/2 = ' + n(ins.x / 2) + "</text>";
        }
        if (prev !== cur) {
          var a = X(prev), c = X(cur), top = y - 28 - Math.min(40, Math.abs(c - a) / 4);
          s += '<path class="jump" d="M' + a + "," + (y - 6) + " Q" + (a + c) / 2 + "," + top + " " + c + "," + (y - 6) + '" marker-end="url(#d11-arrow)"/>';
          s += '<circle class="before" cx="' + a + '" cy="' + y + '" r="5"/>';
        }
      }
      s += '<circle class="after" cx="' + X(cur) + '" cy="' + y + '" r="6"/>' +
        '<text class="val" x="' + X(cur) + '" y="' + (y - 12) + '">' + n(cur) + "</text>";
      svg.innerHTML = s;

      trs.forEach(function (tr, i) {
        var done = i < pos, p = PROGRAM[i], ran = done && applies(values[i], p);
        tr.className = (i === pos - 1 ? "now" : "") + (done && !ran ? " skipped" : "") + (!done ? " todo" : "");
        tr.querySelector(".state").textContent = !done ? "" : !p.op ? T.noCond : ran ? T.condTrue : T.condFalse;
        tr.querySelector(".acc").textContent = done ? n(values[i + 1]) : "";
      });

      if (!ins) cap.innerHTML = fmt(T.traceStart, { v: n(cur) });
      else {
        var pv = values[pos - 1], text;
        if (!applies(pv, ins)) text = fmt(T.traceFalse, { i: pos, op: ins.op === "<" ? "&lt;" : "&gt;", b: n(ins.bound), v: n(pv) });
        else {
          text = ins.op ? fmt(T.traceTrue, { i: pos, op: ins.op === "<" ? "&lt;" : "&gt;", b: n(ins.bound), v: n(pv) }) : fmt(T.traceNoCond, { i: pos });
          text += ins.kind === "add" ? fmt(T.traceAdd, { a: n(pv), x: ins.x < 0 ? "(" + n(ins.x) + ")" : n(ins.x), r: n(cur) })
            : fmt(T.traceSub, { a: pv < 0 ? "(" + n(pv) + ")" : n(pv), x: n(ins.x), r: n(cur), h: n(ins.x / 2) });
        }
        if (pos === PROGRAM.length) text += fmt(T.traceEnd, { r: n(cur) });
        cap.innerHTML = text;
      }
      btns[0].disabled = btns[1].disabled = pos === PROGRAM.length;
    }

    btns[0].addEventListener("click", function () { if (pos < PROGRAM.length) { pos++; draw(); } });
    btns[1].addEventListener("click", function () { pos = PROGRAM.length; draw(); });
    btns[2].addEventListener("click", restart);
    input.addEventListener("change", restart);
    restart();
  })();

  /* --- Figure 2 : une instruction appliquée à toute une plage ----------- */

  (function () {
    var fig = document.getElementById("fig-ops");
    if (!fig) return;
    var stage = $(".stage", fig);
    var LO = -10, HI = 30, FIRST = 0, LAST = 20;
    var state = { kind: "sub", x: 24, op: ">", bound: 12 };
    var PRESETS = [
      [T.pTrans, { kind: "add", x: 6, op: null, bound: 10 }],
      [T.pSym, { kind: "sub", x: 20, op: null, bound: 10 }],
      [T.pFold, { kind: "sub", x: 24, op: ">", bound: 12 }],
      [T.pShift, { kind: "add", x: 5, op: "<", bound: 8 }],
    ];
    stage.innerHTML =
      '<p class="ops-code"><code></code></p>' +
      '<svg class="ops" viewBox="0 0 640 210" role="img"></svg>' +
      legend([["ops-moved", T.legendOps[0]], ["ops-still", T.legendOps[1]], ["ops-twice", T.legendOps[2]], ["nl-zone", T.legendOps[3]]]) +
      '<p class="ops-info"></p>' +
      '<div class="controls">' +
      '<button type="button" class="btn" data-kind="add">' + T.kindAdd + '</button>' +
      '<button type="button" class="btn" data-kind="sub">' + T.kindSub + "</button>" +
      '<select aria-label="condition"><option value="">' + T.condNone + '</option><option value="&lt;">' + T.condLt +
      '</option><option value="&gt;">' + T.condGt + "</option></select></div>" +
      '<div class="slider"><label>X</label><input type="range" class="sx" step="1"><output class="ox"></output></div>' +
      '<div class="slider"><label>Y</label><input type="range" class="sy" min="0" max="20" step="1"><output class="oy"></output></div>' +
      '<div class="controls"><span class="muted">' + T.presets + "</span>" + PRESETS.map(function (p, i) {
        return '<button type="button" class="btn" data-p="' + i + '">' + p[0] + "</button>";
      }).join("") + "</div>";

    var svg = $("svg", stage), sx = $(".sx", stage), sy = $(".sy", stage), sel = $("select", stage);
    var kindBtns = stage.querySelectorAll("[data-kind]");

    function X(v) { return 20 + (v - LO) / (HI - LO) * 600; }
    function setRange() {
      if (state.kind === "add") { sx.min = -10; sx.max = 10; } else { sx.min = 10; sx.max = 30; }
    }
    function sync() {
      setRange();
      sx.value = state.x; sy.value = state.bound; sel.value = state.op || "";
      sy.disabled = !state.op;
      kindBtns.forEach(function (b) { b.classList.toggle("primary", b.dataset.kind === state.kind); });
      draw();
    }

    function draw() {
      var ins = { kind: state.kind, x: state.x, op: state.op, bound: state.bound };
      ins.text = (ins.kind === "add" ? "acc = acc + " + ins.x : "acc = " + ins.x + " - acc") +
        (ins.op ? " if acc " + ins.op + " " + ins.bound : "");
      $(".ops-code code", stage).innerHTML = codeText(ins.text);
      $(".ox", stage).textContent = n(state.x);
      $(".oy", stage).textContent = state.op ? n(state.bound) : "—";

      var top = 46, bot = 168, s = "", hits = {}, moved = 0, v;
      for (v = FIRST; v <= LAST; v++) { var r = run1(v, ins); hits[r] = (hits[r] || 0) + 1; }
      if (ins.op) {
        var b = X(ins.bound), x0 = ins.op === "<" ? X(FIRST) - 8 : b, x1 = ins.op === "<" ? b : X(LAST) + 8;
        s += '<rect class="zone" x="' + x0 + '" y="' + (top - 12) + '" width="' + Math.max(0, x1 - x0) + '" height="24"/>' +
          '<circle class="bound" cx="' + b + '" cy="' + top + '" r="4"/>' +
          '<text class="lbl" x="' + b + '" y="' + (top - 18) + '">Y</text>';
      }
      if (ins.kind === "sub") {
        var h = X(ins.x / 2);
        s += '<line class="mid" x1="' + h + '" y1="' + (top - 6) + '" x2="' + h + '" y2="' + (bot + 6) + '"/>' +
          '<text class="lbl mid" x="' + h + '" y="' + (bot + 34) + '">X/2 = ' + n(ins.x / 2) + "</text>";
      }
      [top, bot].forEach(function (y, k) {
        s += '<line class="axis" x1="20" y1="' + y + '" x2="620" y2="' + y + '"/>' +
          '<text class="side" x="20" y="' + (y - 8) + '">' + (k ? T.after : T.before) + "</text>";
      });
      for (var t = LO; t <= HI; t += 5) {
        s += '<text class="tick" x="' + X(t) + '" y="' + (bot + 16) + '">' + n(t) + "</text>";
      }
      for (v = FIRST; v <= LAST; v++) {
        var w = run1(v, ins), ch = w !== v;
        if (ch) moved++;
        s += '<line class="link' + (ch ? " moved" : "") + '" x1="' + X(v) + '" y1="' + (top + 4) + '" x2="' + X(w) + '" y2="' + (bot - 4) + '"/>';
      }
      for (v = FIRST; v <= LAST; v++) {
        s += '<circle class="dot' + (applies(v, ins) && run1(v, ins) !== v ? " moved" : "") + '" cx="' + X(v) + '" cy="' + top + '" r="4"/>';
      }
      var twice = 0;
      Object.keys(hits).forEach(function (k) {
        var c = hits[k];
        if (c > 1) twice++;
        s += '<circle class="dot' + (c > 1 ? " twice" : "") + '" cx="' + X(+k) + '" cy="' + bot + '" r="' + (c > 1 ? 5.5 : 4) + '"/>';
      });
      svg.innerHTML = s;
      var count = LAST - FIRST + 1;
      $(".ops-info", stage).innerHTML = fmt(T.opsInfo, { m: moved, n: count, s: count - moved, d: Object.keys(hits).length }) +
        (twice ? fmt(T.opsCollide, { c: twice }) : T.opsNone);
    }

    kindBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        if (state.kind === b.dataset.kind) return;
        state.kind = b.dataset.kind;
        state.x = state.kind === "add" ? 6 : 20;
        sync();
      });
    });
    sel.addEventListener("change", function () { state.op = sel.value || null; sync(); });
    sx.addEventListener("input", function () { state.x = +sx.value; draw(); });
    sy.addEventListener("input", function () { state.bound = +sy.value; draw(); });
    stage.querySelectorAll("[data-p]").forEach(function (b) {
      b.addEventListener("click", function () {
        var p = PRESETS[+b.dataset.p][1];
        state = { kind: p.kind, x: p.x, op: p.op, bound: p.bound };
        sync();
      });
    });
    sync();
  })();

  /* --- Figure 3 : le programme sur une plage de valeurs de départ ------- */

  (function () {
    var fig = document.getElementById("fig-flow");
    if (!fig) return;
    var stage = $(".stage", fig);
    var MAX = 401, W = 640, LEFT = 46, RIGHT = 64, TOP = 16, GAP = 34;
    var rowsCount = PROGRAM.length + 1, H = TOP + (rowsCount - 1) * GAP + 30;
    stage.innerHTML =
      '<div class="controls" style="margin-top:0"><label class="acc-field">' + T.flowWindow +
      ' <input type="number" class="from" step="1"> ' + T.flowTo + ' <input type="number" class="to" step="1"></label>' +
      '<button type="button" class="btn primary go">' + T.flowApply + "</button></div>" +
      '<div class="controls">' +
      '<button type="button" class="btn" data-w="400,520">' + T.flowFold + "</button>" +
      '<button type="button" class="btn" data-w="1996,2056">' + T.flowAround + "</button>" +
      '<button type="button" class="btn" data-w="-1137,-1077">' + T.flowFar + "</button></div>" +
      '<svg class="flow" viewBox="0 0 ' + W + " " + H + '" role="img"></svg>' +
      legend([["flow-lo", T.legendFlow[0]], ["flow-hi", T.legendFlow[1]], ["flow-sel", T.legendFlow[2]]]) +
      '<p class="flow-info"></p><p class="muted flow-help">' + T.flowHelp + "</p>";

    var svg = $("svg", stage), from = $(".from", stage), to = $(".to", stage);
    var starts, paths, mins, maxs, scale, chosen;

    function load(a, b) {
      a = Math.round(a); b = Math.round(b);
      if (!isFinite(a) || !isFinite(b)) return;
      if (b < a) { var t = a; a = b; b = t; }
      var note = "";
      if (b - a + 1 > MAX) { b = a + MAX - 1; note = fmt(T.flowTooMany, { m: MAX }); }
      from.value = a; to.value = b;
      starts = [];
      for (var v = a; v <= b; v++) starts.push(v);
      paths = starts.map(function (s) {
        var p = [s];
        PROGRAM.forEach(function (ins) { p.push(run1(p[p.length - 1], ins)); });
        return p;
      });
      mins = []; maxs = [];
      for (var r = 0; r < rowsCount; r++) {
        var col = paths.map(function (p) { return p[r]; });
        mins.push(Math.min.apply(null, col)); maxs.push(Math.max.apply(null, col));
      }
      // Même échelle pour toutes les lignes ; chaque ligne est recentrée sur ses propres valeurs.
      var span = Math.max.apply(null, maxs.map(function (m, i) { return m - mins[i]; })) || 1;
      scale = (W - LEFT - RIGHT - 16) / span;
      chosen = starts.indexOf(ITEM) >= 0 ? ITEM : starts[Math.floor(starts.length / 2)];
      draw(note);
    }

    function X(v, r) {
      var width = (maxs[r] - mins[r]) * scale;
      return LEFT + 8 + (W - LEFT - RIGHT - 16 - width) / 2 + (v - mins[r]) * scale;
    }
    function Y(r) { return TOP + r * GAP; }

    function draw(note) {
      var s = "";
      for (var r = 0; r < rowsCount; r++) {
        var distinct = new Set(paths.map(function (p) { return p[r]; })).size;
        s += '<line class="axis" x1="' + LEFT + '" y1="' + Y(r) + '" x2="' + (W - RIGHT) + '" y2="' + Y(r) + '"/>' +
          '<text class="side" x="' + (LEFT - 6) + '" y="' + (Y(r) + 4) + '">' + (r ? "L" + r : T.flowStart) + "</text>" +
          '<text class="rng" x="' + (W - RIGHT + 6) + '" y="' + (Y(r) - 2) + '">' + n(mins[r]) + "</text>" +
          '<text class="rng" x="' + (W - RIGHT + 6) + '" y="' + (Y(r) + 9) + '">' + fmt(T.flowDistinct, { d: distinct }) + "</text>";
      }
      var last = starts.length - 1 || 1;
      paths.forEach(function (p, i) {
        var pct = Math.round(100 - i / last * 100);
        s += '<polyline class="path" style="stroke:color-mix(in srgb, var(--accent) ' + pct + '%, var(--gold))" points="' +
          p.map(function (v, r) { return X(v, r).toFixed(1) + "," + Y(r); }).join(" ") + '"/>';
      });
      var cp = paths[starts.indexOf(chosen)];
      s += '<polyline class="path sel" points="' + cp.map(function (v, r) { return X(v, r).toFixed(1) + "," + Y(r); }).join(" ") + '"/>';
      cp.forEach(function (v, r) {
        s += '<circle class="sel" cx="' + X(v, r) + '" cy="' + Y(r) + '" r="3.5"/>' +
          '<text class="val" x="' + X(v, r) + '" y="' + (Y(r) - 6) + '">' + n(v) + "</text>";
      });
      svg.innerHTML = s;
      var end = cp[cp.length - 1], same = paths.filter(function (p) { return p[p.length - 1] === end; }).length - 1;
      var distinctEnd = new Set(paths.map(function (p) { return p[p.length - 1]; })).size;
      $(".flow-info", stage).innerHTML =
        (same ? fmt(T.flowInfo, { s: n(chosen), e: n(end), k: same }) : fmt(T.flowInfoAlone, { s: n(chosen), e: n(end) })) +
        fmt(T.flowSummary, { n: starts.length, d: distinctEnd }) + (note ? " " + note : "");
    }

    svg.addEventListener("click", function (ev) {
      var pt = svg.createSVGPoint();
      pt.x = ev.clientX; pt.y = ev.clientY;
      var p = pt.matrixTransform(svg.getScreenCTM().inverse());
      // La ligne la plus proche du clic, puis la valeur de départ dont le chemin y passe au plus près.
      var r = Math.max(0, Math.min(rowsCount - 1, Math.round((p.y - TOP) / GAP)));
      var best = 0, bd = Infinity;
      paths.forEach(function (path, i) {
        var d = Math.abs(X(path[r], r) - p.x);
        if (d < bd) { bd = d; best = i; }
      });
      chosen = starts[best];
      draw("");
    });
    $(".go", stage).addEventListener("click", function () { load(+from.value, +to.value); });
    stage.querySelectorAll("[data-w]").forEach(function (b) {
      b.addEventListener("click", function () {
        var w = b.dataset.w.split(",");
        load(+w[0], +w[1]);
      });
    });
    load(400, 520);
  })();

  /* --- Figure 4 : le programme comme une fonction ------------------------ */

  (function () {
    var fig = document.getElementById("fig-graph");
    if (!fig) return;
    var stage = $(".stage", fig);
    var W = 640, H = 360, L = 62, R = 14, TOP = 14, B = 44;
    var RANGES = [[-1500, 7000, T.gWhole], [380, 540, T.gFold], [1990, 2060, T.gNear]];
    stage.innerHTML =
      '<div class="slider"><label>' + T.gLines + '</label><input type="range" class="sk" min="0" max="' + PROGRAM.length +
      '" step="1" value="' + PROGRAM.length + '"><output class="ok"></output></div>' +
      '<div class="controls" style="margin-top:.2rem"><span class="muted">' + T.gRange + "</span>" + RANGES.map(function (r, i) {
        return '<button type="button" class="btn" data-r="' + i + '">' + r[2] + "</button>";
      }).join("") + "</div>" +
      '<svg class="graph" viewBox="0 0 ' + W + " " + H + '" role="img"></svg>' +
      legend([["g-curve", T.legendGraph[0]], ["g-diag", T.legendGraph[1]], ["g-item", T.legendGraph[2]], ["g-target", T.gTarget]]) +
      '<p class="g-info"></p><p class="g-hover muted">' + T.gHoverHint + "</p>";

    var svg = $("svg", stage), sk = $(".sk", stage);
    var range = 0, xs, table, ylo, yhi;

    function load(i) {
      range = i;
      stage.querySelectorAll("[data-r]").forEach(function (b) { b.classList.toggle("primary", +b.dataset.r === i); });
      var a = RANGES[i][0], b = RANGES[i][1];
      xs = [];
      for (var x = a; x <= b; x++) xs.push(x);
      // table[k][j] : valeur après k lignes pour la valeur de départ xs[j].
      table = [xs.slice()];
      PROGRAM.forEach(function (ins, k) {
        table.push(table[k].map(function (v) { return run1(v, ins); }));
      });
      draw();
    }
    // Échelle verticale adaptée aux valeurs atteintes après k lignes : avec une échelle commune,
    // les plis, qui resserrent les valeurs, deviendraient invisibles.
    function scaleFor(row) {
      ylo = Math.min.apply(null, row); yhi = Math.max.apply(null, row);
      var pad = (yhi - ylo) * 0.06 || 5;
      ylo -= pad; yhi += pad;
    }
    function PX(x) { return L + (x - xs[0]) / (xs[xs.length - 1] - xs[0]) * (W - L - R); }
    function PY(y) { return TOP + (yhi - y) / (yhi - ylo) * (H - TOP - B); }

    function draw(hoverJ) {
      var k = +sk.value, row = table[k], s = "";
      scaleFor(row);
      $(".ok", stage).textContent = k + " / " + PROGRAM.length;
      ticks(ylo, yhi, 6).forEach(function (t) {
        s += '<line class="grid" x1="' + L + '" y1="' + PY(t) + '" x2="' + (W - R) + '" y2="' + PY(t) + '"/>' +
          '<text class="tick end" x="' + (L - 6) + '" y="' + (PY(t) + 4) + '">' + n(t) + "</text>";
      });
      ticks(xs[0], xs[xs.length - 1], 7).forEach(function (t) {
        s += '<line class="grid" x1="' + PX(t) + '" y1="' + TOP + '" x2="' + PX(t) + '" y2="' + (H - B) + '"/>' +
          '<text class="tick" x="' + PX(t) + '" y="' + (H - B + 16) + '">' + n(t) + "</text>";
      });
      s += '<text class="axis-title" x="' + ((L + W - R) / 2) + '" y="' + (H - 6) + '">' + T.gAxisX + "</text>";
      s += '<text class="axis-title" transform="translate(12 ' + ((TOP + H - B) / 2) + ') rotate(-90)">' + T.gAxisY + "</text>";
      // La droite y = x, coupée au cadre.
      var d0 = Math.max(xs[0], ylo), d1 = Math.min(xs[xs.length - 1], yhi);
      if (d1 > d0) s += '<line class="diag" x1="' + PX(d0) + '" y1="' + PY(d0) + '" x2="' + PX(d1) + '" y2="' + PY(d1) + '"/>';
      if (ITEM > ylo && ITEM < yhi) {
        s += '<line class="target" x1="' + L + '" y1="' + PY(ITEM) + '" x2="' + (W - R) + '" y2="' + PY(ITEM) + '"/>' +
          '<text class="target" x="' + (W - R - 4) + '" y="' + (PY(ITEM) - 4) + '">' + T.gTarget + "</text>";
      }
      var j0 = xs.indexOf(ITEM);
      if (j0 >= 0) {
        s += '<line class="item" x1="' + PX(ITEM) + '" y1="' + TOP + '" x2="' + PX(ITEM) + '" y2="' + (H - B) + '"/>' +
          '<line class="item" x1="' + L + '" y1="' + PY(row[j0]) + '" x2="' + (W - R) + '" y2="' + PY(row[j0]) + '"/>';
      }
      if (xs.length <= 250) {
        // Peu de points : un disque par valeur entière, reliés quand ils sont voisins.
        var seg = "";
        for (var j = 0; j < xs.length; j++) {
          if (j && Math.abs(row[j] - row[j - 1]) === 1) seg += '<line class="curve" x1="' + PX(xs[j - 1]) + '" y1="' + PY(row[j - 1]) + '" x2="' + PX(xs[j]) + '" y2="' + PY(row[j]) + '"/>';
          seg += '<circle class="pt" cx="' + PX(xs[j]) + '" cy="' + PY(row[j]) + '" r="2.2"/>';
        }
        s += seg;
      } else {
        var pts = [], parts = [];
        for (var i = 0; i < xs.length; i++) {
          if (i && Math.abs(row[i] - row[i - 1]) !== 1) { parts.push(pts); pts = []; }
          pts.push(PX(xs[i]).toFixed(1) + "," + PY(row[i]).toFixed(1));
        }
        parts.push(pts);
        parts.forEach(function (p) {
          s += p.length > 1 ? '<polyline class="curve" points="' + p.join(" ") + '"/>' : '<circle class="pt" cx="' + p[0].split(",")[0] + '" cy="' + p[0].split(",")[1] + '" r="1.5"/>';
        });
      }
      if (j0 >= 0) s += '<circle class="item" cx="' + PX(ITEM) + '" cy="' + PY(row[j0]) + '" r="5"/>';
      if (hoverJ != null) s += '<circle class="hover" cx="' + PX(xs[hoverJ]) + '" cy="' + PY(row[hoverJ]) + '" r="5"/>';
      s += '<rect class="catch" x="' + L + '" y="' + TOP + '" width="' + (W - L - R) + '" height="' + (H - TOP - B) + '"/>';
      svg.innerHTML = s;

      // Morceaux : suites maximales de valeurs consécutives sur lesquelles la pente vaut toujours +1, ou toujours −1.
      var pieces = 1;
      for (var q = 1; q < row.length; q++) {
        var dq = row[q] - row[q - 1];
        var dp = q > 1 ? row[q - 1] - row[q - 2] : 0;
        if (Math.abs(dq) !== 1 || (Math.abs(dp) === 1 && dq !== dp)) pieces++;
      }
      var hits = row.filter(function (v) { return v === ITEM; }).length;
      $(".g-info", stage).innerHTML = fmt(T.gInfo, { w: n(xs.length), d: n(new Set(row).size), p: n(pieces) }) +
        fmt(T.gHits, { k: k, c: n(hits) });
    }

    svg.addEventListener("mousemove", function (ev) {
      var pt = svg.createSVGPoint();
      pt.x = ev.clientX; pt.y = ev.clientY;
      var p = pt.matrixTransform(svg.getScreenCTM().inverse());
      if (p.x < L || p.x > W - R) return;
      var x = Math.round(xs[0] + (p.x - L) / (W - L - R) * (xs[xs.length - 1] - xs[0]));
      var j = Math.max(0, Math.min(xs.length - 1, x - xs[0])), k = +sk.value;
      draw(j);
      $(".g-hover", stage).innerHTML = fmt(T.gHover, { x: n(xs[j]), y: n(table[k][j]), k: k });
    });
    svg.addEventListener("mouseleave", function () { draw(); $(".g-hover", stage).innerHTML = T.gHoverHint; });
    sk.addEventListener("input", function () { draw(); });
    stage.querySelectorAll("[data-r]").forEach(function (b) {
      b.addEventListener("click", function () { load(+b.dataset.r); });
    });
    load(0);
  })();

  /* --- Figure : les antécédents par une instruction (partie 2) ----------- */

  (function () {
    var fig = document.getElementById("fig-pre");
    if (!fig) return;
    var stage = $(".stage", fig);
    var LO = -10, HI = 30, FIRST = 0, LAST = 20;
    var PRESETS = [
      [T.pTrans, { kind: "add", x: 6, op: null, bound: 10 }],
      [T.pSym, { kind: "sub", x: 20, op: null, bound: 10 }],
      [T.pFold, { kind: "sub", x: 24, op: ">", bound: 12 }],
      [T.pShift, { kind: "add", x: 5, op: "<", bound: 8 }],
    ];
    var ins = { kind: "sub", x: 24, op: ">", bound: 12 }, wanted = new Set([4, 5, 6, 7, 8]);
    stage.innerHTML =
      '<p class="ops-code"><code></code></p>' +
      '<svg class="ops pre" viewBox="0 0 640 210" role="img"></svg>' +
      legend([["pre-want", T.legendPre[0]], ["ops-moved", T.legendPre[1]], ["pre-stay", T.legendPre[2]], ["nl-zone", T.legendPre[3]]]) +
      '<div class="pre-info"></div>' +
      '<div class="slider"><label>X</label><input type="range" class="sx" step="1"><output class="ox"></output></div>' +
      '<div class="slider"><label>Y</label><input type="range" class="sy" min="0" max="20" step="1"><output class="oy"></output></div>' +
      '<div class="controls"><span class="muted">' + T.presets + "</span>" + PRESETS.map(function (p, i) {
        return '<button type="button" class="btn" data-p="' + i + '">' + p[0] + "</button>";
      }).join("") + '<button type="button" class="btn clear">' + T.clear + "</button></div>" +
      '<p class="muted flow-help">' + T.preHelp + "</p>";
    var svg = $("svg", stage), sx = $(".sx", stage), sy = $(".sy", stage);

    function X(v) { return 20 + (v - LO) / (HI - LO) * 600; }
    function sync() {
      if (ins.kind === "add") { sx.min = -10; sx.max = 10; } else { sx.min = 10; sx.max = 30; }
      sx.value = ins.x; sy.value = ins.bound; sy.disabled = !ins.op;
      draw();
    }
    function inIv(v, iv) { return iv.some(function (p) { return v >= p[0] && v <= p[1]; }); }

    function draw() {
      ins.text = (ins.kind === "add" ? "acc = acc + " + ins.x : "acc = " + ins.x + " - acc") +
        (ins.op ? " if acc " + ins.op + " " + ins.bound : "");
      $(".ops-code code", stage).innerHTML = codeText(ins.text);
      $(".ox", stage).textContent = n(ins.x);
      $(".oy", stage).textContent = ins.op ? n(ins.bound) : "—";
      var w = merge(Array.from(wanted).map(function (v) { return [v, v]; }), 1);
      var st = stepBack(w, ins, 1);
      var top = 46, bot = 168, s = "", v;
      if (ins.op) {
        var b = X(ins.bound), x0 = ins.op === "<" ? 20 : b, x1 = ins.op === "<" ? b : 620;
        s += '<rect class="zone" x="' + x0 + '" y="' + (top - 12) + '" width="' + Math.max(0, x1 - x0) + '" height="24"/>' +
          '<circle class="bound" cx="' + b + '" cy="' + top + '" r="4"/>' +
          '<text class="lbl" x="' + b + '" y="' + (top - 18) + '">Y</text>';
      }
      if (ins.kind === "sub") {
        var h = X(ins.x / 2);
        s += '<line class="mid" x1="' + h + '" y1="' + (top - 6) + '" x2="' + h + '" y2="' + (bot + 6) + '"/>' +
          '<text class="lbl mid" x="' + h + '" y="' + (bot + 34) + '">X/2 = ' + n(ins.x / 2) + "</text>";
      }
      [top, bot].forEach(function (y, k) {
        s += '<line class="axis" x1="20" y1="' + y + '" x2="620" y2="' + y + '"/>' +
          '<text class="side" x="20" y="' + (y - 8) + '">' + (k ? T.after : T.before) + "</text>";
      });
      for (var t = LO; t <= HI; t += 5) s += '<text class="tick" x="' + X(t) + '" y="' + (bot + 16) + '">' + n(t) + "</text>";
      for (v = LO; v <= HI; v++) {
        var run = inIv(v, st.runs), stay = inIv(v, st.stays);
        if (run || stay) {
          var r = run1(v, ins);
          s += '<line class="link ' + (run ? "moved" : "stay") + '" x1="' + X(v) + '" y1="' + (top + 4) + '" x2="' + X(r) + '" y2="' + (bot - 4) + '"/>';
        }
      }
      for (v = LO; v <= HI; v++) {
        var cls = inIv(v, st.runs) ? " moved" : inIv(v, st.stays) ? " stay" : " faint";
        s += '<circle class="dot' + cls + '" cx="' + X(v) + '" cy="' + top + '" r="' + (cls === " faint" ? 2 : 4.5) + '"/>';
      }
      for (v = FIRST; v <= LAST; v++) {
        var on = wanted.has(v);
        s += '<g class="pick" data-v="' + v + '"><rect x="' + (X(v) - 7) + '" y="' + (bot - 12) + '" width="14" height="24"/>' +
          '<circle class="dot' + (on ? " want" : "") + '" cx="' + X(v) + '" cy="' + bot + '" r="' + (on ? 5.5 : 3.5) + '"/></g>';
      }
      svg.innerHTML = s;
      var info = "<p>" + fmt(T.preWanted, { w: ivText(w) }) + "</p>";
      if (ins.op) info += "<p>" + fmt(T.preRuns, { r: ivText(st.runs) }) + "</p><p>" + fmt(T.preStays, { t: ivText(st.stays) }) + "</p>";
      else info += "<p>" + fmt(T.preRunsNoCond, { r: ivText(st.runs) }) + "</p>";
      info += "<p>" + fmt(T.preTotal, { c: size(st.wanted, 1) }) + "</p>";
      $(".pre-info", stage).innerHTML = info;
    }

    svg.addEventListener("click", function (ev) {
      var g = ev.target.closest(".pick");
      if (!g) return;
      var v = +g.dataset.v;
      if (wanted.has(v)) wanted.delete(v); else wanted.add(v);
      draw();
    });
    sx.addEventListener("input", function () { ins.x = +sx.value; draw(); });
    sy.addEventListener("input", function () { ins.bound = +sy.value; draw(); });
    stage.querySelectorAll("[data-p]").forEach(function (b) {
      b.addEventListener("click", function () {
        var p = PRESETS[+b.dataset.p][1];
        ins = { kind: p.kind, x: p.x, op: p.op, bound: p.bound };
        sync();
      });
    });
    $(".clear", stage).addEventListener("click", function () { wanted.clear(); draw(); });
    sync();
  })();

  /* --- Figure : l'exemple parcouru à rebours (partie 2) ------------------ */

  (function () {
    var fig = document.getElementById("fig-back");
    if (!fig) return;
    var stage = $(".stage", fig);
    var N = PROGRAM.length, W = 640, LEFT = 46, RIGHT = 92, TOP = 18, GAP = 32, H = TOP + N * GAP + 24;
    // levels[r] : valeurs voulues avant la ligne r + 1 ; levels[N] = {2026}.
    var levels = [], parts = [];
    levels[N] = [[ITEM, ITEM]];
    for (var r = N - 1; r >= 0; r--) {
      var st = stepBack(levels[r + 1], PROGRAM[r], 1);
      levels[r] = st.wanted; parts[r] = st;
    }
    var span = Math.max.apply(null, levels.map(function (iv) { return iv[iv.length - 1][1] - iv[0][0]; })) || 1;
    var plotW = W - LEFT - RIGHT - 16, scale = plotW / span;
    stage.innerHTML =
      '<svg class="flow back" viewBox="0 0 ' + W + " " + H + '" role="img"></svg>' +
      legend([["ops-moved", T.legendBack[0]], ["pre-stay", T.legendBack[1]], ["back-old", T.legendBack[2]]]) +
      '<div class="step-caption"><p></p></div>' +
      '<div class="controls"><button type="button" class="btn primary">' + T.backStep + '</button>' +
      '<button type="button" class="btn">' + T.backAll + '</button><button type="button" class="btn">' + T.backReset + "</button></div>";
    var svg = $("svg", stage), cap = $(".step-caption p", stage), btns = stage.querySelectorAll(".btn");
    var k = 0;

    function Y(row) { return TOP + row * GAP; }
    function X(v, row) {
      var iv = levels[row], lo = iv[0][0], width = (iv[iv.length - 1][1] - lo) * scale;
      return LEFT + 8 + (plotW - width) / 2 + (v - lo) * scale;
    }
    function bars(iv, row, cls) {
      return iv.map(function (p) {
        var x0 = X(p[0], row) - 1.5, x1 = X(p[1], row) + 1.5;
        return '<rect class="' + cls + '" x="' + x0.toFixed(1) + '" y="' + (Y(row) - 5) + '" width="' + (x1 - x0).toFixed(1) + '" height="10"/>';
      }).join("");
    }

    function draw() {
      var s = "", first = N - k;
      for (var row = 0; row <= N; row++) {
        var vis = row >= first;
        s += '<line class="axis' + (vis ? "" : " off") + '" x1="' + LEFT + '" y1="' + Y(row) + '" x2="' + (W - RIGHT) + '" y2="' + Y(row) + '"/>' +
          '<text class="side" x="' + (LEFT - 6) + '" y="' + (Y(row) + 4) + '">' + (row === N ? T.backEnd : "L" + (row + 1)) + "</text>";
        if (!vis) continue;
        s += '<text class="rng" x="' + (W - RIGHT + 6) + '" y="' + (Y(row) - 2) + '">' + n(levels[row][0][0]) + "</text>" +
          '<text class="rng" x="' + (W - RIGHT + 6) + '" y="' + (Y(row) + 9) + '">' + fmt(T.backRow, { c: levels[row].length, v: size(levels[row], 1) }) + "</text>";
        if (row === first && row < N) s += bars(parts[row].runs, row, "run") + bars(parts[row].stays, row, "stay");
        else s += bars(levels[row], row, "old");
      }
      svg.innerHTML = s;
      if (!k) cap.innerHTML = T.backStart;
      else {
        var st = parts[first], ins = PROGRAM[first];
        var text = fmt(T.backInfo, { i: first + 1, code: codeText(ins.text), w: ivText(levels[first + 1], 6) });
        text += fmt(T.backRuns, { r: ivText(st.runs, 6) });
        if (ins.op) text += fmt(T.backStays, { t: ivText(st.stays, 6) });
        text += fmt(T.backTotal, { i: first + 1, c: size(levels[first], 1), k: levels[first].length });
        if (first === 0) text += fmt(T.backDone, { c: size(levels[0], 1) });
        cap.innerHTML = text;
      }
      btns[0].disabled = btns[1].disabled = k === N;
    }
    btns[0].addEventListener("click", function () { if (k < N) { k++; draw(); } });
    btns[1].addEventListener("click", function () { k = N; draw(); });
    btns[2].addEventListener("click", function () { k = 0; draw(); });
    draw();
  })();

  /* --- Figure : sens direct contre sens inverse sur l'entrée ------------- */

  (function () {
    var fig = document.getElementById("fig-cost2");
    if (!fig) return;
    var stage = $(".stage", fig);
    // Statistiques agrégées de l'entrée utilisée pour écrire la page (177 lignes).
    // FORWARD[i] : morceaux après la ligne i + 1, calcul arrêté au-delà de 3 millions.
    var FORWARD = [1, 2, 4, 4, 8, 8, 12, 16, 16, 24, 24, 28, 36, 36, 52, 52, 68, 76, 76, 76, 76, 108, 132, 132, 168, 168, 168, 240, 288, 368, 536, 536, 876, 1548, 1548, 2224, 3480, 5968, 5968, 8592, 8592, 11080, 12872, 12872, 12872, 12872, 17964, 27228, 27228, 33360, 33360, 39492, 55900, 73864, 87648, 87648, 106276, 106276, 141100, 141100, 157392, 177308, 177308, 177308, 231448, 231448, 263136, 292492, 452736, 452736, 596576, 772036, 772036, 1110144, 1269312, 1928140, 2180176, 2180176, 2825200, 2825200, 3484028];
    // BACKWARD[i] : intervalles voulus avant la ligne i + 1 ; ils valent 1 à partir de la ligne 68.
    var BACKWARD = [85864, 85864, 42932, 21466, 21466, 21921, 21921, 22074, 11037, 11037, 12183, 12183, 13510, 6755, 6755, 6887, 6887, 7418, 3709, 3709, 3709, 3709, 4100, 2050, 2050, 2114, 2114, 1057, 1081, 1104, 552, 276, 276, 138, 152, 152, 76, 38, 41, 41, 42, 42, 44, 22, 22, 22, 22, 11, 12, 12, 12, 12, 6, 6, 7, 8, 8, 4, 4, 4, 4, 4, 2, 2, 2, 2, 2];
    var LINES = 177;
    while (BACKWARD.length < LINES) BACKWARD.push(1);
    var W = 640, H = 300, L = 58, R = 16, TOP = 14, B = 42, LOGMAX = 7;
    stage.innerHTML = '<svg class="graph cost2" viewBox="0 0 ' + W + " " + H + '" role="img"></svg>' +
      legend([["cost-f", T.legendCost2[0]], ["cost-b", T.legendCost2[1]]]) + '<p class="g-hover muted">' + T.costHint + "</p>";
    var svg = $("svg", stage);
    function PX(i) { return L + (i - 1) / (LINES - 1) * (W - L - R); }
    function PY(v) { return TOP + (1 - Math.log10(v) / LOGMAX) * (H - TOP - B); }
    function draw(hover) {
      var s = "";
      for (var e = 0; e <= LOGMAX; e++) {
        s += '<line class="grid" x1="' + L + '" y1="' + PY(Math.pow(10, e)) + '" x2="' + (W - R) + '" y2="' + PY(Math.pow(10, e)) + '"/>' +
          '<text class="tick end" x="' + (L - 6) + '" y="' + (PY(Math.pow(10, e)) + 4) + '">10<tspan dy="-5" font-size="8">' + e + "</tspan></text>";
      }
      [1, 25, 50, 75, 100, 125, 150, 177].forEach(function (i) {
        s += '<text class="tick" x="' + PX(i) + '" y="' + (H - B + 16) + '">' + i + "</text>";
      });
      s += '<text class="axis-title" x="' + ((L + W - R) / 2) + '" y="' + (H - 6) + '">' + T.costLine + "</text>";
      s += '<polyline class="cost-b" points="' + BACKWARD.map(function (v, i) { return PX(i + 1).toFixed(1) + "," + PY(v).toFixed(1); }).join(" ") + '"/>';
      s += '<polyline class="cost-f" points="' + FORWARD.map(function (v, i) { return PX(i + 1).toFixed(1) + "," + PY(v).toFixed(1); }).join(" ") + '"/>';
      var lastF = FORWARD.length;
      s += '<circle class="cost-f" cx="' + PX(lastF) + '" cy="' + PY(FORWARD[lastF - 1]) + '" r="4"/>' +
        '<text class="target" x="' + (PX(lastF) + 8) + '" y="' + (PY(FORWARD[lastF - 1]) + 4) + '" style="text-anchor:start">' + T.costStop + "</text>";
      if (hover) s += '<line class="item" x1="' + PX(hover) + '" y1="' + TOP + '" x2="' + PX(hover) + '" y2="' + (H - B) + '"/>';
      s += '<rect class="catch" x="' + L + '" y="' + TOP + '" width="' + (W - L - R) + '" height="' + (H - TOP - B) + '"/>';
      svg.innerHTML = s;
    }
    svg.addEventListener("mousemove", function (ev) {
      var pt = svg.createSVGPoint();
      pt.x = ev.clientX; pt.y = ev.clientY;
      var p = pt.matrixTransform(svg.getScreenCTM().inverse());
      var i = Math.max(1, Math.min(LINES, Math.round(1 + (p.x - L) / (W - L - R) * (LINES - 1))));
      draw(i);
      $(".g-hover", stage).innerHTML = fmt(T.costHover, {
        i: i,
        f: i <= FORWARD.length ? fmt(T.costF, { v: n(FORWARD[i - 1]) }) : T.costFStop,
        b: fmt(T.costB, { v: n(BACKWARD[i - 1]) }),
      });
    });
    svg.addEventListener("mouseleave", function () { draw(); $(".g-hover", stage).innerHTML = T.costHint; });
    draw();
  })();

  /* --- Figure 5 : essayer avec ses données -------------------------------- */

  (function () {
    var fig = document.getElementById("fig-try");
    if (!fig) return;
    var stage = $(".stage", fig);
    stage.innerHTML =
      '<textarea spellcheck="false" aria-label="input"></textarea>' +
      '<div class="controls"><label class="acc-field">' + T.item + ' <input type="text" inputmode="numeric" value="' + ITEM + '"></label>' +
      '<button type="button" class="btn primary">' + T.compute + "</button>" +
      '<button type="button" class="btn">' + T.useExample + "</button></div>" +
      '<div class="out" style="margin-top:1rem"></div>';
    var area = $("textarea", stage), item = $("input", stage), out = $(".out", stage), btns = stage.querySelectorAll("button");
    area.value = EXAMPLE;

    function run() {
      var program, start;
      if (!/^\s*-?\d+\s*$/.test(item.value)) { out.innerHTML = '<p class="msg err">' + T.errItem + "</p>"; return; }
      start = BigInt(item.value.trim());
      try { program = parse(area.value, BigInt); }
      catch (e) { if (!e.known) throw e; out.innerHTML = '<p class="msg err">' + e.message + "</p>"; return; }
      if (!program.length) { out.innerHTML = '<p class="msg err">' + T.errEmpty + "</p>"; return; }
      // Entiers exacts : les valeurs de l'entrée dépassent largement le milliard.
      var acc = start, ran = 0, big = acc < 0n ? -acc : acc, lines = "";
      program.forEach(function (ins, i) {
        var ok = applies(acc, ins);
        if (ok) { ran++; acc = ins.kind === "add" ? acc + ins.x : ins.x - acc; }
        var abs = acc < 0n ? -acc : acc;
        if (abs > big) big = abs;
        lines += "<tr" + (ok ? "" : ' class="skipped"') + '><td class="n">' + (i + 1) + "</td><td>" + codeText(ins.text) +
          '</td><td class="state">' + (ok ? T.executed : T.skipped) + '</td><td class="n">' + n(acc) + "</td></tr>";
      });
      var pre = preimage(program, start, 1n);
      out.innerHTML = "<p>" + fmt(T.result, { i: n(start), r: n(acc) }) + "</p>" +
        "<p>" + fmt(T.result2, { i: n(start), c: n(size(pre, 1n)), k: n(pre.length) }) + "</p>" +
        '<p class="muted">' + fmt(T.firstIv, { l: ivText(pre, 6) }) + "</p>" +
        '<p class="muted">' + fmt(T.stats, { n: program.length, c: program.filter(function (p) { return p.op; }).length, e: ran, m: n(big) }) + "</p>" +
        "<details><summary>" + T.showTrace + '</summary><div class="trace-table"><table class="codes trace"><thead><tr><th>' + T.thLine +
        "</th><th>" + T.thInstr + "</th><th></th><th class=\"n\">" + T.thAcc + "</th></tr></thead><tbody>" + lines + "</tbody></table></div></details>";
    }
    btns[0].addEventListener("click", run);
    btns[1].addEventListener("click", function () { area.value = EXAMPLE; item.value = ITEM; run(); });
    run();
  })();
})();
