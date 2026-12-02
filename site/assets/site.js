/*
 * Éléments communs à toutes les pages : en-tête, calendrier, sommaire,
 * navigation entre les jours, coloration du code, thème clair/sombre.
 * Chaque page déclare sa langue (<html lang>) et, pour une page de jour,
 * son numéro (<body data-day="1">).
 */
(function () {
  "use strict";

  var AOC = window.AOC;
  var lang = document.documentElement.lang === "en" ? "en" : "fr";
  var other = lang === "fr" ? "en" : "fr";
  var dayNum = parseInt(document.body.dataset.day || "0", 10);

  var T = {
    fr: {
      sub: "carnet d'explications",
      day: "Jour",
      prev: "Jour précédent",
      next: "Jour suivant",
      contents: "Sur cette page",
      calendar: "Calendrier",
      allDays: "Tous les jours",
      theme: "Changer de thème",
      locked: "Disponible le {d} décembre",
      footer: "Énigmes : Advent of Code, par Eric Wastl. Explications et code : ce dépôt.",
    },
    en: {
      sub: "explained",
      day: "Day",
      prev: "Previous day",
      next: "Next day",
      contents: "On this page",
      calendar: "Calendar",
      allDays: "All days",
      theme: "Toggle theme",
      locked: "Available on December {d}",
      footer: "Puzzles: Advent of Code, by Eric Wastl. Explanations and code: this repository.",
    },
  }[lang];

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function byDay(n) {
    for (var i = 0; i < AOC.days.length; i++) if (AOC.days[i].day === n) return AOC.days[i];
    return null;
  }
  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }

  /* --- Thème ------------------------------------------------------------- */

  function storedTheme() {
    try { return localStorage.getItem("aoc-theme"); } catch (e) { return null; }
  }
  var saved = storedTheme();
  if (saved === "light" || saved === "dark") document.documentElement.dataset.theme = saved;

  function toggleTheme() {
    var root = document.documentElement;
    var current = root.dataset.theme ||
      (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    var next = current === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("aoc-theme", next); } catch (e) { /* stockage indisponible */ }
  }

  /* --- En-tête ----------------------------------------------------------- */

  function renderHeader() {
    var host = document.getElementById("site-header");
    if (!host) return;
    host.className = "site-header";

    var strip = "";
    for (var d = 1; d <= AOC.totalDays; d++) {
      var info = byDay(d);
      if (info) {
        var pips = info.stars ? '<span class="pip' + (info.stars > 1 ? " two" : "") + '" aria-hidden="true"></span>' : "";
        strip += '<a href="day' + pad(d) + '.html" title="' + T.day + " " + d + " · " +
          info.title[lang] + '"' + (d === dayNum ? ' aria-current="page"' : "") + ">" + d + pips + "</a>";
      } else {
        strip += '<span title="' + T.locked.replace("{d}", d) + '">' + d + "</span>";
      }
    }

    var file = location.pathname.split("/").pop() || "index.html";
    host.innerHTML =
      '<div class="inner">' +
      '<a class="brand" href="index.html">Advent of Code <span class="year">' + AOC.year +
      '</span><span class="sub">· ' + T.sub + "</span></a>" +
      '<nav class="day-strip" aria-label="' + T.day + '">' + strip + "</nav>" +
      '<div class="header-tools">' +
      '<div class="lang-switch"><span>' + lang.toUpperCase() + '</span><a href="../' + other + "/" +
      file + '" hreflang="' + other + '">' + other.toUpperCase() + "</a></div>" +
      '<button class="icon-btn" type="button" aria-label="' + T.theme + '" title="' + T.theme + '">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
      '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg></button>' +
      "</div></div>";
    host.querySelector(".icon-btn").addEventListener("click", toggleTheme);

    var current = host.querySelector('[aria-current="page"]');
    if (current) current.scrollIntoView({ block: "nearest", inline: "center" });
  }

  /* --- Calendrier (page d'accueil) -------------------------------------- */

  function renderCalendar() {
    var host = document.getElementById("calendar");
    if (!host) return;
    var html = "";
    for (var d = 1; d <= AOC.totalDays; d++) {
      var info = byDay(d);
      if (info) {
        var stars = "★".repeat(info.stars) + '<span class="off">' + "★".repeat(2 - info.stars) + "</span>";
        html += '<a class="cal-card" href="day' + pad(d) + '.html">' +
          '<div class="d"><span class="n">' + d + '</span><span class="stars">' + stars + "</span></div>" +
          '<div class="title">' + info.title[lang] + "</div>" +
          '<div class="sum">' + info.summary[lang] + "</div></a>";
      } else {
        html += '<div class="cal-card locked"><div class="d"><span class="n">' + d + "</span></div>" +
          '<div class="sum">' + T.locked.replace("{d}", d) + "</div></div>";
      }
    }
    host.innerHTML = html;
  }

  /* --- Sommaire ---------------------------------------------------------- */

  function renderToc() {
    var host = document.querySelector(".toc");
    var headings = document.querySelectorAll(".prose h2[id]");
    if (!host || !headings.length) return;

    var list = "";
    headings.forEach(function (h, i) {
      h.insertAdjacentHTML("afterbegin", '<span class="num">' + (i + 1) + "</span>");
      var label = h.dataset.toc || h.textContent.replace(/^\d+/, "");
      list += '<li><a href="#' + h.id + '">' + label + "</a></li>";
    });
    host.innerHTML = "<nav><p>" + T.contents + "</p><ol>" + list + "</ol></nav>";

    var links = host.querySelectorAll("a");
    function update() {
      var active = 0;
      headings.forEach(function (h, i) {
        if (h.getBoundingClientRect().top < 140) active = i;
      });
      links.forEach(function (a, i) { a.classList.toggle("active", i === active); });
    }
    addEventListener("scroll", update, { passive: true });
    update();
  }

  /* --- Navigation précédent / suivant ----------------------------------- */

  function renderDayNav() {
    var host = document.getElementById("day-nav");
    if (!host || !dayNum) return;
    host.className = "day-nav";
    function link(n, cls, label) {
      var info = byDay(n);
      if (!info) return "<span></span>";
      return '<a class="' + cls + '" href="day' + pad(n) + '.html"><span class="dir">' + label +
        '</span><span class="t">' + T.day + " " + n + " · " + info.title[lang] + "</span></a>";
    }
    var prev = byDay(dayNum - 1) ? link(dayNum - 1, "prev", "← " + T.prev) :
      '<a class="prev" href="index.html"><span class="dir">← ' + T.calendar + '</span><span class="t">' + T.allDays + "</span></a>";
    host.innerHTML = prev + link(dayNum + 1, "next", T.next + " →");
  }

  function renderFooter() {
    var host = document.getElementById("site-footer");
    if (!host) return;
    host.className = "site-footer";
    host.textContent = T.footer;
  }

  /* --- Coloration syntaxique (Python) ------------------------------------ */

  var KW = new Set(("and as assert break class continue def del elif else except finally for from " +
    "global if import in is lambda nonlocal not or pass raise return try while with yield " +
    "True False None").split(" "));
  var BI = new Set(("print len range int str list dict set tuple sorted sum min max abs enumerate " +
    "zip map filter open isinstance ValueError").split(" "));
  var TOKEN = /("""[\s\S]*?"""|'''[\s\S]*?'''|[rbfuRBFU]?"(?:\\.|[^"\\\n])*"|[rbfuRBFU]?'(?:\\.|[^'\\\n])*')|(#[^\n]*)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)/g;

  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  function highlightPython(src) {
    var out = "", last = 0, prevWord = "", m;
    TOKEN.lastIndex = 0;
    while ((m = TOKEN.exec(src))) {
      out += esc(src.slice(last, m.index));
      var t = m[0], cls = null;
      if (m[1]) cls = "tok-str";
      else if (m[2]) cls = "tok-com";
      else if (m[3]) cls = "tok-num";
      else if (KW.has(t)) cls = "tok-kw";
      else if (prevWord === "def") cls = "tok-fn";
      else if (BI.has(t)) cls = "tok-bi";
      out += cls ? '<span class="' + cls + '">' + esc(t) + "</span>" : esc(t);
      if (m[4]) prevWord = t;
      last = m.index + t.length;
    }
    return out + esc(src.slice(last));
  }

  function highlightAll() {
    document.querySelectorAll("pre code.language-python").forEach(function (c) {
      c.innerHTML = highlightPython(c.textContent.replace(/^\n/, "").replace(/\s+$/, ""));
    });
  }

  renderHeader();
  renderCalendar();
  renderToc();
  renderDayNav();
  renderFooter();
  highlightAll();
})();
