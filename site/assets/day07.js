/*
 * Jour 7 — figures interactives.
 *   fig-backward : la méthode de l'énoncé, qui remonte depuis la pelle.
 *   fig-forward  : la propagation à partir des lieux connus, instruction par instruction.
 *   fig-system   : partie 2, l'élimination de Gauss-Jordan sur un petit exemple.
 *   fig-try      : les mêmes algorithmes appliqués aux instructions du lecteur.
 * Les plans placent x vers la droite et y vers le bas, comme l'écran.
 */
(function () {
  "use strict";

  var lang = document.documentElement.lang === "en" ? "en" : "fr";
  var nf = new Intl.NumberFormat(lang === "fr" ? "fr-FR" : "en-US");

  var T = {
    fr: {
      next: "Étape suivante", restart: "Recommencer", compute: "Calculer", useExample: "Remettre l'exemple",
      start: "On cherche <b>SHOVEL</b>. Appuyez sur « Étape suivante » pour suivre le raisonnement.",
      ask: "Pour placer <b>{n}</b> ({r}), il faut d'abord connaître {m}.",
      placeAt: "<b>{n}</b> est donné directement : {p}.",
      placeFrom: "<b>{o}</b> est connu, donc <b>{n}</b> = {o} + ({dx}, {dy}) = {p}.",
      placeBetween: "<b>{a}</b> et <b>{b}</b> sont connus, donc <b>{n}</b> est à leur milieu : {p}.",
      done: " La pelle est trouvée ; <b>G</b>, qui ne sert pas, n'a jamais été examiné.",
      waiting: "En attente :", none: "rien",
      and: " et ",
      fStart: "Les instructions « is at » ne demandent aucun nom : elles sont prêtes dès le départ (en vert).",
      fStep: "On applique l'instruction de <b>{n}</b> : {p}.",
      fReady: " Elle débloque {m}.",
      fNone: " Elle ne débloque encore aucune instruction.",
      fEnd: " Plus aucune instruction n'est prête : l'algorithme s'arrête. Celle de <b>G</b> attend toujours <b>H</b>, qui n'est jamais décrit.",
      colInstr: "Instruction", colMissing: "Noms manquants", colState: "État",
      sWait: "en attente", sReady: "prête", sNow: "appliquée maintenant", sDone: "appliquée", sNever: "jamais prête",
      lgPlaced: "lieu placé", lgTarget: "SHOVEL", lgFrom: "décalage", lgBetween: "milieu", lgKey: "lieu dont dépend SHOVEL", lgDim: "autre lieu placé",
      result: "Position de SHOVEL",
      stats: "Instructions : {i} ({at} « at », {fr} « from », {bt} « between »). Noms décrits : {n}.",
      stats2: "Décrits plusieurs fois : {m}. Cités mais jamais décrits : {u}. Lieux placés : {p}, dont {k} nécessaires à SHOVEL.",
      noTarget: "SHOVEL ne peut pas être placé : il n'est pas décrit, ou toutes ses descriptions dépendent d'un nom introuvable.",
      bad: "Ligne non reconnue : « {t} ».", conflict: "{t} est placé à deux positions différentes.",
      bigPlan: "Plan des {p} lieux placés. Survolez un point pour lire son nom.",
      result2: "Position de X", noX: "X n'est pas déterminé par les instructions.",
      stats3: "L'élimination détermine {d} lieux sur {n} noms ; la propagation dans un seul sens en plaçait {p}.",
      sysStart: "Aucune équation n'a encore été ajoutée. Appuyez sur « Étape suivante ».",
      sysEq: "On ajoute <code>{t}</code>, c'est-à-dire {e}.",
      sysSub: " On y remplace {m} grâce aux pivots : il reste {e}.",
      sysPivot: " Elle devient le pivot de <b>{n}</b> : {e}.",
      sysBack: " On retire ensuite <b>{n}</b> de l'équation pivot de {m}.",
      sysRed: " Elle se réduit à 0 = 0 : elle n'apporte rien.",
      sysEnd: " Toutes les équations sont traitées. Les pivots qui ne contiennent qu'un nom sont déterminés : {d}. Les autres dépendent de noms libres.",
      colPivot: "Pivot", colEq: "Équation", colKnown: "Déterminé",
      yes: "oui", no: "non",
    },
    en: {
      next: "Next step", restart: "Start again", compute: "Compute", useExample: "Restore the example",
      start: "We are looking for <b>SHOVEL</b>. Press “Next step” to follow the reasoning.",
      ask: "To place <b>{n}</b> ({r}), we first need {m}.",
      placeAt: "<b>{n}</b> is given directly: {p}.",
      placeFrom: "<b>{o}</b> is known, so <b>{n}</b> = {o} + ({dx}, {dy}) = {p}.",
      placeBetween: "<b>{a}</b> and <b>{b}</b> are known, so <b>{n}</b> is halfway between them: {p}.",
      done: " The shovel is found; <b>G</b>, which is not needed, was never looked at.",
      waiting: "Waiting:", none: "nothing",
      and: " and ",
      fStart: "The “is at” instructions need no name: they are ready from the start (in green).",
      fStep: "We apply the instruction of <b>{n}</b>: {p}.",
      fReady: " It unblocks {m}.",
      fNone: " It does not unblock any instruction yet.",
      fEnd: " No instruction is ready any more: the algorithm stops. The one for <b>G</b> is still waiting for <b>H</b>, which is never described.",
      colInstr: "Instruction", colMissing: "Missing names", colState: "State",
      sWait: "waiting", sReady: "ready", sNow: "applied now", sDone: "applied", sNever: "never ready",
      lgPlaced: "placed location", lgTarget: "SHOVEL", lgFrom: "offset", lgBetween: "halfway", lgKey: "location SHOVEL depends on", lgDim: "other placed location",
      result: "Position of SHOVEL",
      stats: "Instructions: {i} ({at} “at”, {fr} “from”, {bt} “between”). Names described: {n}.",
      stats2: "Described more than once: {m}. Mentioned but never described: {u}. Locations placed: {p}, of which SHOVEL needs {k}.",
      noTarget: "SHOVEL cannot be placed: it is not described, or each of its descriptions depends on a name that cannot be found.",
      bad: "Unrecognised line: “{t}”.", conflict: "{t} is placed at two different positions.",
      bigPlan: "Map of the {p} placed locations. Hover over a point to read its name.",
      result2: "Position of X", noX: "X is not determined by the instructions.",
      stats3: "Elimination determines {d} locations out of {n} names; spreading in one direction placed {p}.",
      sysStart: "No equation has been added yet. Press “Next step”.",
      sysEq: "We add <code>{t}</code>, that is {e}.",
      sysSub: " We replace {m} in it using the pivots: what is left is {e}.",
      sysPivot: " It becomes the pivot of <b>{n}</b>: {e}.",
      sysBack: " We then remove <b>{n}</b> from the pivot equation of {m}.",
      sysRed: " It reduces to 0 = 0: it adds nothing.",
      sysEnd: " Every equation has been handled. The pivots that hold a single name are determined: {d}. The others depend on free names.",
      colPivot: "Pivot", colEq: "Equation", colKnown: "Determined",
      yes: "yes", no: "no",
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
  function legend(items) {
    return '<div class="legend">' + items.map(function (i) { return '<span><span class="sw ' + i[0] + '"></span>' + i[1] + "</span>"; }).join("") + "</div>";
  }

  var EXAMPLE = [
    "A is at 10606,13707",
    "B is +17,-161 from A",
    "C is -91,+60 from D",
    "E is at 10379,13888",
    "G is +0,-0 from H",
    "SHOVEL is between F and C",
    "F is at 9960,13817",
    "D is between E and B",
  ].join("\n");

  var EXAMPLE2 = [
    "P is +1,+1 from A",
    "Q is +4,-2 from X",
    "A is at 10,20",
    "R is between S and T",
    "P is between X and Q",
  ].join("\n");

  /* --- Même logique que solution.py -------------------------------------- */
  // Les positions sont des nombres JavaScript (virgule flottante). Un milieu ne
  // crée que des moitiés, des quarts, etc., que ces nombres représentent
  // exactement tant que la chaîne de milieux reste raisonnable (une quarantaine
  // de niveaux pour des coordonnées de l'ordre de 10 000). Python, lui, utilise
  // des fractions exactes.

  function parse(text) {
    var out = [];
    text.split("\n").forEach(function (raw) {
      var line = raw.trim(), m;
      if (!line) return;
      if ((m = /^([A-Z]+) is at (-?\d+),(-?\d+)$/.exec(line))) out.push({ name: m[1], kind: "at", x: +m[2], y: +m[3], text: line });
      else if ((m = /^([A-Z]+) is ([+-]\d+),([+-]\d+) from ([A-Z]+)$/.exec(line))) out.push({ name: m[1], kind: "from", dx: +m[2], dy: +m[3], other: m[4], text: line });
      else if ((m = /^([A-Z]+) is between ([A-Z]+) and ([A-Z]+)$/.exec(line))) out.push({ name: m[1], kind: "between", a: m[2], b: m[3], text: line });
      else throw { msg: T.bad, t: line };
    });
    return out;
  }

  function needs(ins) {
    if (ins.kind === "from") return [ins.other];
    if (ins.kind === "between") return ins.a === ins.b ? [ins.a] : [ins.a, ins.b];
    return [];
  }

  function apply(ins, known) {
    if (ins.kind === "at") return [ins.x, ins.y];
    if (ins.kind === "from") { var p = known.get(ins.other); return [p[0] + ins.dx, p[1] + ins.dy]; }
    var a = known.get(ins.a), b = known.get(ins.b);
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  }

  // Propagation depuis les lieux connus. Renvoie aussi, pour la figure, la
  // suite des instructions appliquées et celles que chacune a débloquées.
  function locate(list) {
    var users = new Map(), missing = [], ready = [], known = new Map(), placer = new Map(), steps = [];
    list.forEach(function (ins, i) {
      var nd = needs(ins);
      missing.push(nd.length);
      nd.forEach(function (o) { if (!users.has(o)) users.set(o, []); users.get(o).push(i); });
      if (!nd.length) ready.push(i);
    });
    var initial = ready.slice();
    for (var head = 0; head < ready.length; head++) {
      var i = ready[head], ins = list[i], p = apply(ins, known), freed = [];
      if (known.has(ins.name)) {
        var q = known.get(ins.name);
        if (q[0] !== p[0] || q[1] !== p[1]) throw { msg: T.conflict, t: ins.name };
        steps.push({ index: i, freed: freed, again: true });
        continue;
      }
      known.set(ins.name, p);
      placer.set(ins.name, i);
      (users.get(ins.name) || []).forEach(function (j) {
        missing[j]--;
        if (missing[j] === 0) { ready.push(j); freed.push(j); }
      });
      steps.push({ index: i, freed: freed });
    }
    return { known: known, placer: placer, steps: steps, initial: initial, users: users };
  }

  /* --- Partie 2 : élimination de Gauss-Jordan, en fractions exactes ------ */
  // L'élimination peut diviser par 3 (ou par d'autres nombres que 2) : les
  // nombres à virgule flottante ne suffiraient plus. On utilise des fractions
  // dont le numérateur et le dénominateur sont des BigInt.

  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
  function Q(n, d) {
    n = BigInt(n); d = d === undefined ? 1n : BigInt(d);
    if (d < 0n) { n = -n; d = -d; }
    var g = gcd(n < 0n ? -n : n, d) || 1n;
    return { n: n / g, d: d / g };
  }
  function qsub(a, b) { return Q(a.n * b.d - b.n * a.d, a.d * b.d); }
  function qmul(a, b) { return Q(a.n * b.n, a.d * b.d); }
  function qdiv(a, b) { return Q(a.n * b.d, a.d * b.n); }
  function qzero(a) { return a.n === 0n; }
  function qstr(a) { return a.d === 1n ? String(a.n) : a.n + "/" + a.d; }

  function equation(ins) {
    var terms, right;
    if (ins.kind === "at") { terms = [[ins.name, 1]]; right = [ins.x, ins.y]; }
    else if (ins.kind === "from") { terms = [[ins.name, 1], [ins.other, -1]]; right = [ins.dx, ins.dy]; }
    else { terms = [[ins.name, 2], [ins.a, -1], [ins.b, -1]]; right = [0, 0]; }
    var left = new Map();
    terms.forEach(function (t) {
      var c = Q((left.has(t[0]) ? left.get(t[0]).n : 0n) + BigInt(t[1]));
      if (qzero(c)) left.delete(t[0]); else left.set(t[0], c);
    });
    return { left: left, right: [Q(right[0]), Q(right[1])] };
  }

  function subtract(e, factor, p) {
    var left = new Map(e.left);
    p.left.forEach(function (c, name) {
      var v = qsub(left.get(name) || Q(0), qmul(factor, c));
      if (qzero(v)) left.delete(name); else left.set(name, v);
    });
    return { left: left, right: [qsub(e.right[0], qmul(factor, p.right[0])), qsub(e.right[1], qmul(factor, p.right[1]))] };
  }

  // Renvoie les positions déterminées et, pour la figure, le détail de chaque étape.
  function solve(list) {
    var pivots = new Map(), steps = [];
    list.forEach(function (ins) {
      var e = equation(ins), start = e, replaced = [];
      Array.from(e.left.keys()).filter(function (n) { return pivots.has(n); }).forEach(function (n) {
        replaced.push(n);
        e = subtract(e, e.left.get(n), pivots.get(n));
      });
      var step = { ins: ins, start: start, replaced: replaced, reduced: e, back: [] };
      steps.push(step);
      if (!e.left.size) {
        if (!qzero(e.right[0]) || !qzero(e.right[1])) throw { msg: T.conflict, t: ins.name };
        return;
      }
      var name = Array.from(e.left.keys()).sort()[0], f = e.left.get(name), left = new Map();
      e.left.forEach(function (c, n) { left.set(n, qdiv(c, f)); });
      e = { left: left, right: [qdiv(e.right[0], f), qdiv(e.right[1], f)] };
      pivots.forEach(function (p, other) {
        if (p.left.has(name)) { pivots.set(other, subtract(p, p.left.get(name), e)); step.back.push(other); }
      });
      pivots.set(name, e);
      step.pivot = name;
      step.pivotEq = e;
      step.pivots = new Map(pivots);
    });
    var known = new Map();
    pivots.forEach(function (p, n) { if (p.left.size === 1) known.set(n, p.right); });
    return { known: known, steps: steps };
  }

  // Une équation écrite pour un lecteur : « 2·P − X − Q = (0, 0) ».
  function eqText(e) {
    var parts = [];
    // Les termes positifs d'abord, puis par ordre alphabétique : « P − A » plutôt que « −A + P ».
    Array.from(e.left.keys()).sort(function (x, y) {
      var sx = e.left.get(x).n < 0n, sy = e.left.get(y).n < 0n;
      return sx !== sy ? (sx ? 1 : -1) : x < y ? -1 : x > y ? 1 : 0;
    }).forEach(function (n, i) {
      var c = e.left.get(n), neg = c.n < 0n, a = Q(neg ? -c.n : c.n, c.d);
      var coef = a.n === 1n && a.d === 1n ? "" : qstr(a) + "·";
      parts.push((i ? (neg ? " − " : " + ") : neg ? "−" : "") + coef + n);
    });
    var lhs = parts.join("") || "0";
    return "<code>" + lhs + " = (" + qstr(e.right[0]).replace("-", "−") + ", " + qstr(e.right[1]).replace("-", "−") + ")</code>";
  }

  /* --- Écriture des nombres ---------------------------------------------- */

  function num(v) {
    if (Number.isInteger(v)) return String(v);
    for (var d = 2; d < 1e15; d *= 2) if (Number.isInteger(v * d)) return (v * d) + "/" + d;
    return String(v);
  }
  function signed(v) { return (v < 0 ? "−" : "+") + Math.abs(v); }
  function pt(p) { return "(" + num(p[0]).replace("-", "−") + ", " + num(p[1]).replace("-", "−") + ")"; }
  function names(list) {
    var b = list.map(function (n) { return "<b>" + n + "</b>"; });
    return b.length < 2 ? b.join("") : b.slice(0, -1).join(", ") + T.and + b[b.length - 1];
  }
  function ruleText(ins) {
    if (ins.kind === "at") return "at " + ins.x + "," + ins.y;
    if (ins.kind === "from") return signed(ins.dx) + "," + signed(ins.dy) + " from " + ins.other;
    return "between " + ins.a + " and " + ins.b;
  }

  /* --- Le plan ----------------------------------------------------------- */
  // bounds : les positions qui fixent le cadre (toutes celles de la figure,
  // pour que le plan ne bouge pas d'une étape à l'autre).
  function makePlan(stage, bounds, width) {
    var xs = [], ys = [];
    bounds.forEach(function (p) { xs.push(p[0]); ys.push(p[1]); });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs);
    var y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var span = Math.max(x1 - x0, y1 - y0, 1), W = width, pad = 34;
    var k = (W - 2 * pad) / span, H = Math.round((y1 - y0) * k + 2 * pad);
    if ((x1 - x0) * k < W - 2 * pad) x0 -= ((W - 2 * pad) / k - (x1 - x0)) / 2;
    var svg = svgEl("svg", { class: "plan", viewBox: "0 0 " + W + " " + H, role: "img" });
    stage.appendChild(svg);
    var id = "h" + Math.random().toString(36).slice(2, 8);
    var defs = svgEl("defs", {}, svg);
    ["", "key"].forEach(function (c) {
      var m = svgEl("marker", { id: id + c, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
      svgEl("path", { d: "M0,0 L10,5 L0,10 z", class: "head " + c }, m);
    });
    svgEl("rect", { class: "frame", x: 0, y: 0, width: W, height: H, rx: 6 }, svg);
    var layer = svgEl("g", {}, svg);
    function X(v) { return pad + (v - x0) * k; }
    function Y(v) { return pad + (v - y0) * k; }

    // draw({known, placer, list, key: Set, dim: Set, need: [names], labels, target})
    function draw(o) {
      layer.textContent = "";
      var edges = svgEl("g", {}, layer), pts = svgEl("g", {}, layer);
      o.known.forEach(function (p, name) {
        var ins = o.list[o.placer.get(name)];
        if (!o.edges || !ins || ins.kind === "at") return;
        var key = o.key && o.key.has(name) ? " key" : "";
        if (ins.kind === "from") {
          var q = o.known.get(ins.other), dx = X(p[0]) - X(q[0]), dy = Y(p[1]) - Y(q[1]), len = Math.hypot(dx, dy) || 1;
          var r = Math.min(6, len / 3);
          svgEl("line", { class: "edge" + key, x1: X(q[0]) + dx / len * r, y1: Y(q[1]) + dy / len * r, x2: X(p[0]) - dx / len * r, y2: Y(p[1]) - dy / len * r,
            "marker-end": "url(#" + id + (key ? "key" : "") + ")" }, edges);
        } else {
          var a = o.known.get(ins.a), b = o.known.get(ins.b);
          svgEl("line", { class: "edge between" + key, x1: X(a[0]), y1: Y(a[1]), x2: X(b[0]), y2: Y(b[1]) }, edges);
        }
      });
      o.known.forEach(function (p, name) {
        var cls = "pt" + (name === o.target ? " target" : o.key && o.key.has(name) ? " key" : o.dim ? " dim" : "");
        var g = svgEl("g", { class: cls }, pts);
        svgEl("circle", { cx: X(p[0]), cy: Y(p[1]), r: o.labels ? 5.5 : 3.2 }, g);
        svgEl("title", {}, g).textContent = name + " " + pt(p);
        if (o.labels) {
          var t = svgEl("text", { x: X(p[0]) + 8, y: Y(p[1]) - 7 }, g);
          t.textContent = name;
        }
      });
      (o.need || []).forEach(function (name) {
        var p = o.final && o.final.get(name);
        if (!p || o.known.has(name)) return;
        var g = svgEl("g", { class: "pt need" }, pts);
        svgEl("circle", { cx: X(p[0]), cy: Y(p[1]), r: 5.5 }, g);
        var t = svgEl("text", { x: X(p[0]) + 8, y: Y(p[1]) - 7 }, g);
        t.textContent = name + " ?";
      });
    }
    return { svg: svg, draw: draw };
  }

  /* --- Figure 1 : remonter depuis la pelle -------------------------------- */
  // Version récursive, comme dans la page : on demande la position d'un nom ;
  // s'il manque des noms, on les demande d'abord.

  function backwardEvents(list, target) {
    var byName = new Map(), known = new Map(), events = [];
    list.forEach(function (ins) { byName.set(ins.name, ins); });
    function position(name, stack) {
      if (known.has(name)) return;
      var ins = byName.get(name), path = stack.concat([name]);
      var missing = needs(ins).filter(function (o) { return !known.has(o); });
      if (missing.length) events.push({ type: "ask", name: name, ins: ins, missing: missing, stack: path });
      needs(ins).forEach(function (o) { position(o, path); });
      known.set(name, apply(ins, known));
      events.push({ type: "place", name: name, ins: ins, stack: stack, known: new Map(known) });
    }
    position(target, []);
    return events;
  }

  function backward(root) {
    var stage = $(".stage", root), list = parse(EXAMPLE), all = locate(list);
    var events = backwardEvents(list, "SHOVEL"), step = 0;
    var planBox = document.createElement("div");
    stage.innerHTML = "";
    stage.appendChild(planBox);
    var plan = makePlan(planBox, all.known, 520);
    stage.insertAdjacentHTML("beforeend",
      legend([["pt", T.lgPlaced], ["target", T.lgTarget], ["from", T.lgFrom], ["between", T.lgBetween]]) +
      '<div class="stack"></div><div class="step-caption"><p></p></div>' +
      '<div class="controls"><button class="btn primary" data-a="next">' + T.next + '</button><button class="btn" data-a="reset">' + T.restart + "</button></div>");
    var cap = $(".step-caption p", stage), stackBox = $(".stack", stage), nextBtn = $('[data-a="next"]', stage);

    function render() {
      var ev = events[step - 1], known = new Map(), stack = ["SHOVEL"], text = T.start;
      if (ev) {
        known = ev.type === "place" ? ev.known : (function () {
          for (var j = step - 1; j >= 0; j--) if (events[j].type === "place") return events[j].known;
          return new Map();
        })();
        stack = ev.stack;
        var ins = ev.ins, p = known.get(ev.name);
        if (ev.type === "ask") text = fmt(T.ask, { n: ev.name, r: "<code>" + esc(ruleText(ins)) + "</code>", m: names(ev.missing) });
        else if (ins.kind === "at") text = fmt(T.placeAt, { n: ev.name, p: pt(p) });
        else if (ins.kind === "from") text = fmt(T.placeFrom, { n: ev.name, o: ins.other, dx: signed(ins.dx), dy: signed(ins.dy), p: pt(p) });
        else text = fmt(T.placeBetween, { n: ev.name, a: ins.a, b: ins.b, p: pt(p) });
        if (step === events.length) text += T.done;
      }
      cap.innerHTML = text;
      stackBox.innerHTML = T.waiting + " " + (stack.length ? stack.map(function (n, i) {
        return '<span class="chip' + (i === stack.length - 1 ? " current" : "") + '">' + n + "</span>";
      }).join(" › ") : T.none);
      plan.draw({ known: known, placer: all.placer, list: list, labels: true, edges: true, target: "SHOVEL" });
      nextBtn.disabled = step >= events.length;
    }
    nextBtn.addEventListener("click", function () { step++; render(); });
    $('[data-a="reset"]', stage).addEventListener("click", function () { step = 0; render(); });
    render();
  }

  /* --- Figure 2 : propager à partir de ce qu'on sait ---------------------- */

  function forward(root) {
    var stage = $(".stage", root), list = parse(EXAMPLE), all = locate(list), step = 0;
    var planBox = document.createElement("div");
    stage.innerHTML = '<div class="scroll"><table class="codes"><thead><tr><th>' + T.colInstr + '</th><th style="text-align:right">' +
      T.colMissing + "</th><th>" + T.colState + "</th></tr></thead><tbody></tbody></table></div>";
    stage.appendChild(planBox);
    planBox.style.marginTop = "1rem";
    var plan = makePlan(planBox, all.known, 520);
    stage.insertAdjacentHTML("beforeend",
      legend([["pt", T.lgPlaced], ["target", T.lgTarget], ["from", T.lgFrom], ["between", T.lgBetween]]) +
      '<div class="step-caption"><p></p></div>' +
      '<div class="controls"><button class="btn primary" data-a="next">' + T.next + '</button><button class="btn" data-a="reset">' + T.restart + "</button></div>");
    var tbody = $("tbody", stage), cap = $(".step-caption p", stage), nextBtn = $('[data-a="next"]', stage);

    function render() {
      // Rejouer les `step` premières étapes.
      var missing = list.map(function (ins) { return needs(ins).length; }), applied = new Set(), known = new Map(), placer = new Map();
      var queued = new Set(all.initial), now = -1;
      for (var s = 0; s < step; s++) {
        var st = all.steps[s], ins = list[st.index];
        applied.add(st.index);
        known.set(ins.name, all.known.get(ins.name));
        placer.set(ins.name, st.index);
        (all.users.get(ins.name) || []).forEach(function (j) { missing[j]--; });
        st.freed.forEach(function (j) { queued.add(j); });
        now = st.index;
      }
      var finished = step >= all.steps.length;
      tbody.innerHTML = list.map(function (ins, i) {
        var state = i === now ? "now" : applied.has(i) ? "done" : queued.has(i) ? "ready" : finished ? "never" : "";
        var label = { now: T.sNow, done: T.sDone, ready: T.sReady, never: T.sNever, "": T.sWait }[state];
        return '<tr class="' + state + '"><td>' + esc(ins.text) + '</td><td class="n">' + missing[i] + '</td><td class="state">' + label + "</td></tr>";
      }).join("");
      var text = T.fStart;
      if (step > 0) {
        var last = all.steps[step - 1], li = list[last.index];
        text = fmt(T.fStep, { n: li.name, p: pt(all.known.get(li.name)) }) +
          (last.freed.length ? fmt(T.fReady, { m: names(last.freed.map(function (j) { return list[j].name; })) }) : T.fNone);
        if (finished) text += T.fEnd;
      }
      cap.innerHTML = text;
      plan.draw({ known: known, placer: placer, list: list, labels: true, edges: true, target: "SHOVEL" });
      nextBtn.disabled = finished;
    }
    nextBtn.addEventListener("click", function () { step++; render(); });
    $('[data-a="reset"]', stage).addEventListener("click", function () { step = 0; render(); });
    render();
  }

  /* --- Figure 3 : l'élimination sur un petit exemple --------------------- */

  function system(root) {
    var stage = $(".stage", root), list = parse(EXAMPLE2), res = solve(list), step = 0;
    stage.innerHTML = '<div class="scroll"><table class="codes"><thead><tr><th>' + T.colPivot + "</th><th>" + T.colEq + "</th><th>" + T.colKnown +
      '</th></tr></thead><tbody></tbody></table></div><div class="step-caption"><p></p></div>' +
      '<div class="controls"><button class="btn primary" data-a="next">' + T.next + '</button><button class="btn" data-a="reset">' + T.restart + "</button></div>";
    var tbody = $("tbody", stage), cap = $(".step-caption p", stage), nextBtn = $('[data-a="next"]', stage);
    function render() {
      var pivots = new Map(), text = T.sysStart, current = null;
      for (var s = step - 1; s >= 0; s--) if (res.steps[s].pivots) { pivots = res.steps[s].pivots; break; }
      if (step > 0) {
        var st = res.steps[step - 1];
        current = st.pivot;
        text = fmt(T.sysEq, { t: esc(st.ins.text), e: eqText(st.start) });
        if (st.replaced.length) text += fmt(T.sysSub, { m: names(st.replaced), e: st.reduced.left.size ? eqText(st.reduced) : "<code>0 = (0, 0)</code>" });
        if (st.pivot) {
          text += fmt(T.sysPivot, { n: st.pivot, e: eqText(st.pivotEq) });
          if (st.back.length) text += fmt(T.sysBack, { n: st.pivot, m: names(st.back) });
        } else text += T.sysRed;
        if (step === res.steps.length) text += fmt(T.sysEnd, { d: names(Array.from(res.known.keys()).sort()) });
      }
      tbody.innerHTML = Array.from(pivots.keys()).map(function (n) {
        var p = pivots.get(n);
        return '<tr class="' + (n === current ? "now" : p.left.size === 1 ? "ready" : "") + '"><td>' + n + "</td><td>" + eqText(p) +
          '</td><td class="state">' + (p.left.size === 1 ? T.yes : T.no) + "</td></tr>";
      }).join("") || '<tr><td colspan="3" class="state">—</td></tr>';
      cap.innerHTML = text;
      nextBtn.disabled = step >= res.steps.length;
    }
    nextBtn.addEventListener("click", function () { step++; render(); });
    $('[data-a="reset"]', stage).addEventListener("click", function () { step = 0; render(); });
    render();
  }

  /* --- Figure 4 : avec les instructions du lecteur ------------------------ */

  function tryIt(root) {
    var stage = $(".stage", root);
    stage.innerHTML =
      '<textarea spellcheck="false" aria-label="input"></textarea>' +
      '<div class="controls"><button class="btn primary" data-a="go">' + T.compute + "</button>" +
      '<button class="btn" data-a="ex">' + T.useExample + "</button></div>" +
      '<div class="out"></div>';
    var ta = $("textarea", stage), out = $(".out", stage);
    ta.value = EXAMPLE;

    function run() {
      var list, res;
      var res2;
      try { list = parse(ta.value); res = locate(list); res2 = solve(list); } catch (e) {
        out.innerHTML = '<p class="msg err">' + fmt(e.msg, { t: esc(e.t) }) + "</p>"; return;
      }
      var count = new Map(), mentioned = new Set(), kinds = { at: 0, from: 0, between: 0 };
      list.forEach(function (ins) {
        count.set(ins.name, (count.get(ins.name) || 0) + 1);
        kinds[ins.kind]++;
        needs(ins).forEach(function (o) { mentioned.add(o); });
      });
      var multi = 0, undescribed = 0;
      count.forEach(function (c) { if (c > 1) multi++; });
      mentioned.forEach(function (n) { if (!count.has(n)) undescribed++; });
      // Les lieux dont dépend SHOVEL : on remonte les instructions qui les ont placés.
      var key = new Set(), todo = res.known.has("SHOVEL") ? ["SHOVEL"] : [];
      while (todo.length) {
        var n = todo.pop();
        if (key.has(n)) continue;
        key.add(n);
        needs(list[res.placer.get(n)]).forEach(function (o) { todo.push(o); });
      }
      var html = res.known.has("SHOVEL")
        ? '<div class="equation"><span class="muted">' + T.result + ' · </span><span class="res">' + res.known.get("SHOVEL").map(num).join(",") + "</span></div>"
        : '<p class="msg err">' + T.noTarget + "</p>";
      html += res2.known.has("X")
        ? '<div class="equation"><span class="muted">' + T.result2 + ' · </span><span class="res">' + res2.known.get("X").map(qstr).join(",") + "</span></div>"
        : '<p class="msg err">' + T.noX + "</p>";
      html += '<p class="msg">' + fmt(T.stats, { i: nf.format(list.length), at: nf.format(kinds.at), fr: nf.format(kinds.from), bt: nf.format(kinds.between), n: nf.format(count.size) }) +
        " " + fmt(T.stats2, { m: nf.format(multi), u: nf.format(undescribed), p: nf.format(res.known.size), k: nf.format(Math.max(key.size - 1, 0)) }) +
        " " + fmt(T.stats3, { d: nf.format(res2.known.size), n: nf.format(new Set(Array.from(count.keys()).concat(Array.from(mentioned))).size), p: nf.format(res.known.size) }) + "</p>";
      out.innerHTML = html;
      if (!res.known.size) return;
      var small = res.known.size <= 30, box = document.createElement("div");
      box.style.marginTop = ".8rem";
      out.appendChild(box);
      var plan = makePlan(box, res.known, 560);
      key.delete("SHOVEL");
      plan.draw({ known: res.known, placer: res.placer, list: list, labels: small, edges: small, target: "SHOVEL", key: key, dim: true });
      out.insertAdjacentHTML("beforeend", legend([["target", T.lgTarget], ["key", T.lgKey], ["dim", T.lgDim]]) +
        (small ? "" : '<p class="msg muted">' + fmt(T.bigPlan, { p: nf.format(res.known.size) }) + "</p>"));
    }

    $('[data-a="go"]', stage).addEventListener("click", run);
    $('[data-a="ex"]', stage).addEventListener("click", function () { ta.value = EXAMPLE; run(); });
    run();
  }

  each("fig-backward", backward);
  each("fig-forward", forward);
  each("fig-system", system);
  each("fig-try", tryIt);
})();
