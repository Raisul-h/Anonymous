/* AnonimosXD — shared UI primitives */
(function () {
  const A = (window.A = window.A || {});

  const ICONS = {
    gear: '<path d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.1-1.56 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.65 8.9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1.03-1.56V3a2 2 0 1 1 4 0v.09A1.7 1.7 0 0 0 15.1 4.6a1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9v.09a1.7 1.7 0 0 0 1.56 1.03H21a2 2 0 1 1 0 4h-.09A1.7 1.7 0 0 0 19.4 15Z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    back: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    mic: '<rect x="9" y="2.5" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5"/>',
    play: '<path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor" stroke="none"/>',
    more: '<circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
    comment: '<path d="M21 11.5a8.5 8.5 0 0 1-12.7 7.5L3 21l1.7-5.1A8.5 8.5 0 1 1 21 11.5Z"/>',
    share: '<path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 13v6a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-6"/>',
    shield: '<path d="M12 3 5 6v5.5c0 4.6 3 7.7 7 9.5 4-1.8 7-4.9 7-9.5V6l-7-3Z"/><path d="m9.2 12 2 2 3.6-4"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/>',
    wallet: '<path d="M3.5 7.5A2.5 2.5 0 0 1 6 5h12.5A2.5 2.5 0 0 1 21 7.5v9A2.5 2.5 0 0 1 18.5 19H6a2.5 2.5 0 0 1-2.5-2.5v-9Z"/><path d="M3.5 8h14"/><circle cx="17" cy="12.5" r="1" fill="currentColor" stroke="none"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 7.8v.4"/>',
    alert: '<path d="M12 3.8 2.8 19.5a1.2 1.2 0 0 0 1.1 1.8h16.2a1.2 1.2 0 0 0 1.1-1.8L12 3.8Z"/><path d="M12 9v4.5M12 17v.4"/>',
    trash: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/><path d="M10 11v5M14 11v5"/>',
    undo: '<path d="M4 9h9a5.5 5.5 0 0 1 0 11H8"/><path d="m8 5-4 4 4 4"/>',
    bell: '<path d="M18 8.5a6 6 0 1 0-12 0c0 6-2.5 6.5-2.5 8h17c0-1.5-2.5-2-2.5-8Z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>',
    user: '<circle cx="12" cy="8" r="3.5"/><path d="M4.5 20.5c1.4-4.3 4-6.5 7.5-6.5s6.1 2.2 7.5 6.5"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8M16 5l3 3M14 7l2 2"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.3 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.3-3.6-8.5S9.6 5.9 12 3.5Z"/>',
    send: '<path d="M4 12 20 4l-4.5 16-3.4-6.2L4 12Z"/><path d="m12.1 13.8 4-4"/>',
    phone: '<path d="M6.5 3.5h3l1.2 4-2 1.4a12 12 0 0 0 6.4 6.4l1.4-2 4 1.2v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z"/>',
    video: '<rect x="3" y="6" width="12" height="12" rx="2.5"/><path d="m15 10.5 6-3.5v10l-6-3.5"/>',
    edit: '<path d="m4 20 4.2-1 10.6-10.6a2 2 0 0 0 0-2.8l-.4-.4a2 2 0 0 0-2.8 0L4.9 15.8 4 20Z"/>',
    logout: '<path d="M10 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H10"/><path d="M14 8l4 4-4 4M9 12h9"/>',
    ban: '<circle cx="12" cy="12" r="8.5"/><path d="m6 6 12 12"/>',
    flag: '<path d="M5 21V4M5 4h10.5l-1.4 4 1.4 4H5"/>',
    gift: '<rect x="3.5" y="8.5" width="17" height="4" rx="1"/><path d="M5 12.5V20h14v-7.5M12 8.5V20"/><path d="M12 8.5C9.5 8.5 8 7.4 8 5.8 8 4.3 9 3.5 10.2 3.5 11.9 3.5 12 6 12 8.5Zm0 0c2.5 0 4-1.1 4-2.7 0-1.5-1-2.3-2.2-2.3C12.1 3.5 12 6 12 8.5Z"/>',
    keyboard: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M6 13h.01M9.5 13h.01M13 13h.01M16.5 13h.01M8 16h8"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    download: '<path d="M12 3v12M7.5 10.5 12 15l4.5-4.5M4 20h16"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5.5A1.5 1.5 0 0 1 16.5 21h-11A1.5 1.5 0 0 1 4 19.5v-11A1.5 1.5 0 0 1 5.5 7H11"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="m4 17 5-5 4 4 3-3 4 4"/>',
    spark: '<path d="M12 3v3M12 18v3M4.2 7.5l2.6 1.5M17.2 15l2.6 1.5M4.2 16.5l2.6-1.5M17.2 9l2.6-1.5"/><circle cx="12" cy="12" r="3"/>',
    heart: '<path d="M12 20s-7.5-4.3-7.5-9.3A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 7.5 2.7C19.5 15.7 12 20 12 20Z"/>',
    star: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5Z"/>',
    sticker: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7.2L13.7 20H6.5A2.5 2.5 0 0 1 4 17.5v-11Z"/><path d="M20 13.7h-4.3a2 2 0 0 0-2 2V20"/>',
  };

  const ICON_NAMES_24 = new Set(["gear", "close", "back", "right", "arrow"]);

  const ui = {
    esc(s) {
      return String(s == null ? "" : s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    },
    icon(name, size = 18, cls = "") {
      const path = ICONS[name];
      if (!path) return "";
      return `<svg class="ico ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
    },
    id(prefix = "id") {
      return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`;
    },
    n(v) {
      return Number(v || 0).toLocaleString("en-US");
    },
    money(v) {
      return "৳" + Number(v || 0).toLocaleString("en-US");
    },
    plural(count, word, pluralWord) {
      return `${this.n(count)} ${Number(count) === 1 ? word : pluralWord || word + "s"}`;
    },
    timeAgo(ts) {
      const diff = Math.max(0, Date.now() - Number(ts || 0));
      const m = Math.floor(diff / 60000);
      if (m < 1) return "now";
      if (m < 60) return `${m}m`;
      const h = Math.floor(m / 60);
      if (h < 24) return `${h}h`;
      const d = Math.floor(h / 24);
      if (d < 7) return `${d}d`;
      return new Date(ts).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
    },
    clock(totalSeconds) {
      const s = Math.max(0, Math.floor(totalSeconds || 0));
      const m = Math.floor(s / 60);
      return `${m}:${String(s % 60).padStart(2, "0")}`;
    },
    mmss(totalSeconds) {
      const s = Math.max(0, Math.floor(totalSeconds || 0));
      const m = Math.floor(s / 60);
      return `${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
    },
    minutesLabel(totalSeconds) {
      const m = Math.floor(totalSeconds / 60);
      const s = Math.floor(totalSeconds % 60);
      return s ? `${m}m ${s}s` : `${m} min`;
    },
    expiryLabel(expiresAt) {
      const diff = expiresAt - Date.now();
      if (diff <= 0) return "Expired";
      const h = Math.floor(diff / 3600000);
      if (h >= 1) return `${h}h left`;
      return `${Math.max(1, Math.round(diff / 60000))}m left`;
    },
    pct(part, whole) {
      if (!whole) return 0;
      return Math.max(0, Math.min(100, Math.round((part / whole) * 100)));
    },
    hash(str) {
      let h = 2166136261;
      for (let i = 0; i < String(str).length; i++) {
        h ^= String(str).charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return Math.abs(h);
    },
    bars(seed, count = 38) {
      let x = this.hash(seed) || 1;
      const out = [];
      for (let i = 0; i < count; i++) {
        x = (x * 1664525 + 1013904223) % 4294967296;
        const base = 26 + (x % 62);
        const lift = i % 7 === 0 ? 12 : 0;
        out.push(Math.min(96, base + lift));
      }
      return out;
    },
    waveform(seed, count = 38, cls = "") {
      const bars = this.bars(seed, count);
      return `<div class="wave ${cls}" aria-hidden="true">${bars
        .map((h) => `<span style="--h:${h}%"></span>`)
        .join("")}<i class="played"></i><i class="head"></i></div>`;
    },
    voicePlayer(id, duration, seed, caption) {
      return `<div class="voice" data-voice="${this.esc(id)}" data-duration="${Number(duration) || 0}">
        <button class="voice-play" type="button" data-action="voice-toggle" data-id="${this.esc(id)}" aria-label="Play voice note, ${this.clock(duration)}" aria-pressed="false">${this.icon("play", 15)}</button>
        ${this.waveform(seed || id, 38)}
        <span class="dur" data-dur-label>${this.clock(duration)}</span>
      </div>${caption ? `<div class="caption">${this.esc(caption)}</div>` : ""}`;
    },
    ring(value, max, label, sub) {
      const p = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100));
      const c = 2 * Math.PI * 41;
      return `<div class="ring" role="img" aria-label="${this.esc(label)}">
        <svg viewBox="0 0 94 94" aria-hidden="true">
          <circle class="track" cx="47" cy="47" r="41" fill="none" stroke-width="6"/>
          <circle class="fill" cx="47" cy="47" r="41" fill="none" stroke-width="6"
            stroke-dasharray="${c}" stroke-dashoffset="${c - (c * p) / 100}"/>
        </svg>
        <div class="ring-text"><b>${this.esc(label)}</b><span>${this.esc(sub)}</span></div>
      </div>`;
    },
    avatarRing(iconName, pulse) {
      return `<div class="call-avatar-ring ${pulse ? "pulse" : ""}">${this.icon(iconName, 26)}</div>`;
    },
    /* ---------- toast ---------- */
    toast(message, opts = {}) {
      const root = document.getElementById("toast-root");
      if (!root) return { close() {} };
      root.innerHTML = "";
      const div = document.createElement("div");
      div.className = "toast";
      div.innerHTML = `<span class="toast-msg">${message}</span>`;
      let closed = false;
      const close = () => {
        if (closed) return;
        closed = true;
        clearTimeout(timer);
        div.classList.add("out");
        setTimeout(() => div.remove(), 190);
      };
      if (opts.action && opts.action.label) {
        const act = document.createElement("button");
        act.type = "button";
        act.className = "toast-act";
        act.textContent = opts.action.label;
        act.addEventListener("click", () => {
          close();
          try { opts.action.fn && opts.action.fn(); } catch (e) { console.warn(e); }
        });
        div.appendChild(act);
      }
      const x = document.createElement("button");
      x.type = "button";
      x.className = "toast-close";
      x.setAttribute("aria-label", "Dismiss notification");
      x.innerHTML = this.icon("close", 14);
      x.addEventListener("click", close);
      div.appendChild(x);
      root.appendChild(div);
      const timer = setTimeout(close, opts.action ? 6500 : opts.timeout || 3600);
      div._close = close;
      return { close, el: div };
    },

    /* ---------- sheet ---------- */
    openSheet(opts = {}) {
      const root = document.getElementById("overlay-root");
      if (!root) return null;
      this.closeSheet();
      this.stopVoice();
      const lastFocus = document.activeElement;
      const titleId = "sheet-title-" + Math.random().toString(36).slice(2, 7);
      const scrim = document.createElement("div");
      scrim.className = "scrim";
      scrim.innerHTML = `
        <section class="sheet ${opts.wide ? "wide" : ""} ${opts.tall ? "tall" : ""}"
          role="dialog" aria-modal="true" aria-labelledby="${titleId}" tabindex="-1">
          <div class="sheet-grip" aria-hidden="true"></div>
          <header class="sheet-head">
            <div>
              <h2 class="sheet-title" id="${titleId}">${opts.title || ""}</h2>
              ${opts.sub ? `<p class="sheet-sub">${opts.sub}</p>` : ""}
            </div>
            ${opts.dismissible === false ? "" : `<button class="sheet-close" type="button" data-sheet-close aria-label="Close dialog">${this.icon("close", 18)}</button>`}
          </header>
          <div class="sheet-body">${opts.body || ""}</div>
          <footer class="sheet-foot">${opts.foot || ""}</footer>
        </section>`;
      root.appendChild(scrim);
      const sheet = scrim.querySelector(".sheet");
      const bodyEl = scrim.querySelector(".sheet-body");
      const footEl = scrim.querySelector(".sheet-foot");
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      const close = () => {
        if (!scrim.isConnected) return;
        scrim.remove();
        document.body.style.overflow = prevOverflow;
        if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus();
        if (opts.onClose) opts.onClose();
      };
      const onKey = (e) => {
        if (e.key === "Escape" && opts.dismissible !== false) { e.preventDefault(); close(); return; }
        if (e.key !== "Tab") return;
        const focusables = Array.from(
          sheet.querySelectorAll('a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])')
        ).filter((el) => el.offsetParent !== null || el === document.activeElement);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      };
      scrim.addEventListener("keydown", onKey);
      scrim.addEventListener("click", (e) => {
        if (e.target === scrim && opts.dismissible !== false) close();
      });
      scrim.querySelectorAll("[data-sheet-close]").forEach((b) => b.addEventListener("click", close));

      const ctrl = {
        root: scrim, sheet, body: bodyEl, foot: footEl, close,
        setBody(html) { bodyEl.innerHTML = html; },
        setFoot(html) { if (footEl) footEl.innerHTML = html; },
      };
      if (opts.onMount) {
        requestAnimationFrame(() => {
          try { opts.onMount(ctrl); } catch (e) { console.warn(e); }
          const auto = sheet.querySelector("[data-autofocus]");
          if (auto) auto.focus();
          else {
            const firstInput = sheet.querySelector("input:not([type=hidden]), textarea, select");
            if (firstInput) firstInput.focus();
            else sheet.focus();
          }
        });
      } else {
        requestAnimationFrame(() => sheet.focus());
      }
      ui._sheet = ctrl;
      return ctrl;
    },
    closeSheet() {
      const s = ui._sheet;
      if (s) {
        ui._sheet = null;
        s.close();
      }
    },
    confirm(opts = {}) {
      return new Promise((resolve) => {
        let settled = false;
        const done = (v) => {
          if (settled) return;
          settled = true;
          resolve(v);
        };
        const ctrl = this.openSheet({
          title: opts.title || "Are you sure?",
          body: `<div class="center-block" style="padding:6px 0 4px">
              <div class="success-icon ${opts.danger ? "" : "brand"}" style="${opts.danger ? "background:var(--danger-soft);color:var(--danger)" : ""}">${this.icon(opts.danger ? "alert" : "info", 24)}</div>
              <p style="max-width:36ch;margin:0 auto">${opts.body || ""}</p>
            </div>`,
          foot: `<button class="btn btn-outline" type="button" data-confirm="no">${this.esc(opts.cancelLabel || "Cancel")}</button>
                 <button class="btn ${opts.danger ? "btn-danger" : "btn-primary"}" type="button" data-confirm="yes">${this.esc(opts.confirmLabel || "Confirm")}</button>`,
          onClose: () => done(false),
          onMount: (c) => {
            c.sheet.querySelector('[data-confirm="no"]').addEventListener("click", () => { done(false); c.close(); });
            c.sheet.querySelector('[data-confirm="yes"]').addEventListener("click", () => { done(true); c.close(); });
            c.sheet.querySelector('[data-confirm="no"]').focus();
          },
        });
        if (!ctrl) resolve(false);
      });
    },
    copy(text) {
      const done = () => this.toast("Copied to clipboard");
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done).catch(() => this.fallbackCopy(text, done));
      } else this.fallbackCopy(text, done);
    },
    fallbackCopy(text, done) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); done(); } catch (e) { this.toast("Couldn’t copy — select the text manually."); }
      ta.remove();
    },
    /* ---------- voice playback (feed posts) ---------- */
    play: null,
    stopVoice() {
      if (!this.play) return;
      clearInterval(this.play.timer);
      const el = document.querySelector(`[data-voice="${this.play.id}"]`);
      if (el) {
        el.classList.remove("is-playing");
        el.querySelector(".voice-play").setAttribute("aria-pressed", "false");
        el.querySelector(".voice-play").innerHTML = this.icon("play", 15);
      }
      this.play = null;
    },
    toggleVoice(btn) {
      const wrap = btn.closest(".voice");
      if (!wrap) return;
      const id = wrap.getAttribute("data-voice");
      const duration = Number(wrap.getAttribute("data-duration")) || 0;
      if (this.play && this.play.id === id) {
        if (this.play.playing) {
          clearInterval(this.play.timer);
          this.play.playing = false;
          wrap.classList.remove("is-playing");
          btn.setAttribute("aria-pressed", "false");
          btn.innerHTML = this.icon("play", 15);
        } else {
          this.play.playing = true;
          wrap.classList.add("is-playing");
          btn.setAttribute("aria-pressed", "true");
          btn.innerHTML = this.icon("pause", 15);
          this.tickVoice(wrap, duration);
        }
        return;
      }
      this.stopVoice();
      let elapsed = Number(wrap.dataset.elapsed || 0);
      if (elapsed >= duration) elapsed = 0;
      this.play = { id, duration, elapsed, playing: true, wrap, btn, timer: null };
      wrap.classList.add("is-playing");
      btn.setAttribute("aria-pressed", "true");
      btn.innerHTML = this.icon("pause", 15);
      this.tickVoice(wrap, duration);
    },
    tickVoice(wrap, duration) {
      const p = this.play;
      const tick = () => {
        if (!this.play || this.play.id !== p.id) return;
        if (this.play.playing && this.play.duration > 0) {
          this.play.elapsed += 0.2;
          if (this.play.elapsed >= this.play.duration) {
            this.play.elapsed = this.play.duration;
          }
        }
        const pct = p.duration ? (this.play.elapsed / p.duration) * 100 : 0;
        wrap.style.setProperty("--p", pct + "%");
        wrap.dataset.elapsed = String(this.play.elapsed);
        const lbl = wrap.querySelector("[data-dur-label]") || wrap.parentElement.querySelector("[data-dur-label]");
        if (lbl) lbl.textContent = `${this.clock(this.play.elapsed)} / ${this.clock(p.duration)}`;
        if (this.play.elapsed >= p.duration) {
          clearInterval(this.play.timer);
          p.playing = false;
          wrap.classList.remove("is-playing");
          p.btn.setAttribute("aria-pressed", "false");
          p.btn.innerHTML = this.icon("play", 15);
          setTimeout(() => {
            if (!this.play || this.play.id !== p.id) return;
            this.play.elapsed = 0;
            wrap.style.setProperty("--p", "0%");
            const l2 = wrap.querySelector("[data-dur-label]") || wrap.parentElement.querySelector("[data-dur-label]");
            if (l2) l2.textContent = this.clock(p.duration);
          }, 500);
        }
      };
      clearInterval(this.play.timer);
      tick();
      this.play.timer = setInterval(tick, 200);
    },
    notice(kind, html) {
      const iconName = kind === "warn" ? "alert" : kind === "danger" ? "alert" : kind === "ok" ? "check" : "info";
      return `<div class="notice ${kind ? "notice-" + kind : ""}">${this.icon(iconName, 16)}<div>${html}</div></div>`;
    },
    empty(title, text, actionHtml) {
      return `<div class="empty"><b>${this.esc(title)}</b><p>${this.esc(text)}</p>${actionHtml || ""}</div>`;
    },
    badge(text, cls) {
      return `<span class="badge ${cls || ""}">${this.esc(text)}</span>`;
    },
    statusDot(status) {
      return `<span class="status-dot status-${status || "offline"}" aria-hidden="true"></span>`;
    },
    privacyIcon(aud) {
      if (!aud || aud === "public") return "";
      const label = aud === "only_me" ? "Only me" : aud === "homies" ? "Homies only" : "Homies + Benched";
      return `<span class="post-lock" title="${this.esc(label)}" aria-label="${this.esc(label)}">${this.icon("lock", 12)}</span>`;
    },
    pageFade(html) {
      return `<div class="page-fade">${html}</div>`;
    },
    debounce(fn, wait = 180) {
      let t;
      return function (...args) {
        clearTimeout(t);
        t = setTimeout(() => fn.apply(this, args), wait);
      };
    },
    reducedMotion() {
      return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    },
    sleep(ms) {
      return new Promise((r) => setTimeout(r, ms));
    },
    scrollTop() {
      try { window.scrollTo({ top: 0, behavior: "instant" }); } catch (e) { window.scrollTo(0, 0); }
    },
  };

  A.ui = ui;
})();
