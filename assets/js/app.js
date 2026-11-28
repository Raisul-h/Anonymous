/* AnonimosXD — boot, router, chrome and global actions */
(function () {
  const A = (window.A = window.A || {});
  const d = A.data;
  const ui = A.ui;
  const views = A.views;
  const f = A.flows;
  const S = A.settings;
  const surf = A.surfaces;
  const esc = ui.esc;
  const st = () => d.state || d.init();
  const me = () => st().me;

  const SURFACES = {
    listener: { title: "Listener Mode", view: (tab) => surf.listener(tab), tab: "overview" },
    therapist: { title: "Therapist Portal", view: (tab) => surf.therapist(tab), tab: "requests" },
    admin: { title: "Admin Panel", view: (tab) => surf.admin(tab), tab: "overview" },
  };

  const USER_ROUTES = new Set(["stories", "voices", "homies", "listeners", "therapy", "therapyProfile", "profile", "settings"]);

  /* =========================================================
     Routing
     ========================================================= */
  const seg = (value) => {
    try { return decodeURIComponent(value || ""); } catch (e) { return value || ""; }
  };

  const parse = () => {
    const raw = String(location.hash || "").replace(/^#\/?/, "");
    const parts = raw.split("/").filter(Boolean).map(seg);
    const [a, b] = parts;
    if (!a || a === "view") return { name: "stories" };
    if (a === "stories") return { name: "stories" };
    if (a === "voices") return { name: "voices", id: b || null };
    if (a === "homies") return { name: "homies" };
    if (a === "listeners") return { name: "listeners", sub: ["owned", "listeners", "healers"].includes(b) ? b : "owned" };
    if (a === "therapy") return b ? { name: "therapyProfile", id: b } : { name: "therapy" };
    if (a === "profile") return { name: "profile", username: b || "" };
    if (a === "settings") return { name: "settings" };
    if (a === "listener-mode" && surf) return { name: "surface", key: "listener", tab: parts[1] || "overview" };
    if (a === "therapist-portal" && surf) return { name: "surface", key: "therapist", tab: parts[1] || "requests" };
    if (a === "admin" && surf) return { name: "surface", key: "admin", tab: parts[1] || "overview" };
    return { name: "stories" };
  };

  const activeTab = (r) => {
    if (r.name === "stories") return "stories";
    if (r.name === "voices") return "voices";
    if (r.name === "homies") return "homies";
    if (r.name === "listeners") return "listeners";
    if (r.name === "therapy" || r.name === "therapyProfile") return "therapy";
    return "";
  };

  const titleFor = (r) => {
    if (r.name === "stories") return "Stories";
    if (r.name === "voices") return "Voices";
    if (r.name === "homies") return "Homies";
    if (r.name === "listeners") return r.sub === "healers" ? "Healers" : r.sub === "listeners" ? "Listeners" : "Listener time";
    if (r.name === "therapy") return "Therapy";
    if (r.name === "therapyProfile") {
      const t = d.therapist(r.id);
      return t ? t.name : "Therapy";
    }
    if (r.name === "profile") return r.username && r.username !== me().username ? r.username : "Your profile";
    if (r.name === "settings") return "Settings";
    if (r.name === "surface" && SURFACES[r.key]) return SURFACES[r.key].title;
    return "AnonimosXD";
  };

  const pageHtml = (r) => {
    switch (r.name) {
      case "stories": return views.stories();
      case "voices": return views.voices(r.id);
      case "homies": return views.homies();
      case "listeners": return views.listeners(r.sub);
      case "therapy": return views.therapy();
      case "therapyProfile": return views.therapyProfile(r.id);
      case "profile": return views.profile(r.username);
      case "settings": return views.settings();
      case "surface": {
        const s = SURFACES[r.key] || SURFACES.listener;
        return s.view(r.tab);
      }
      default: return views.stories();
    }
  };

  /* =========================================================
     Theme
     ========================================================= */
  A.applyTheme = function () {
    const theme = st().theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#0c0a0a" : "#800000");
  };

  const setTheme = (value) => {
    const next = value === "dark" || value === "light" ? value : st().theme === "dark" ? "light" : "dark";
    st().theme = next;
    d.save();
    A.applyTheme();
    A.updateChrome();
    if (parse().name === "settings") A.render({ keepScroll: true });
    ui.toast(next === "dark" ? "Dark theme on" : "Light theme on");
  };

  /* =========================================================
     Chrome
     ========================================================= */
  const themeButton = () => {
    const dark = st().theme === "dark";
    return `<button class="icon-btn" type="button" data-action="theme" style="margin-left:0"
      aria-label="Switch to ${dark ? "light" : "dark"} theme" title="Toggle theme (D)">
      ${ui.icon(dark ? "sun" : "moon", 18)}
    </button>`;
  };

  const userChrome = (active) => {
    const m = me();
    return `<div class="app-head">
      <div class="identity">
        <a class="who" href="#/profile" aria-label="Open your anonymous profile" style="text-decoration:none">
          <span class="uname">${esc(m.username)}</span>
          <span class="tagline">Everyone is anonymous</span>
        </a>
        <div class="row" style="gap:0;margin-left:auto">
          ${active === "voices" ? `<button class="icon-btn" type="button" data-action="voice-record"
            aria-label="Record a voice note" title="Record a voice note">${ui.icon("mic", 18)}</button>` : ""}
          ${themeButton()}
          <a class="icon-btn" href="#/settings" aria-label="Settings" title="Settings" style="margin-left:0">${ui.icon("gear", 18)}</a>
        </div>
      </div>
      ${views.statChips()}
      ${views.tabs(active)}
    </div>`;
  };

  A.updateChrome = function (route) {
    const r = route || parse();
    const chrome = document.getElementById("chrome");
    if (!chrome) return;
    chrome.innerHTML = r.name === "surface" && SURFACES[r.key]
      ? surf.header(r.key, r.tab)
      : userChrome(activeTab(r));
    const fab = document.getElementById("fab");
    const showFab = ["homies", "listeners", "therapy", "therapyProfile"].includes(r.name);
    if (fab) fab.hidden = !showFab;
    const app = document.getElementById("app");
    if (app) {
      app.classList.toggle("has-fab", showFab);
      app.classList.toggle("voices-route", r.name === "voices");
    }
  };

  /* =========================================================
     Render
     ========================================================= */
  const updateComposeCounter = () => {
    const ta = document.querySelector("[data-composer-text]");
    const count = document.querySelector("[data-compose-count]");
    if (!ta || !count) return;
    const n = ta.value.length;
    count.textContent = `${n}/280`;
    count.classList.toggle("warn", n >= 260);
  };

  A.render = function (opts = {}) {
    const r = parse();
    const view = document.getElementById("view");
    if (!view) return;
    const y = window.scrollY;
    const feed = document.querySelector("[data-voices-scroll]");
    const feedTop = feed ? feed.scrollTop : 0;
    if (A.voices) A.voices.teardown();
    view.innerHTML = pageHtml(r);
    A.updateChrome(r);
    if (opts.keepScroll) {
      window.scrollTo(0, y);
    } else if (opts.scroll !== false) {
      window.scrollTo(0, 0);
    }
    if (r.name === "voices" && A.voices) {
      A.voices.mount({ id: r.id, top: opts.keepScroll ? feedTop : null });
    }
    document.title = `${titleFor(r)} — AnonimosXD`;
    updateComposeCounter();
    if (opts.focus) {
      try { view.focus({ preventScroll: true }); } catch (e) { view.focus(); }
    }
  };

  const go = (to) => {
    if (!to) return;
    if (location.hash === to) {
      A.render({ keepScroll: false });
      return;
    }
    location.hash = to;
  };

  const openUser = (user) => {
    if (!user) return;
    go("#/profile/" + encodeURIComponent(user));
  };

  const focusComposer = (mode = "post") => {
    if (parse().name !== "stories") {
      go("#/stories");
      setTimeout(() => {
        f.setComposeMode(mode);
        const el = document.querySelector("[data-composer-text]");
        if (el) {
          el.scrollIntoView({ block: "center", behavior: "smooth" });
          el.focus();
        }
      }, 160);
      return;
    }
    f.setComposeMode(mode);
    const el = document.querySelector("[data-composer-text]");
    if (el) {
      el.scrollIntoView({ block: "center", behavior: "smooth" });
      el.focus();
    }
  };

  const focusPeopleSearch = () => {
    if (parse().name !== "homies") {
      go("#/homies");
      setTimeout(() => document.querySelector('[data-input="homie-search"]')?.focus(), 160);
      return;
    }
    document.querySelector('[data-input="homie-search"]')?.focus();
  };

  /* =========================================================
     Actions
     ========================================================= */
  const unblock = (user) => {
    st().blocks = st().blocks.filter((x) => x !== user);
    if (st()._blockedHomies && st()._blockedHomies[user] && !st().homies.includes(user)) {
      st().homies.push(user);
      delete st()._blockedHomies[user];
    }
    d.save();
    A.updateChrome();
    A.render({ keepScroll: true });
    ui.toast(`Unblocked ${user}.`, {
      action: {
        label: "Undo",
        fn: () => {
          if (!st().blocks.includes(user)) st().blocks.push(user);
          st().homies = st().homies.filter((x) => x !== user);
          d.save();
          A.updateChrome();
          A.render({ keepScroll: true });
        },
      },
    });
  };

  const setSwatch = (el) => {
    const bg = el.dataset.bg;
    if (!bg) return;
    st().ui.composerBg = bg;
    document.querySelectorAll('[data-composer] [data-action="swatch"]').forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.bg === bg))
    );
  };

  const handleAction = (action, el, event) => {
    const data = el.dataset;
    switch (action) {
      case "nav":
        if (event) event.preventDefault();
        go(data.to || "#/stories");
        return;
      case "open-user":
        if (event) event.preventDefault();
        openUser(data.user);
        return;
      case "theme":
        setTheme(data.themeValue);
        return;
      case "compose":
        if (event) event.preventDefault();
        focusComposer("post");
        return;

      /* Voices */
      case "voice-record":
        f.setComposeMode("post");
        f.openVoiceRecorder();
        return;
      case "voices-top": A.voices.toTop(); return;
      case "voice-react": A.voices.react(data.id, data.kind); return;
      case "voice-reply": A.voices.reply(data.id); return;
      case "voice-share": A.voices.share(data.id); return;
      case "voice-menu": A.voices.menu(data.id); return;
      case "voice-transcript": A.voices.transcript(data.id); return;

      /* Stories + feed */
      case "feed-tab":
        st().ui.feedTab = data.tab || "global";
        A.render({ keepScroll: true });
        return;
      case "story-open": f.storyOpen(data.user); return;
      case "story-own-open": f.storyOwnOpen(); return;
      case "story-add": f.storyAdd(); return;
      case "story-see-all": f.storySeeAll(); return;
      case "compose-mode": f.setComposeMode(data.mode); updateComposeCounter(); return;
      case "compose-voice": f.openVoiceRecorder(); return;
      case "submit-compose": f.submitCompose(); return;
      case "swatch": setSwatch(el); return;
      case "post-menu": f.postMenu(data.id); return;
      case "react": f.react(data.id, data.kind); return;
      case "comments": f.comments(data.id); return;
      case "share": f.share(data.id); return;
      case "voice-toggle": ui.toggleVoice(el); return;
      case "aura-info": f.auraInfo(); return;
      case "buy-points": f.buyPoints(); return;
      case "crisis": f.crisis(); return;
      case "ad-why": S.adWhy(); return;
      case "ad-click": S.adDetails(data.id); return;

      /* Homies */
      case "homie-request": f.requestHomie(data.user); return;
      case "vibe-check": f.vibeCheck(data.user); return;
      case "homie-accept": f.homieAccept(data.id); return;
      case "homie-bench": f.homieBench(data.id); return;
      case "homie-reject": f.homieReject(data.id); return;
      case "rel-accept": f.relAccept(data.id); return;
      case "rel-decline": f.relDecline(data.id); return;
      case "open-chat": f.openChat(data.user); return;
      case "homie-call": f.homieCall(data.user); return;
      case "user-menu": f.userMenu(data.user); return;
      case "unblock": unblock(data.user); return;

      /* Listeners */
      case "listener-filter":
        st().ui.listenerFilter = data.filter || "all";
        A.render({ keepScroll: true });
        return;
      case "listener-chat": f.openChat(data.user); return;
      case "listener-call": f.listenerCall(data.user, data.tier); return;
      case "save-listener": f.saveListener(data.user); return;
      case "buy-listener-pack": f.buyListenerPack(); return;
      case "buy-healer-pack": f.buyHealerPack(); return;

      /* Therapy */
      case "therapy-mode":
        st().ui.therapyMode = data.mode || "all";
        A.render({ keepScroll: true });
        return;
      case "therapy-reset":
        st().ui.therapyQuery = "";
        st().ui.therapyMode = "all";
        st().ui.therapySort = "recommended";
        A.render({ keepScroll: true });
        return;
      case "hire": S.hire(data.id); return;
      case "hire-receipt": S.hireReceipt(data.id); return;
      case "hire-support": S.hireSupport(data.id); return;
      case "map": S.therapyMap(data.id); return;
      case "report": f.report(data.type, data.target, data.id || null, data.snapshot || null); return;

      /* Profile + settings */
      case "edit-profile": S.editProfile(); return;
      case "highlight-open": S.highlightOpen(data.id); return;
      case "highlight-info": S.highlightInfo(); return;
      case "apply-listener": S.applyListener(); return;
      case "listener-app-status": S.applicationStatus(); return;
      case "setting-section": S.open(data.section); return;
      default:
        if (surf && surf.handleAction) surf.handleAction(action, el);
    }
  };

  /* =========================================================
     Events
     ========================================================= */
  const bind = () => {
    document.addEventListener("click", (e) => {
      if (e.defaultPrevented) return;
      const userEl = e.target.closest("[data-open-user]");
      if (userEl && !userEl.closest("[data-action]")) {
        e.preventDefault();
        openUser(userEl.dataset.openUser);
        return;
      }
      const el = e.target.closest("[data-action]");
      if (!el) return;
      handleAction(el.dataset.action, el, e);
    });

    document.addEventListener("input", (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      if (t.matches("[data-composer-text]")) updateComposeCounter();
      if (t.matches('[data-input="homie-search"]')) {
        st().ui.homieQuery = t.value;
        views.renderHomieSearch(t.value);
      }
      if (t.matches('[data-input="therapy-search"]')) {
        st().ui.therapyQuery = t.value;
        views.updateTherapyList();
      }
    });

    document.addEventListener("change", (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      if (t.matches('[data-input="therapy-sort"]')) {
        st().ui.therapySort = t.value;
        views.updateTherapyList();
      }
      if (t.matches('[data-input="portal-therapist"]')) {
        st().ui.therapistId = t.value;
        A.render({ keepScroll: true });
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target;
      if (t instanceof Element && (t.matches("input, textarea, select") || t.isContentEditable)) return;
      if (document.querySelector(".scrim, .viewer")) return;

      const key = e.key;
      if (parse().name === "voices" && A.voices) {
        if (key === "ArrowDown" || key === "PageDown") { e.preventDefault(); A.voices.go(1); return; }
        if (key === "ArrowUp" || key === "PageUp") { e.preventDefault(); A.voices.go(-1); return; }
        if (key === "Home") { e.preventDefault(); A.voices.go(-Infinity); return; }
        if (key === "End") { e.preventDefault(); A.voices.go(Infinity); return; }
        if (key === " ") {
          const interactive = t instanceof Element && t.closest("button, a, [role='button'], summary, label");
          if (!interactive) { e.preventDefault(); A.voices.toggleActive(); return; }
        }
      }
      if (key === "1") { e.preventDefault(); go("#/stories"); return; }
      if (key === "2") { e.preventDefault(); go("#/voices"); return; }
      if (key === "3") { e.preventDefault(); go("#/homies"); return; }
      if (key === "4") { e.preventDefault(); go("#/listeners/owned"); return; }
      if (key === "5") { e.preventDefault(); go("#/therapy"); return; }
      if (key === "n" || key === "N") { e.preventDefault(); focusComposer("post"); return; }
      if (key === "b" || key === "B") { e.preventDefault(); f.buyPoints(); return; }
      if (key === "/") { e.preventDefault(); focusPeopleSearch(); return; }
      if (key === "d" || key === "D") { e.preventDefault(); setTheme(); return; }
      if (key === "?") { e.preventDefault(); f.shortcuts(); }
    });

    document.querySelector(".skip-link")?.addEventListener("click", (e) => {
      e.preventDefault();
      const view = document.getElementById("view");
      if (!view) return;
      try { view.focus({ preventScroll: true }); } catch (err) { view.focus(); }
      view.scrollIntoView({ block: "start" });
    });

    window.addEventListener("hashchange", () => {
      if (document.querySelector(".scrim")) ui.closeSheet();
      if (f.closeViewer) f.closeViewer();
      A.render({ keepScroll: false, focus: true });
    });
  };

  /* =========================================================
     Boot
     ========================================================= */
  const boot = () => {
    d.init();
    A.applyTheme();
    if (!location.hash || location.hash === "#" || location.hash === "#/") {
      try { history.replaceState(null, "", "#/stories"); } catch (e) { /* file:// fallback */ }
    }
    bind();
    A.render({ keepScroll: false });

    if (st().ui.firstBoot) {
      st().ui.firstBoot = false;
      d.save();
    }
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
