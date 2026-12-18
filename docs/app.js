(function () {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  const PAGE = 48;

  // ---- Helpers ----
  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  const toastEl = $("#toast");
  let toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2200);
  }

  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // ---- Reveal ----
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  // ---- Copy ----
  async function copyText(text, btn) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      if (btn) {
        const original = btn.dataset.label || btn.textContent;
        btn.dataset.label = original;
        btn.textContent = "Copied";
        btn.classList.add("is-done");
        clearTimeout(btn._t);
        btn._t = setTimeout(() => {
          btn.textContent = original;
          btn.classList.remove("is-done");
        }, 1600);
      }
      toast("Copied to clipboard");
    } catch (_) {
      toast("Couldn't copy — select the text manually");
    }
  }

  const copyTargets = { install: "#code-install", skill: "#code-skill" };
  $$("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sel = copyTargets[btn.dataset.copy];
      const el = sel ? $(sel) : null;
      if (el) copyText(el.textContent.trim(), btn);
    });
  });

  // ======================================================
  // Catalog explorer
  // ======================================================
  const catalog = window.SLOP_CATALOG;
  if (!catalog) return;

  const items = [];
  catalog.categories.forEach((cat) => {
    cat.patterns.forEach((p) => {
      items.push({
        id: p.id,
        title: p.title,
        tell: p.tell,
        confidence: p.confidence,
        correction: p.correction,
        category: cat.name,
        catBlurb: cat.blurb,
        surface: cat.surface,
        prefix: cat.prefix,
        haystack: (p.id + " " + p.title + " " + p.tell + " " + p.correction + " " + p.confidence + " " + cat.name).toLowerCase(),
      });
    });
  });

  const state = { q: "", surface: "all", category: "all", shown: PAGE };

  const searchEl = $("#search");
  const clearEl = $("#searchClear");
  const surfaceEl = $("#surfaceFilter");
  const chipsEl = $("#catChips");
  const gridEl = $("#patternGrid");
  const metaEl = $("#resultMeta");
  const emptyEl = $("#emptyState");
  const loadMoreEl = $("#loadMore");
  const resetEl = $("#resetFilters");
  const statTotalEl = $("#statTotal");

  if (statTotalEl) statTotalEl.textContent = String(items.length);

  function filtered() {
    const q = state.q.trim().toLowerCase();
    const terms = q ? q.split(/\s+/) : [];
    return items.filter((it) => {
      if (state.surface !== "all" && it.surface !== state.surface) return false;
      if (state.category !== "all" && it.prefix !== state.category) return false;
      for (const t of terms) {
        if (it.haystack.indexOf(t) === -1) return false;
      }
      return true;
    });
  }

  function cardHtml(it) {
    const tell = it.tell && it.tell.length > 190 ? it.tell.slice(0, 187).trimEnd() + "…" : it.tell;
    return (
      '<button class="pcard" type="button" data-id="' +
      escapeHtml(it.id) +
      '" data-surface="' +
      escapeHtml(it.surface) +
      '" aria-label="' +
      escapeHtml(it.id + " " + it.title + " — open details") +
      '">' +
      '<span class="pcard-top"><span class="pid">' +
      escapeHtml(it.id) +
      '</span><span class="pcat">' +
      escapeHtml(it.category) +
      "</span></span>" +
      "<strong>" +
      escapeHtml(it.title) +
      "</strong>" +
      (tell ? '<span class="ptell">' + escapeHtml(tell) + "</span>" : "") +
      "</button>"
    );
  }

  let currentList = [];

  function render() {
    currentList = filtered();
    const total = currentList.length;
    const slice = currentList.slice(0, state.shown);

    if (metaEl) {
      metaEl.innerHTML =
        "Showing <strong>" + slice.length + "</strong> of <strong>" + total + "</strong> " +
        (total === 1 ? "pattern" : "patterns") +
        (total !== items.length ? " · filtered from " + items.length : "");
    }

    if (gridEl) gridEl.innerHTML = slice.map(cardHtml).join("");

    const isEmpty = total === 0;
    if (emptyEl) emptyEl.hidden = !isEmpty;
    if (gridEl) gridEl.style.display = isEmpty ? "none" : "";
    if (loadMoreEl) {
      loadMoreEl.hidden = total <= state.shown;
      loadMoreEl.textContent = "Show " + Math.min(PAGE, total - state.shown) + " more patterns";
    }
  }

  function renderCategoryChips() {
    if (!chipsEl) return;
    let html =
      '<button type="button" class="cat-chip" data-cat="all" aria-pressed="true">All categories <span class="cnt">' +
      items.length +
      "</span></button>";
    catalog.categories.forEach((cat) => {
      html +=
        '<button type="button" class="cat-chip" data-cat="' +
        escapeHtml(cat.prefix) +
        '" aria-pressed="false">' +
        escapeHtml(cat.name) +
        ' <span class="cnt">' +
        cat.patterns.length +
        "</span></button>";
    });
    chipsEl.innerHTML = html;

    $$(".cat-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        state.category = chip.dataset.cat;
        state.shown = PAGE;
        $$(".cat-chip").forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
        render();
      });
    });
  }

  // ---- Filters ----
  if (searchEl) {
    searchEl.addEventListener("input", () => {
      state.q = searchEl.value;
      state.shown = PAGE;
      if (clearEl) clearEl.hidden = !state.q;
      render();
    });
  }

  if (clearEl) {
    clearEl.addEventListener("click", () => {
      if (searchEl) {
        searchEl.value = "";
        searchEl.focus();
      }
      state.q = "";
      state.shown = PAGE;
      clearEl.hidden = true;
      render();
    });
  }

  if (surfaceEl) {
    $$("#surfaceFilter button").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.surface = btn.dataset.surface;
        state.shown = PAGE;
        $$("#surfaceFilter button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        render();
      });
    });
  }

  if (loadMoreEl) {
    loadMoreEl.addEventListener("click", () => {
      state.shown += PAGE;
      render();
    });
  }

  function resetAll() {
    state.q = "";
    state.surface = "all";
    state.category = "all";
    state.shown = PAGE;
    if (searchEl) searchEl.value = "";
    if (clearEl) clearEl.hidden = true;
    $$("#surfaceFilter button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.surface === "all")));
    $$(".cat-chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.cat === "all")));
    render();
  }

  if (resetEl) resetEl.addEventListener("click", resetAll);

  // ---- Detail dialog ----
  const dialog = $("#patternDialog");
  const dlgId = $("#dlgId");
  const dlgCat = $("#dlgCat");
  const dlgTitle = $("#dlgTitle");
  const dlgTell = $("#dlgTell");
  const dlgConf = $("#dlgConf");
  const dlgFix = $("#dlgFix");
  const dlgCatBlurb = $("#dlgCatBlurb");
  const dlgClose = $("#dlgClose");
  const blockTell = $("#blockTell");
  const blockConf = $("#blockConf");
  const blockFix = $("#blockFix");
  const blockCat = $("#blockCat");

  function openPattern(id) {
    const it = items.find((x) => x.id === id);
    if (!it || !dialog) return;

    if (dlgId) {
      dlgId.textContent = it.id;
      dlgId.setAttribute("data-surface", it.surface);
    }
    if (dlgCat) dlgCat.textContent = it.category + " · " + it.surface;
    if (dlgTitle) dlgTitle.textContent = it.title;

    if (blockTell) blockTell.hidden = !it.tell;
    if (dlgTell) dlgTell.textContent = it.tell || "";

    if (blockConf) blockConf.hidden = !it.confidence;
    if (dlgConf) dlgConf.textContent = it.confidence || "";

    if (blockFix) blockFix.hidden = !it.correction;
    if (dlgFix) dlgFix.textContent = it.correction || "";

    if (blockCat) blockCat.hidden = !it.catBlurb;
    if (dlgCatBlurb) dlgCatBlurb.textContent = it.catBlurb || "";

    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    }
  }

  if (gridEl) {
    gridEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".pcard");
      if (btn) openPattern(btn.dataset.id);
    });
  }

  if (dlgClose && dialog) dlgClose.addEventListener("click", () => dialog.close());

  if (dialog) {
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
  }

  // ---- Init ----
  renderCategoryChips();
  render();
})();
