/* Бабушка · издание для чтения — темы, шрифт, прогресс, закладки */
(function () {
  "use strict";

  var PREFIX = "bsh_";
  var body = document.body;
  var pageType = body.getAttribute("data-page-type") || "";

  function get(k, d) {
    try {
      var v = localStorage.getItem(PREFIX + k);
      return v === null ? d : JSON.parse(v);
    } catch (e) { return d; }
  }
  function set(k, v) {
    try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch (e) {}
  }

  /* ---------- иконки ---------- */
  var ICONS = {
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5 5l1.7 1.7M17.3 17.3L19 19M19 5l-1.7 1.7M6.7 17.3L5 19"/></svg>',
    sunset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17h16M6.5 17a5.5 5.5 0 0 1 11 0"/><path d="M12 3.5v3M4.5 8.5l1.8 1.8M19.5 8.5l-1.8 1.8M2.5 17v2.5h19V17"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13.5A8 8 0 1 1 10.5 4 6.5 6.5 0 0 0 20 13.5z"/></svg>',
    bm: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3.5h10a1 1 0 0 1 1 1V21l-6-4.2L6 21V4.5a1 1 0 0 1 1-1z"/></svg>',
    bmFill: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M7 3.5h10a1 1 0 0 1 1 1V21l-6-4.2L6 21V4.5a1 1 0 0 1 1-1z"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M9 6h11M9 12h11M9 18h11M4.2 6h.01M4.2 12h.01M4.2 18h.01"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V6M6 11l6-6 6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.5l4.5 4.5L19.5 6.5"/></svg>'
  };

  /* ---------- тост ---------- */
  var toastEl = null, toastTimer = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2200);
  }

  /* ---------- тема ---------- */
  var THEMES = ["light", "sepia", "dark"];
  var THEME_ICON = { light: "sun", sepia: "sunset", dark: "moon" };
  var THEME_NAME = { light: "Бумага", sepia: "Сепия", dark: "Ночь" };

  function curTheme() {
    var t = document.documentElement.getAttribute("data-theme");
    return THEMES.indexOf(t) >= 0 ? t : "light";
  }
  var themeBtn = document.getElementById("themeBtn");
  function renderTheme() {
    if (!themeBtn) return;
    var t = curTheme();
    themeBtn.innerHTML = ICONS[THEME_ICON[t]];
    themeBtn.setAttribute("title", "Оформление: " + THEME_NAME[t]);
    themeBtn.setAttribute("aria-label", "Оформление: " + THEME_NAME[t]);
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = THEMES[(THEMES.indexOf(curTheme()) + 1) % THEMES.length];
      document.documentElement.setAttribute("data-theme", next);
      set("theme", next);
      renderTheme();
      toast("Оформление: " + THEME_NAME[next]);
    });
    renderTheme();
  }

  /* ---------- размер шрифта ---------- */
  var FS = ["", "1", "", "3", "4"];
  var FS_NAME = { "1": "Мелкий", "": "Обычный", "3": "Крупный", "4": "Очень крупный" };
  function curFs() {
    var f = document.documentElement.getAttribute("data-fs") || "";
    return FS.indexOf(f) >= 0 ? f : "";
  }
  function renderFs() {
    var f = curFs();
    [fsMinus, fsPlus].forEach(function (b) { if (b) b.setAttribute("aria-label", "Размер шрифта: " + FS_NAME[f]); });
  }
  var fsMinus = document.getElementById("fsMinus");
  var fsPlus = document.getElementById("fsPlus");
  function stepFs(dir) {
    var i = FS.indexOf(curFs()) + dir;
    i = Math.max(0, Math.min(FS.length - 1, i));
    var f = FS[i];
    if (f) document.documentElement.setAttribute("data-fs", f);
    else document.documentElement.removeAttribute("data-fs");
    set("fs", f);
    renderFs();
  }
  if (fsMinus) fsMinus.addEventListener("click", function () { stepFs(-1); });
  if (fsPlus) fsPlus.addEventListener("click", function () { stepFs(1); });
  renderFs();

  /* ---------- шторка оглавления ---------- */
  var tocBtn = document.getElementById("tocBtn");
  var toc = document.getElementById("toc");
  var tocOverlay = document.getElementById("tocOverlay");
  function closeToc() {
    if (toc) toc.classList.remove("open");
    if (tocOverlay) tocOverlay.classList.remove("open");
  }
  if (tocBtn && toc) {
    tocBtn.addEventListener("click", function () {
      var open = toc.classList.toggle("open");
      if (tocOverlay) tocOverlay.classList.toggle("open", open);
    });
    if (tocOverlay) tocOverlay.addEventListener("click", closeToc);
    var tocClose = toc.querySelector(".toc-close");
    if (tocClose) tocClose.addEventListener("click", closeToc);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeToc();
    });
  }

  /* ---------- кнопка «наверх» ---------- */
  var toTop = document.querySelector(".to-top");
  if (toTop) {
    toTop.innerHTML = ICONS.up;
    window.addEventListener("scroll", function () {
      toTop.classList.toggle("show", window.scrollY > 700);
    }, { passive: true });
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- отметки о прочтении в оглавлениях ---------- */
  function markReadChapters() {
    var read = get("read", {});
    document.querySelectorAll("[data-ch-link]").forEach(function (a) {
      var n = a.getAttribute("data-ch-link");
      var slot = a.querySelector(".done-slot");
      if (slot) slot.innerHTML = read[n] ? '<span class="done" title="Прочитано">' + ICONS.check + "</span>" : "";
    });
  }
  markReadChapters();

  /* ================= страница главы ================= */
  if (pageType === "reader") {
    var path = (location.pathname.split("/").pop() || "index.html");
    var chNum = body.getAttribute("data-ch") || "";
    var chTitle = body.getAttribute("data-title") || "";

    var bar = document.querySelector(".progress i");
    var bmBtn = document.getElementById("bmBtn");

    function scrollPct() {
      var h = document.documentElement;
      var max = (h.scrollHeight - h.clientHeight) || 1;
      return Math.min(1, Math.max(0, (window.scrollY + 40) / max));
    }

    var saveTimer = null;
    function onScroll() {
      var p = scrollPct();
      if (bar) bar.style.width = (p * 100).toFixed(2) + "%";
      if (saveTimer) return;
      saveTimer = setTimeout(function () {
        saveTimer = null;
        set("pos_" + path, Math.round(p * 100));
        if (p > 0.96 && chNum) {
          var read = get("read", {});
          if (!read[chNum]) {
            read[chNum] = 1;
            set("read", read);
            toast("Глава прочитана — отмечу в оглавлении");
            markReadChapters();
          }
        }
      }, 700);
    }
    window.addEventListener("scroll", onScroll, { passive: true });

    /* восстановление позиции */
    var savedPct = get("pos_" + path, 0);
    if (savedPct > 4) {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      window.scrollTo(0, (savedPct / 100) * max - 40);
    }
    onScroll();

    /* последняя открытая глава */
    set("last", { path: path, num: chNum, title: chTitle });

    /* закладка */
    function isBookmarked() {
      var bm = get("bm", {});
      return !!bm[path];
    }
    function renderBm() {
      if (!bmBtn) return;
      bmBtn.innerHTML = isBookmarked() ? ICONS.bmFill : ICONS.bm;
      bmBtn.classList.toggle("is-on", isBookmarked());
      bmBtn.setAttribute("title", isBookmarked() ? "Убрать закладку" : "Поставить закладку");
    }
    if (bmBtn) {
      bmBtn.addEventListener("click", function () {
        var bm = get("bm", {});
        if (bm[path]) {
          delete bm[path];
          set("bm", bm);
          toast("Закладка убрана");
        } else {
          bm[path] = { num: chNum, title: chTitle, pct: Math.round(scrollPct() * 100), ts: Date.now() };
          set("bm", bm);
          toast("Закладка поставлена: " + (chNum ? "глава " + chNum : chTitle));
        }
        renderBm();
      });
      renderBm();
    }

    /* клавиши ← → */
    document.addEventListener("keydown", function (e) {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      var prev = body.getAttribute("data-prev");
      var next = body.getAttribute("data-next");
      if (e.key === "ArrowRight" && next) location.href = next;
      if (e.key === "ArrowLeft" && prev) location.href = prev;
    });
  }

  /* ================= главная ================= */
  if (pageType === "home") {
    /* продолжить чтение */
    var resume = document.getElementById("resume");
    var last = get("last", null);
    if (resume && last && last.path && last.path !== "index.html") {
      var pct = get("pos_" + last.path, 0);
      var label = (last.num ? "Глава " + last.num + " · " : "") + (last.title || "");
      resume.textContent = "Продолжить чтение — " + label + (pct > 4 ? " · " + pct + "%" : "");
      resume.setAttribute("href", last.path);
      resume.classList.remove("hidden");
    }

    /* закладки */
    var bmList = document.getElementById("bmList");
    var bmSection = document.getElementById("bmSection");
    var bm = get("bm", {});
    var keys = Object.keys(bm).sort(function (a, b) { return bm[b].ts - bm[a].ts; });
    if (bmList && keys.length) {
      if (bmSection) bmSection.classList.remove("hidden");
      keys.forEach(function (p) {
        var b = bm[p];
        var li = document.createElement("li");
        var a = document.createElement("a");
        a.href = p;
        a.innerHTML = "<span class=\"b-t\">" + (b.num ? "Глава " + b.num + " · " : "") + (b.title || "") + "</span><span class=\"b-p\">" + (b.pct || 0) + "%</span>";
        li.appendChild(a);
        bmList.appendChild(li);
      });
    }
  }
})();
