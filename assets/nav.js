/* BRONZESILVERGOLD.COM — LIGHTWEIGHT NAVIGATION SHELL */
(function () {
  "use strict";
  var scriptEl = document.currentScript;
  if (!scriptEl) return;

  var cfg = {
    root:         (scriptEl.getAttribute("data-root") || "/").replace(/\/?$/, "/"),
    domain:       scriptEl.getAttribute("data-domain") || "",
    exhibit:      scriptEl.getAttribute("data-exhibit") || "",
    exhibitId:    scriptEl.getAttribute("data-exhibit-id") || "",
    exhibitCode:  scriptEl.getAttribute("data-exhibit-code") || "",
    defaultTheme: scriptEl.getAttribute("data-theme-default") || "alabaster",
    lockTheme:    scriptEl.getAttribute("data-theme-lock") === "true"
  };

  var STORAGE_KEY = "bsg:theme";
  var FALLBACK_EXHIBITS = [
  {
    "id": "where-buckets-reign",
    "code": "EX. 01",
    "domain": "NBA",
    "title": "Where Buckets Reign",
    "window": "1957–2026",
    "status": "STUDIO",
    "path": "nba/where-buckets-reign/"
  },
  {
    "id": "nfl-2026-net-td",
    "code": "EX. 02",
    "domain": "NFL",
    "title": "2026 NFL // Net Touchdown Differential",
    "window": "2026 SEASON",
    "status": "LIVE",
    "path": "nfl/2026-net-td/"
  },
  {
    "id": "us-demographic-cohorts",
    "code": "EX. 03",
    "domain": "DEMOGRAPHICS",
    "title": "U.S. Demographic Telemetry",
    "window": "1901–2025",
    "status": "ARCHIVE",
    "path": "demographics/us-cohorts/"
  },
  {
    "id": "big3-roster-scarcity",
    "code": "EX. 04",
    "domain": "CROSS-DOMAIN",
    "title": "U.S. Men's Big 3 Roster Scarcity",
    "window": "1962–2026",
    "status": "ARCHIVE",
    "path": "demographics/roster-scarcity/"
  }
];

  function readInitialTheme() {
    if (cfg.lockTheme) return cfg.defaultTheme;
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "alabaster" || saved === "obsidian") return saved;
    } catch (_) {}
    return cfg.defaultTheme;
  }

  function applyTheme(theme, broadcast) {
    document.documentElement.setAttribute("data-bsg-theme", theme);
    if (!cfg.lockTheme) {
      try { localStorage.setItem(STORAGE_KEY, theme); } catch (_) {}
    }
    var label = document.querySelector(".bsg-theme-label");
    if (label) label.textContent = theme === "obsidian" ? "OBSIDIAN" : "ALABASTER";
    if (broadcast) {
      window.dispatchEvent(new CustomEvent("bsg:themechange", { detail: { theme: theme } }));
    }
  }

  var currentTheme = readInitialTheme();
  applyTheme(currentTheme, false);

  window.BSG = window.BSG || {};
  window.BSG.getTheme = function () {
    return document.documentElement.getAttribute("data-bsg-theme") || "alabaster";
  };
  window.BSG.setTheme = function (theme) {
    if (theme !== "alabaster" && theme !== "obsidian") return;
    currentTheme = theme;
    applyTheme(theme, true);
  };

  function resolvePath(rel) {
    if (!rel || rel === "/") return cfg.root;
    return cfg.root + rel.replace(/^\//, "");
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function renderDrawerItems(listEl, exhibits) {
    listEl.innerHTML = exhibits.map(function (ex) {
      var active = ex.id === cfg.exhibitId ? " is-active" : "";
      return (
        '<li class="bsg-drawer-item">' +
          '<a class="bsg-drawer-link' + active + '" href="' + escapeHTML(resolvePath(ex.path)) + '">' +
            '<span class="bsg-drawer-num">' + escapeHTML(ex.code || "") + '</span>' +
            '<span>' +
              '<span class="bsg-drawer-title">' + escapeHTML(ex.title) + '</span>' +
              '<span class="bsg-drawer-meta">' + escapeHTML(ex.domain) + " &middot; " + escapeHTML(ex.window || "") + '</span>' +
            '</span>' +
            '<span class="bsg-drawer-status" data-status="' + escapeHTML(ex.status || "") + '">' +
              escapeHTML(ex.status || "") +
            '</span>' +
          '</a>' +
        '</li>'
      );
    }).join("");
  }

  function mountShell() {
    if (document.querySelector(".bsg-shell")) return;

    var crumbs = "";
    if (cfg.domain) {
      crumbs += '<span class="bsg-sep bsg-sep-domain">//</span>';
      crumbs += '<span class="bsg-crumb-domain">' + escapeHTML(cfg.domain) + '</span>';
    }
    if (cfg.exhibit) {
      crumbs += '<span class="bsg-sep">//</span>';
      crumbs += '<span class="bsg-crumb-exhibit">' + escapeHTML(cfg.exhibit) + '</span>';
    }

    var themeBtnHTML = cfg.lockTheme ? "" : (
      '<button type="button" class="bsg-btn" id="bsg-theme-toggle" aria-label="Toggle Alabaster or Obsidian theme">' +
        '<span class="bsg-theme-dot" aria-hidden="true"></span>' +
        '<span class="bsg-theme-label">' + (currentTheme === "obsidian" ? "OBSIDIAN" : "ALABASTER") + '</span>' +
      '</button>'
    );

    var codeHTML = cfg.exhibitCode ? '<span class="bsg-ex-code">' + escapeHTML(cfg.exhibitCode) + '</span>' : "";

    var header = document.createElement("header");
    header.className = "bsg-shell bsg-no-print";
    header.setAttribute("role", "banner");
    header.setAttribute("data-html2canvas-ignore", "true");
    header.innerHTML =
      '<div class="bsg-shell-inner">' +
        '<div class="bsg-shell-left">' +
          '<a class="bsg-brand" href="' + escapeHTML(resolvePath("/")) + '" aria-label="Bronze Silver Gold Pattern Index">' +
            '<span class="bsg-triad" aria-hidden="true"><i></i><i></i><i></i></span>' +
            '<span class="bsg-brand-full">BRONZESILVERGOLD</span>' +
            '<span class="bsg-brand-short">BSG</span>' +
          '</a>' +
          crumbs +
        '</div>' +
        '<div class="bsg-shell-right">' +
          codeHTML + themeBtnHTML +
          '<button type="button" class="bsg-btn" id="bsg-index-toggle" aria-expanded="false" aria-controls="bsg-drawer">INDEX</button>' +
        '</div>' +
      '</div>';

    var drawer = document.createElement("nav");
    drawer.id = "bsg-drawer";
    drawer.className = "bsg-drawer bsg-no-print";
    drawer.setAttribute("aria-label", "Pattern Index");
    drawer.setAttribute("data-html2canvas-ignore", "true");
    drawer.innerHTML =
      '<div class="bsg-drawer-head">' +
        '<span>PATTERN ARCHIVE</span>' +
        '<a href="' + escapeHTML(resolvePath("/")) + '" style="color:inherit;text-decoration:none;">ALL EXHIBITS &rarr;</a>' +
      '</div>' +
      '<ul class="bsg-drawer-list" id="bsg-drawer-list"></ul>';

    document.body.insertBefore(drawer, document.body.firstChild);
    document.body.insertBefore(header, document.body.firstChild);

    var indexBtn = document.getElementById("bsg-index-toggle");
    var listEl = document.getElementById("bsg-drawer-list");
    var themeBtn = document.getElementById("bsg-theme-toggle");

    function setDrawer(open) {
      drawer.classList.toggle("is-open", open);
      indexBtn.setAttribute("aria-expanded", String(open));
    }

    indexBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      setDrawer(!drawer.classList.contains("is-open"));
    });

    document.addEventListener("click", function (e) {
      if (drawer.classList.contains("is-open") && !drawer.contains(e.target) && e.target !== indexBtn) {
        setDrawer(false);
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        setDrawer(false);
        indexBtn.focus();
      }
    });

    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        var next = window.BSG.getTheme() === "obsidian" ? "alabaster" : "obsidian";
        window.BSG.setTheme(next);
      });
    }

    renderDrawerItems(listEl, FALLBACK_EXHIBITS);
    fetch(resolvePath("assets/manifest.json"), { cache: "no-cache" })
      .then(function (res) { if (!res.ok) throw new Error(); return res.json(); })
      .then(function (data) { if (data && Array.isArray(data.exhibits)) renderDrawerItems(listEl, data.exhibits); })
      .catch(function () {});
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountShell);
  else mountShell();
})();
