/* AnonimosXD — Voices: a full-height, snap-scrolling reel of anonymous voice notes */
(function () {
  const A = (window.A = window.A || {});
  const ui = A.ui;
  const d = A.data;
  const f = A.flows;
  const esc = ui.esc;
  const st = () => d.state || d.init();
  const me = () => st().me;

  const voices = (A.voices = {});

  let feedEl = null;
  let observer = null;
  let chromeRO = null;
  let measureRaf = 0;

  voices.activeId = null;
  voices.focusNext = null;

  const roleOf = (user) => {
    if ((st().listeners || []).some((l) => l.user === user)) return "Listener";
    if ((st().healers || []).some((h) => h.user === user)) return "Healer";
    return null;
  };

  const findItem = (id) => (d.voices ? d.voices().find((x) => x.id === id) : null);

  const reelById = (id) => {
    if (!feedEl || !id) return null;
    return Array.from(feedEl.querySelectorAll("[data-voice-reel]")).find((el) => el.dataset.reelId === id) || null;
  };

  const sections = () => (feedEl ? Array.from(feedEl.querySelectorAll(".voice-reel")) : []);

  const toneClass = (tone) => (["maroon", "black", "cream"].includes(tone) ? tone : "maroon");

  const transcriptOf = (item) => item.transcript || item.caption || "";

  const badgeText = (item) => `${roleOf(item.user) ? roleOf(item.user) + " voice" : "Anonymous voice"}`;

  /* =========================================================
     Reel markup
     ========================================================= */
  voices.reel = function (item, index, total) {
    const mine = item.user === me().username;
    const homie = st().homies.includes(item.user);
    const role = roleOf(item.user);
    const caption = item.caption || transcriptOf(item) || "A voice note";
    const place = [item.lang, item.city].filter(Boolean).join(" · ");
    return `<article class="voice-reel tone-${toneClass(item.tone)}" data-voice-reel data-reel-id="${esc(item.id)}"
      data-reel-index="${index}" data-reel-total="${total}" data-reel-user="${esc(item.user)}"
      aria-label="Voice ${index + 1} of ${total} by ${esc(item.user)}. ${esc(caption)}">
      <div class="reel-top">
        <span class="reel-kicker">${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}</span>
        <span class="reel-mood">${esc(item.mood || "Voice note")}</span>
      </div>
      <div class="reel-body">
        <div class="reel-core">
          <div class="reel-author">
            <button class="reel-user" type="button" data-action="open-user" data-user="${esc(item.user)}">${esc(item.user)}</button>
            ${role ? ui.badge(role, "badge-brand") : ""}
            ${mine ? ui.badge("You") : homie ? ui.badge("Homie") : ""}
            <span class="reel-time">${ui.timeAgo(item.at)}</span>
            ${ui.privacyIcon(item.audience)}
          </div>
          <h2 class="reel-caption">${esc(caption)}</h2>
          <p class="reel-meta">${esc(place || badgeText(item))}</p>
          <div class="voice reel-player" data-voice="${esc(item.id)}" data-duration="${Number(item.duration) || 0}">
            <button class="voice-play reel-play" type="button" data-action="voice-toggle" data-id="${esc(item.id)}"
              aria-label="Play voice note by ${esc(item.user)}, ${ui.clock(item.duration)}" aria-pressed="false">${ui.icon("play", 22)}</button>
            <div class="reel-player-main">
              ${ui.waveform(item.id, 46, "reel-wave")}
              <div class="reel-player-meta">
                <span class="dur" data-dur-label>${ui.clock(item.duration)}</span>
                <span class="reel-demo">Simulated<span class="sr-only"> playback</span></span>
              </div>
            </div>
          </div>
          <div class="reel-actions" aria-label="Voice actions">
            <button class="reel-act w ${item.reacted === "w" ? "on" : ""}" type="button" data-action="voice-react" data-id="${esc(item.id)}" data-kind="w"
              aria-pressed="${item.reacted === "w"}" aria-label="W, ${item.reactions.w} reactions">
              <span class="reel-act-glyph" aria-hidden="true">W</span><span class="count">${ui.n(item.reactions.w)}</span>
            </button>
            <button class="reel-act love ${item.reacted === "love" ? "on" : ""}" type="button" data-action="voice-react" data-id="${esc(item.id)}" data-kind="love"
              aria-pressed="${item.reacted === "love"}" aria-label="Love, ${item.reactions.love} reactions">
              ${ui.icon("heart", 16)}<span class="count">${ui.n(item.reactions.love)}</span>
            </button>
            <button class="reel-act" type="button" data-action="voice-reply" data-id="${esc(item.id)}"
              aria-label="Reply, ${item.replies} replies">${ui.icon("comment", 16)}<span class="count" data-reply-count>${ui.n(item.replies)}</span></button>
            <button class="reel-act" type="button" data-action="voice-share" data-id="${esc(item.id)}"
              aria-label="Share, ${item.shares} shares">${ui.icon("share", 16)}<span class="count" data-share-count>${ui.n(item.shares)}</span></button>
            <button class="reel-act reel-act-menu" type="button" data-action="voice-menu" data-id="${esc(item.id)}"
              aria-label="More options for ${esc(item.user)}’s voice">${ui.icon("more", 18)}</button>
          </div>
        </div>
        <div class="reel-foot">
          <button class="reel-link" type="button" data-action="voice-transcript" data-id="${esc(item.id)}">${ui.icon("comment", 14)} Transcript</button>
          <button class="reel-link" type="button" data-action="crisis">${ui.icon("heart", 14)} Crisis support</button>
        </div>
      </div>
    </article>`;
  };

  const endCard = (total) => `<section class="voice-reel voice-reel-end" data-end-card aria-label="End of voices">
    <div class="reel-end-inner">
      <div class="reel-end-mark">${ui.icon("mic", 24)}</div>
      <span class="kicker">That’s everyone for now</span>
      <h2>You heard ${total} anonymous ${total === 1 ? "voice" : "voices"}.</h2>
      <p>No names. No faces. Just people being honest for a minute. If one of them sounded like you, you’re allowed to say so too.</p>
      <div class="reel-end-actions">
        <button class="btn btn-primary" type="button" data-action="voice-record">${ui.icon("mic", 15)} Record a voice</button>
        <button class="btn btn-outline" type="button" data-action="voices-top">Back to the top</button>
        <button class="btn btn-quiet" type="button" data-action="crisis">Crisis support</button>
      </div>
      <p class="tiny">Voice notes are transcribed and checked before publishing. Crisis language never goes public — support comes first.</p>
    </div>
  </section>`;

  voices.view = function (id) {
    const items = d.voices();
    if (!items.length) {
      return `<div class="voices-empty">
        <div class="reel-end-mark">${ui.icon("mic", 24)}</div>
        <h1>No voices yet</h1>
        <p>Someone has to go first. Record a short note — no photo, no name, just your voice.</p>
        <button class="btn btn-primary" type="button" data-action="voice-record">${ui.icon("mic", 15)} Record the first voice</button>
      </div>`;
    }
    return `<div class="voices-page">
      <div class="voices-feed" data-voices-scroll tabindex="0"
        aria-label="Voices reel. ${items.length} anonymous voice notes. Swipe or use arrow keys to move between them.">
        ${items.map((item, i) => voices.reel(item, i, items.length)).join("")}
        ${endCard(items.length)}
      </div>
      <div class="sr-only" aria-live="polite" data-voices-live></div>
    </div>`;
  };

  /* =========================================================
     Mount / scroll / active reel
     ========================================================= */
  const measureChrome = () => {
    const chrome = document.getElementById("chrome");
    const app = document.getElementById("app");
    if (!chrome || !app) return;
    app.style.setProperty("--chrome-h", chrome.offsetHeight + "px");
  };

  const setActive = (el) => {
    if (!el) return;
    if (el.hasAttribute("data-end-card")) {
      if (voices.activeId !== null && ui.play) ui.stopVoice();
      voices.activeId = null;
      sections().forEach((r) => r.classList.remove("is-active"));
      const live = document.querySelector("[data-voices-live]");
      if (live) live.textContent = "End of voices.";
      return;
    }
    const id = el.dataset.reelId;
    if (!id || voices.activeId === id) return;
    if (ui.play && ui.play.id !== id) ui.stopVoice();
    voices.activeId = id;
    sections().forEach((r) => r.classList.toggle("is-active", r === el));
    const live = document.querySelector("[data-voices-live]");
    if (live) {
      const n = Number(el.dataset.reelIndex) + 1;
      const total = el.dataset.reelTotal;
      live.textContent = `Voice ${n} of ${total} by ${el.dataset.reelUser}. ${el.querySelector(".reel-caption")?.textContent || ""}`;
    }
  };

  const activeReel = () => (voices.activeId ? reelById(voices.activeId) : null);

  const nearestIndex = () => {
    const list = sections();
    if (!feedEl || !list.length) return 0;
    let best = 0;
    let dist = Infinity;
    list.forEach((el, i) => {
      const delta = Math.abs(el.offsetTop - feedEl.scrollTop);
      if (delta < dist) { dist = delta; best = i; }
    });
    return best;
  };

  const scrollToEl = (el, smooth) => {
    if (!feedEl || !el) return;
    const reduce = ui.reducedMotion && ui.reducedMotion();
    feedEl.scrollTo({ top: el.offsetTop, behavior: smooth && !reduce ? "smooth" : "auto" });
    setActive(el);
  };

  voices.go = function (delta) {
    const list = sections();
    if (!list.length) return;
    let base = list.findIndex((el) => el.classList.contains("is-active"));
    if (base < 0) base = nearestIndex();
    let next;
    if (delta === Infinity) next = list.length - 1;
    else if (delta === -Infinity) next = 0;
    else next = Math.max(0, Math.min(list.length - 1, base + delta));
    scrollToEl(list[next], true);
  };

  voices.toTop = function () {
    const list = sections();
    if (list.length) scrollToEl(list[0], true);
  };

  voices.toggleActive = function () {
    const reel = activeReel() || sections().find((el) => !el.hasAttribute("data-end-card"));
    const btn = reel && reel.querySelector(".voice-play");
    if (btn) ui.toggleVoice(btn);
  };

  voices.mount = function (opts = {}) {
    voices.teardown();
    feedEl = document.querySelector("[data-voices-scroll]");
    if (!feedEl) return;
    measureChrome();

    const chrome = document.getElementById("chrome");
    if (window.ResizeObserver && chrome) {
      chromeRO = new ResizeObserver(() => {
        cancelAnimationFrame(measureRaf);
        measureRaf = requestAnimationFrame(measureChrome);
      });
      chromeRO.observe(chrome);
    }
    window.addEventListener("resize", measureChrome, { passive: true });

    const list = sections();
    if (!list.length) return;

    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          let best = null;
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            if (!best || entry.intersectionRatio > best.ratio) best = { el: entry.target, ratio: entry.intersectionRatio };
          });
          if (best && best.ratio >= 0.5) setActive(best.el);
        },
        { root: feedEl, threshold: [0.35, 0.6, 0.9] }
      );
      list.forEach((el) => observer.observe(el));
    }

    const focusId = voices.focusNext;
    voices.focusNext = null;
    if (focusId) {
      const target = reelById(focusId);
      if (target) { feedEl.scrollTop = target.offsetTop; setActive(target); return; }
    }
    if (opts.id) {
      const target = reelById(opts.id);
      if (target) { feedEl.scrollTop = target.offsetTop; setActive(target); return; }
    }
    if (Number.isFinite(opts.top)) {
      feedEl.scrollTop = Math.max(0, opts.top);
      const nearest = list[nearestIndex()];
      if (nearest) setActive(nearest);
      return;
    }
    setActive(list[0]);
  };

  voices.teardown = function () {
    if (observer) { observer.disconnect(); observer = null; }
    if (chromeRO) { chromeRO.disconnect(); chromeRO = null; }
    cancelAnimationFrame(measureRaf);
    window.removeEventListener("resize", measureChrome);
    if (ui.play) ui.stopVoice();
    voices.activeId = null;
    feedEl = null;
  };

  /* =========================================================
     Actions
     ========================================================= */
  const updateReel = (id) => {
    const reel = reelById(id);
    if (!reel) return;
    const item = findItem(id);
    if (!item) return;
    reel.querySelectorAll('[data-action="voice-react"]').forEach((btn) => {
      const kind = btn.dataset.kind;
      const on = item.reacted === kind;
      btn.classList.toggle("on", on);
      btn.setAttribute("aria-pressed", String(on));
      const count = btn.querySelector(".count");
      if (count) count.textContent = ui.n(item.reactions[kind] || 0);
      btn.setAttribute("aria-label", `${kind === "w" ? "W" : "Love"}, ${item.reactions[kind] || 0} reactions`);
    });
    const reply = reel.querySelector("[data-reply-count]");
    if (reply) reply.textContent = ui.n(item.replies);
    const shares = reel.querySelector("[data-share-count]");
    if (shares) shares.textContent = ui.n(item.shares);
  };

  voices.react = function (id, kind) {
    const item = findItem(id);
    if (!item || (kind !== "w" && kind !== "love")) return;
    const target = item.ref;
    target.reactions = target.reactions || { w: 0, love: 0 };
    if (target.reacted === kind) {
      target.reactions[kind] = Math.max(0, target.reactions[kind] - 1);
      target.reacted = null;
      ui.toast("Reaction removed");
    } else {
      if (target.reacted) target.reactions[target.reacted] = Math.max(0, target.reactions[target.reacted] - 1);
      target.reactions[kind] += 1;
      target.reacted = kind;
      ui.toast(`${kind === "w" ? "W" : "Love"} sent${item.user === me().username ? "" : " · +1 Aura to " + item.user}`);
    }
    d.save();
    updateReel(id);
  };

  voices.reply = function (id) {
    const item = findItem(id);
    if (!item) return;
    if (item.source === "post") { f.comments(item.postId); return; }

    const ref = item.ref;
    ref.commentList = Array.isArray(ref.commentList) ? ref.commentList : [];
    const ctrl = ui.openSheet({
      title: "Replies",
      sub: `${item.replies} on ${item.user}’s voice`,
      body: `<div class="panel-soft mb-3">
          <div class="person-line"><button class="person-name" type="button" style="font-size:12.5px" data-open-user="${esc(item.user)}">${esc(item.user)}</button><span class="meta">${ui.timeAgo(item.at)} · ${ui.clock(item.duration)}</span></div>
          <p class="small mt-1" style="color:var(--ink-2);white-space:pre-wrap">${esc(item.caption || transcriptOf(item).slice(0, 220))}</p>
        </div>
        <div data-voice-comment-list>${f.commentListHtml(ref)}</div>
        <form data-voice-reply-form novalidate>
          <div class="field mt-3">
            <label for="voice-reply-input">Add a kind reply</label>
            <textarea id="voice-reply-input" class="textarea" style="min-height:74px" maxlength="300" placeholder="Say something human…" data-autofocus></textarea>
            <div class="field-hint">Replies are checked for toxicity. Crisis language never gets posted publicly.</div>
            <div class="err" data-voice-reply-err></div>
          </div>
          <div class="spread"><span class="field-hint">Visible to anyone who can see this voice</span>
            <button class="btn btn-primary btn-sm" type="submit">Reply</button></div>
        </form>`,
      foot: `<button class="btn btn-outline" type="button" data-close>Close</button>`,
    });
    if (!ctrl) return;
    ctrl.foot.querySelector("[data-close]").addEventListener("click", ctrl.close);
    const form = ctrl.body.querySelector("[data-voice-reply-form]");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const ta = form.querySelector("textarea");
      const text = ta.value.trim();
      const err = form.querySelector("[data-voice-reply-err]");
      if (!text) { err.textContent = "Write a reply before posting."; ta.focus(); return; }
      if (f.hasCrisisLanguage(text)) {
        err.textContent = "";
        ctrl.close();
        f.crisis({ title: "That sounds heavy", body: "We didn’t post that reply. Please let us point you toward someone who can listen right now." });
        return;
      }
      if (/(idiot|stupid|pathetic|worthless|nobody asked|kill yourself|hate you)/i.test(text)) {
        err.textContent = "This reply wasn’t posted. Let’s keep this space kind — try rephrasing.";
        ta.focus();
        return;
      }
      ref.commentList.push({ user: me().username, text, at: Date.now() });
      d.save();
      ta.value = "";
      err.textContent = "";
      const listEl = ctrl.body.querySelector("[data-voice-comment-list]");
      if (listEl) listEl.innerHTML = f.commentListHtml(ref);
      const sub = ctrl.sheet.querySelector(".sheet-sub");
      if (sub) sub.textContent = `${ref.commentList.length} on ${item.user}’s voice`;
      updateReel(id);
      ui.toast("Reply posted");
    });
  };

  voices.share = function (id) {
    const item = findItem(id);
    if (!item) return;
    const link = `https://anonimosxd.app/voices/${encodeURIComponent(item.id)}`;
    const ctrl = ui.openSheet({
      title: "Share this voice",
      sub: "Links still respect the voice’s audience and blocks.",
      body: `<div class="field">
          <label for="voice-share-link">Voice link</label>
          <div class="row"><input id="voice-share-link" class="input" value="${esc(link)}" readonly><button class="btn btn-outline btn-sm" type="button" data-copy>Copy</button></div>
          <div class="field-hint">No name, no photo — just the note and its replies.</div>
        </div>
        <div class="pref-block"><h3>Send to a Homie</h3>
          <div class="pref-list">
            ${st().homies.length
              ? st().homies.map((u) => `<button class="pref-line" type="button" data-send="${esc(u)}" style="width:100%;text-align:left"><span class="p-main"><span class="p-title">${esc(u)}</span><span class="p-sub">Homie · free</span></span>${ui.icon("send", 15)}</button>`).join("")
              : `<p class="small muted" style="padding:8px 0">No Homies yet. You can still copy the link.</p>`}
          </div>
        </div>`,
      foot: `<button class="btn btn-outline" type="button" data-close>Close</button>`,
    });
    if (!ctrl) return;
    ctrl.foot.querySelector("[data-close]").addEventListener("click", ctrl.close);
    ctrl.body.querySelector("[data-copy]").addEventListener("click", () => ui.copy(link));
    ctrl.body.querySelectorAll("[data-send]").forEach((b) =>
      b.addEventListener("click", () => {
        item.ref.shares = (Number(item.ref.shares) || 0) + 1;
        d.save();
        b.disabled = true;
        const sub = b.querySelector(".p-sub");
        if (sub) sub.textContent = "Sent";
        updateReel(id);
        ui.toast(`Sent to ${b.dataset.send}`);
      })
    );
  };

  voices.menu = function (id) {
    const item = findItem(id);
    if (!item) return;
    if (item.source === "post") { f.postMenu(item.postId); return; }

    const mine = item.user === me().username;
    const ctrl = ui.openSheet({
      title: "Voice options",
      sub: mine ? "Your voice" : item.user,
      body: `<div class="pref-list">
        <button class="settings-row" type="button" data-act="profile"><span class="s-main"><span class="s-title">View profile</span></span>${ui.icon("right", 15)}</button>
        <button class="settings-row" type="button" data-act="transcript"><span class="s-main"><span class="s-title">Read transcript</span><span class="s-sub">Text version of this voice note</span></span>${ui.icon("comment", 15)}</button>
        ${!mine ? `<button class="settings-row" type="button" data-act="mute"><span class="s-main"><span class="s-title">Mute ${esc(item.user)}</span><span class="s-sub">Hide their stories and voices</span></span></button>
        <button class="settings-row" type="button" data-act="block"><span class="s-main"><span class="s-title">Block ${esc(item.user)}</span><span class="s-sub">Content and contact are hidden both ways</span></span></button>
        <button class="settings-row" type="button" data-act="cut"><span class="s-main"><span class="s-title">Cut off</span><span class="s-sub">End this connection without a public block</span></span></button>` : ""}
        <button class="settings-row" type="button" data-act="report"><span class="s-main"><span class="s-title">Report voice</span><span class="s-sub">Private review with a transcript snapshot</span></span></button>
        ${mine ? `<button class="settings-row" type="button" data-act="delete"><span class="s-main"><span class="s-title" style="color:var(--danger)">Delete voice</span><span class="s-sub">Can be undone right after</span></span></button>` : ""}
      </div>`,
      foot: `<button class="btn btn-outline" type="button" data-close>Close</button>`,
    });
    if (!ctrl) return;
    ctrl.foot.querySelector("[data-close]").addEventListener("click", ctrl.close);
    ctrl.body.querySelectorAll("[data-act]").forEach((b) =>
      b.addEventListener("click", () => {
        const act = b.dataset.act;
        ctrl.close();
        if (act === "profile") { location.hash = "#/profile/" + encodeURIComponent(item.user); return; }
        if (act === "transcript") { voices.transcript(id); return; }
        if (act === "mute") { f.muteUser(item.user); return; }
        if (act === "block") { f.blockUser(item.user); return; }
        if (act === "cut") { f.cutOffUser(item.user); return; }
        if (act === "report") { f.report("voice", item.user, item.id, transcriptOf(item)); return; }
        if (act === "delete") {
          const original = item.ref;
          const index = st().voices.findIndex((x) => x.id === original.id);
          if (index < 0) return;
          st().voices.splice(index, 1);
          d.save();
          A.render({ keepScroll: true });
          ui.toast("Voice deleted", {
            action: {
              label: "Undo",
              fn: () => {
                st().voices.splice(index, 0, original);
                d.save();
                A.render({ keepScroll: true });
              },
            },
          });
        }
      })
    );
  };

  voices.transcript = function (id) {
    const item = findItem(id);
    if (!item) return;
    const text = transcriptOf(item);
    const ctrl = ui.openSheet({
      title: "Transcript",
      sub: `${item.user} · ${ui.clock(item.duration)} voice note`,
      body: `<div class="reel-transcript">
          <span class="kicker">${esc(item.mood || "Voice note")}</span>
          <blockquote>${esc(text || "No transcript available for this voice.")}</blockquote>
          <p class="tiny muted">${esc([item.lang, item.city].filter(Boolean).join(" · "))}${item.lang || item.city ? " · " : ""}${ui.timeAgo(item.at)}</p>
        </div>
        <div class="notice mt-3">${ui.icon("shield", 16)}<div>Transcripts are generated locally in this demo. In production they are checked before publishing, and crisis language is routed to support instead of the public feed.</div></div>`,
      foot: `${text ? `<button class="btn btn-outline" type="button" data-copy>Copy transcript</button>` : ""}<button class="btn btn-primary" type="button" data-close>Close</button>`,
    });
    if (!ctrl) return;
    ctrl.foot.querySelector("[data-close]").addEventListener("click", ctrl.close);
    const copy = ctrl.foot.querySelector("[data-copy]");
    if (copy) copy.addEventListener("click", () => ui.copy(text));
  };
})();
