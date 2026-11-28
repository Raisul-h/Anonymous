/* AnonimosXD — interactive flows (user app) */
(function () {
  const A = (window.A = window.A || {});
  const ui = A.ui;
  const d = A.data;
  const f = (A.flows = A.flows || {});
  const st = () => d.state;
  const me = () => d.state.me;
  const esc = ui.esc;
  const CRISIS_WORDS = [
    "kill myself", "killing myself", "end my life", "want to die", "wanna die",
    "suicide", "self harm", "self-harm", "hurt myself", "no reason to live",
    "can't go on", "cannot go on", "better off dead",
  ];

  const PACKAGES = [
    { points: 100, price: 90 },
    { points: 300, price: 240 },
    { points: 500, price: 380 },
    { points: 1000, price: 700 },
  ];
  const METHODS = ["bKash", "Nagad", "Rocket", "Card"];

  const after = (opts = {}) => {
    d.save();
    if (A.updateChrome) A.updateChrome();
    if (A.render && opts.render !== false) A.render({ keepScroll: true });
  };

  f.refresh = function () {
    after();
  };

  f.hasCrisisLanguage = function (text) {
    const t = String(text || "").toLowerCase();
    return CRISIS_WORDS.some((w) => t.includes(w));
  };

  f.downloadJSON = function (name, obj) {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  /* =========================================================
     Aura sheet
     ========================================================= */
  f.auraInfo = function () {
    const s = st();
    const rows = s.auraLedger
      .slice(0, 8)
      .map(
        (x) => `<div class="rowline">
          <div class="l"><b style="font-weight:580">${esc(x.reason)}</b><span>${ui.timeAgo(x.at)}</span></div>
          <div class="r" style="color:${x.delta >= 0 ? "var(--ok)" : "var(--danger)"}">${x.delta > 0 ? "+" : ""}${x.delta}</div>
        </div>`
      )
      .join("");
    ui.openSheet({
      title: "Aura",
      sub: `${ui.n(s.me.aura)} · reputation, never for sale`,
      body: `<div class="panel-soft mb-3">
          <div class="spread"><span class="kicker">Your Aura</span><span class="strong" style="font-size:22px">${ui.n(s.me.aura)}</span></div>
          <p class="panel-sub">Aura is a reputation score. It cannot be bought, spent or transferred — and it stays when a story expires.</p>
        </div>
        <div class="pref-block">
          <h3>It goes up</h3>
          <div class="detail-list">
            <div class="detail-row"><dt>Posting</dt><dd>Voice or text posts, and Today’s Stories (daily cap)</dd></div>
            <div class="detail-row"><dt>Reactions</dt><dd>A W, Love or share on your posts and stories</dd></div>
            <div class="detail-row"><dt>Connection</dt><dd>Gaining a Homie or Benched follower <span class="muted">(+5 each)</span></dd></div>
          </div>
        </div>
        <div class="pref-block">
          <h3>It goes down</h3>
          <div class="detail-list">
            <div class="detail-row"><dt>Validated reports</dt><dd>Being blocked or reported and upheld by review</dd></div>
            <div class="detail-row"><dt>Moderation</dt><dd>Inappropriate comments or stories flagged by review</dd></div>
            <div class="detail-row"><dt>Admin adjustment</dt><dd>Only with a logged reason, visible in history</dd></div>
          </div>
        </div>
        <div class="pref-block">
          <h3>Recent history</h3>
          <div class="pref-list">${rows}</div>
        </div>
        <div class="notice">${ui.icon("info", 16)}<div><strong>Aura Points are different.</strong> Those are the wallet currency used for Listener packs and ads. <button class="inline-link" type="button" data-flow="buy-points" style="font-size:inherit">Buy Aura Points</button></div></div>`,
      foot: `<button class="btn btn-primary" type="button" data-flow="close">Got it</button>`,
      onMount: (c) => {
        c.foot.querySelector('[data-flow="close"]').addEventListener("click", c.close);
        c.body.querySelector('[data-flow="buy-points"]').addEventListener("click", () => { c.close(); f.buyPoints(); });
      },
    });
  };

  /* =========================================================
     Buy Aura Points
     ========================================================= */
  f.buyPoints = function (intent) {
    let pkg = PACKAGES[1];
    let method = "bKash";
    let step = "choose";
    let completed = false;
    let orderId = "AO-" + Math.floor(100000 + Math.random() * 899999);

    const ctrl = ui.openSheet({
      title: "Buy Aura Points",
      sub: "The server computes the price — you confirm the total.",
      body: "",
      foot: "",
      tall: true,
      onClose: () => { if (A.updateChrome) A.updateChrome(); },
    });
    if (!ctrl) return;

    const balanceHtml = () => `<div class="panel-soft" style="display:flex;align-items:center;justify-content:space-between;gap:12px">
      <div><div class="kicker">Current balance</div><div class="strong" style="font-size:21px;letter-spacing:-.02em">${ui.n(me().points)} <span class="muted" style="font-size:11px;font-weight:600">pts</span></div></div>
      <span class="badge">${me().username}</span>
    </div>`;

    const packagesHtml = () => `<div class="pref-block" style="margin-top:14px">
      <h3>Choose a package</h3>
      <div class="pref-list">
        ${PACKAGES.map(
          (p, i) => `<label class="pref-line" style="cursor:pointer">
            <span class="p-main"><span class="p-title">${ui.n(p.points)} Aura Points</span><span class="p-sub">≈ ${Math.floor(p.points / 100)} Listener session pack${p.points >= 200 ? "s" : ""}</span></span>
            <span class="row" style="gap:9px">
              <span class="strong">${ui.money(p.price)}</span>
              <input type="radio" name="pkg" value="${i}" ${i === PACKAGES.indexOf(pkg) ? "checked" : ""} style="width:18px;height:18px;accent-color:var(--brand)" aria-label="${p.points} points for ${p.price} taka" />
            </span>
          </label>`
        ).join("")}
      </div>
      <p class="field-hint mt-1">Prices in BDT. Under-18 accounts have a lower monthly cap. A receipt is saved to your wallet.</p>
    </div>`;

    const adHtml = () => {
      const left = Math.max(0, st().daily.adsCap - st().daily.adsWatched);
      return `<div class="pref-block">
        <h3>Or earn a little</h3>
        <div class="pref-list">
          <div class="pref-line">
            <span class="p-main"><span class="p-title">Watch a rewarded ad</span><span class="p-sub">+${st().daily.adPoints} pts · ${left} left today</span></span>
            <button class="btn btn-outline btn-sm" type="button" data-ad ${left <= 0 ? "disabled" : ""}>${left <= 0 ? "Cap reached" : "Watch"}</button>
          </div>
        </div>
        <p class="field-hint mt-1">No ads for under-18 accounts. Rewards are checked for fraud.</p>
      </div>`;
    };

    const renderChoose = () => {
      ctrl.setBody(`${balanceHtml()}${packagesHtml()}${adHtml()}
        <div class="notice" style="margin-top:4px">${ui.icon("lock", 16)}<div><strong>Payments are idempotent.</strong> A duplicate gateway webhook can never credit you twice.</div></div>`);
      ctrl.setFoot(`<button class="btn btn-outline" type="button" data-cancel>Not now</button>
        <button class="btn btn-primary" type="button" data-next>Continue · ${ui.money(pkg.price)}</button>`);
      ctrl.body.querySelectorAll('input[name="pkg"]').forEach((r) =>
        r.addEventListener("change", () => { pkg = PACKAGES[Number(r.value)]; renderChoose(); })
      );
      ctrl.body.querySelector("[data-ad]").addEventListener("click", (e) => {
        if (e.currentTarget.disabled) return;
        f.rewardAd();
      });
      ctrl.foot.querySelector("[data-cancel]").addEventListener("click", ctrl.close);
      ctrl.foot.querySelector("[data-next]").addEventListener("click", () => { step = "pay"; renderPay(); });
    };

    const renderPay = () => {
      ctrl.setBody(`<button class="text-btn quiet mb-2" type="button" data-back>${ui.icon("back", 13)} Back to packages</button>
        <div class="panel-soft">
          <div class="spread"><span class="kicker">Order summary</span><span class="badge">${orderId}</span></div>
          <div class="review-box" style="background:var(--panel);margin-top:10px">
            <div class="rb-line"><span>Aura Points</span><b>${ui.n(pkg.points)} pts</b></div>
            <div class="rb-line"><span>Price (server-calculated)</span><b>${ui.money(pkg.price)}</b></div>
            <div class="rb-line"><span>Credited to</span><b>${esc(me().username)}</b></div>
          </div>
          <div class="total-line"><span class="t">Total to pay</span><span class="v">${ui.money(pkg.price)}</span></div>
        </div>
        <div class="pref-block mt-4">
          <h3>Payment method</h3>
          <div class="chips" role="group" aria-label="Payment method">
            ${METHODS.map(
              (m) => `<button class="chip" type="button" data-method="${m}" aria-pressed="${method === m}">${m}</button>`
            ).join("")}
          </div>
          <p class="field-hint mt-2">You’ll complete payment in the gateway, then return here. Pending, failed and cancelled orders are all recoverable.</p>
        </div>
        <button class="text-btn quiet" type="button" data-fail style="font-size:10.5px">Simulate a gateway failure (demo)</button>`);
      ctrl.setFoot(`<button class="btn btn-outline" type="button" data-cancel>Cancel</button>
        <button class="btn btn-primary" type="button" data-pay>Pay ${ui.money(pkg.price)}</button>`);
      ctrl.body.querySelector("[data-back]").addEventListener("click", () => { step = "choose"; renderChoose(); });
      ctrl.body.querySelectorAll("[data-method]").forEach((b) =>
        b.addEventListener("click", () => {
          method = b.dataset.method;
          ctrl.body.querySelectorAll("[data-method]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        })
      );
      ctrl.body.querySelector("[data-fail]").addEventListener("click", () => { step = "failed"; renderFailed(); });
      ctrl.foot.querySelector("[data-cancel]").addEventListener("click", ctrl.close);
      ctrl.foot.querySelector("[data-pay]").addEventListener("click", () => { step = "processing"; renderProcessing(); });
    };

    const renderProcessing = () => {
      ctrl.setBody(`<div class="center-block" style="padding:34px 10px">
        <div class="success-icon brand"><span class="spin"></span></div>
        <h3>Confirming with ${esc(method)}</h3>
        <p>Do not close this sheet. We verify the gateway signature, then credit your wallet once.</p>
      </div>`);
      ctrl.setFoot(`<button class="btn btn-outline" type="button" disabled>Please wait…</button>`);
      setTimeout(() => {
        if (!ctrl.root.isConnected) return;
        if (completed) return;
        completed = true;
        d.addPoints(pkg.points, `Bought ${ui.n(pkg.points)} Aura Points`, `${method} · ${ui.money(pkg.price)}`);
        if (A.updateChrome) A.updateChrome();
        step = "success";
        renderSuccess();
      }, 1600);
    };

    const renderFailed = () => {
      ctrl.setBody(`<div class="center-block" style="padding:14px 6px 4px">
        <div class="success-icon" style="background:var(--danger-soft);color:var(--danger)">${ui.icon("alert", 24)}</div>
        <h3>That payment didn’t go through</h3>
        <p>Nothing was charged and your balance is unchanged. You can try again or pick another method.</p>
        <div class="receipt" style="margin-top:14px">
          <div class="rb-line"><span>Order</span><b>${orderId}</b></div>
          <div class="rb-line"><span>Status</span><b style="color:var(--danger)">Failed / cancelled</b></div>
          <div class="rb-line"><span>Balance</span><b>${ui.n(me().points)} pts</b></div>
        </div>
      </div>`);
      ctrl.setFoot(`<button class="btn btn-outline" type="button" data-cancel>Close</button>
        <button class="btn btn-primary" type="button" data-retry>Try again</button>`);
      ctrl.foot.querySelector("[data-cancel]").addEventListener("click", ctrl.close);
      ctrl.foot.querySelector("[data-retry]").addEventListener("click", () => { step = "pay"; renderPay(); });
    };

    const renderSuccess = () => {
      ctrl.setBody(`<div class="center-block">
        <div class="success-icon brand">${ui.icon("check", 26)}</div>
        <h3>${ui.n(pkg.points)} Aura Points added</h3>
        <p>Your header balance is already updated. A receipt is saved in Wallet.</p>
        <div class="receipt">
          <div class="rb-line"><span>Order</span><b>${orderId}</b></div>
          <div class="rb-line"><span>Paid</span><b>${ui.money(pkg.price)} · ${esc(method)}</b></div>
          <div class="rb-line"><span>Points</span><b>+${ui.n(pkg.points)}</b></div>
          <div class="rb-line"><span>New balance</span><b>${ui.n(me().points)} pts</b></div>
        </div>
      </div>`);
      const cont = intent && typeof intent.onDone === "function";
      ctrl.setFoot(`<button class="btn btn-outline" type="button" data-done>Done</button>
        ${cont ? `<button class="btn btn-primary" type="button" data-continue>${esc(intent.label || "Continue")}</button>` : `<button class="btn btn-primary" type="button" data-done>Back to app</button>`}`);
      ctrl.foot.querySelectorAll("[data-done]").forEach((b) => b.addEventListener("click", ctrl.close));
      if (cont) {
        ctrl.foot.querySelector("[data-continue]").addEventListener("click", () => {
          ctrl.close();
          setTimeout(() => intent.onDone(), 120);
        });
      }
    };

    renderChoose();
  };

  /* =========================================================
     Rewarded ad
     ========================================================= */
  f.rewardAd = function () {
    const s = st();
    const left = Math.max(0, s.daily.adsCap - s.daily.adsWatched);
    const ctrl = ui.openSheet({
      title: "Rewarded ad",
      sub: `${st().daily.adPoints} Aura Points · ${left} of ${st().daily.adsCap} left today`,
      body: "",
      foot: "",
      onClose: () => { if (A.updateChrome) A.updateChrome(); },
    });
    if (!ctrl) return;
    if (left <= 0) {
      ctrl.setBody(`<div class="center-block" style="padding:10px 4px">
        <div class="success-icon brand">${ui.icon("clock", 24)}</div>
        <h3>That’s all for today</h3>
        <p>The reward ad cap resets at midnight. Aura Points can still be bought normally.</p>
      </div>`);
      ctrl.setFoot(`<button class="btn btn-primary" type="button" data-close>Got it</button>`);
      ctrl.foot.querySelector("[data-close]").addEventListener("click", ctrl.close);
      return;
    }
    const start = () => {
      ctrl.setBody(`<div class="center-block" style="padding:6px 4px 2px">
        <div class="success-icon brand">${ui.icon("video", 24)}</div>
        <h3>A short text-only ad</h3>
        <p>“Someone to listen, tonight.” — a 3-second demo placement. No images, no health targeting.</p>
        <div style="margin:18px 0 6px;height:6px;border-radius:6px;background:var(--line);overflow:hidden">
          <div id="ad-progress" style="height:100%;width:0%;background:var(--brand);transition:width 3s linear"></div>
        </div>
        <p class="field-hint" id="ad-status">Watching… please keep this open.</p>
      </div>`);
      ctrl.setFoot(`<button class="btn btn-outline" type="button" disabled>Reward pending</button>`);
      requestAnimationFrame(() => {
        const p = ctrl.body.querySelector("#ad-progress");
        if (p) p.style.width = "100%";
      });
      setTimeout(() => {
        if (!ctrl.root.isConnected) return;
        s.daily.adsWatched += 1;
        d.addPoints(s.daily.adPoints, "Rewarded ad", `Daily cap ${s.daily.adsWatched} of ${s.daily.adsCap}`);
        if (A.updateChrome) A.updateChrome();
        ctrl.setBody(`<div class="center-block" style="padding:10px 4px">
          <div class="success-icon brand">${ui.icon("check", 26)}</div>
          <h3>+${s.daily.adPoints} Aura Points</h3>
          <p>Fraud checks passed. Your balance is now <strong>${ui.n(me().points)}</strong> points.</p>
          <div class="notice mt-3" style="text-align:left">${ui.icon("info", 16)}<div>${Math.max(0, s.daily.adsCap - s.daily.adsWatched)} reward ad${s.daily.adsCap - s.daily.adsWatched === 1 ? "" : "s"} left today.</div></div>
        </div>`);
        ctrl.setFoot(`<button class="btn btn-primary" type="button" data-close>Done</button>`);
        ctrl.foot.querySelector("[data-close]").addEventListener("click", ctrl.close);
        ui.toast(`+${s.daily.adPoints} Aura Points added`);
      }, 3150);
    };
    ctrl.setBody(`<div class="center-block" style="padding:6px 4px">
        <div class="success-icon brand">${ui.icon("gift", 24)}</div>
        <h3>Earn ${st().daily.adPoints} points</h3>
        <p>One short sponsored message. It never targets mental-health data and never appears inside stories or therapy.</p>
      </div>
      <div class="notice mt-3">${ui.icon("shield", 16)}<div>Capped at ${st().daily.adsCap} per day, with fraud checks. Under-18 accounts see no ads.</div></div>`);
    ctrl.setFoot(`<button class="btn btn-outline" type="button" data-close>Not now</button>
      <button class="btn btn-primary" type="button" data-start>Watch ad</button>`);
    ctrl.foot.querySelector("[data-close]").addEventListener("click", ctrl.close);
    ctrl.foot.querySelector("[data-start]").addEventListener("click", start);
  };

  /* =========================================================
     Compose
     ========================================================= */
  f.setComposeMode = function (mode) {
    st().ui.composerMode = mode;
    const wrap = document.querySelector("[data-composer]");
    if (wrap) {
      wrap.querySelectorAll("[data-action=compose-mode]").forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.mode === mode))
      );
      const storyRow = wrap.querySelector("[data-story-only]");
      if (storyRow) storyRow.hidden = mode !== "story";
      const note = wrap.querySelector("[data-story-note]");
      if (note) note.hidden = mode !== "story";
      const audNote = wrap.querySelector("[data-audience-note]");
      if (audNote) audNote.textContent = mode === "story" ? "Visible for 24 hours" : "Everyone can see a post";
      const postBtn = wrap.querySelector("[data-action=submit-compose]");
      if (postBtn) postBtn.textContent = mode === "story" ? "Add story" : "Post";
      const select = wrap.querySelector("[data-composer-audience]");
      if (select) {
        const current = select.value;
        select.innerHTML =
          `<option value="public">Public</option><option value="homies">Homies only</option>` +
          (mode === "story" ? `<option value="homies_benched">Homies + Benched</option>` : "") +
          `<option value="only_me">Only me</option>`;
        select.value = [...select.options].some((o) => o.value === current) ? current : "public";
      }
      if (mode === "story") {
        wrap.querySelector("[data-composer-text]").focus();
        ui.toast("Composer set to Today’s Story");
      }
    }
  };

  f.storyAdd = function () {
    st().ui.composerMode = "story";
    if (location.hash !== "#/stories" && location.hash !== "" && location.hash !== "#/") {
      location.hash = "#/stories";
      setTimeout(() => {
        f.setComposeMode("story");
        const el = document.querySelector("[data-composer-text]");
        if (el) { el.scrollIntoView({ block: "center", behavior: "smooth" }); el.focus(); }
      }, 180);
    } else {
      f.setComposeMode("story");
      const el = document.querySelector("[data-composer-text]");
      if (el) { el.scrollIntoView({ block: "center", behavior: "smooth" }); el.focus(); }
    }
  };

  f.submitCompose = function () {
    const wrap = document.querySelector("[data-composer]");
    if (!wrap) return;
    const ta = wrap.querySelector("[data-composer-text]");
    const text = (ta.value || "").trim();
    const mode = st().ui.composerMode === "story" ? "story" : "post";
    const audienceSel = wrap.querySelector("[data-composer-audience]");
    const audience = (audienceSel && audienceSel.value) || "public";
    if (!text) {
      ui.toast("Write something first — even one line counts.");
      ta.focus();
      return;
    }
    if (f.hasCrisisLanguage(text)) {
      f.crisis({
        title: "You don’t have to post this alone",
        body: "We didn’t publish that. It sounds heavy, and you deserve a real person, not a timeline.",
      });
      return;
    }
    if (mode === "story") {
      if (/(https?:\/\/|www\.)/i.test(text) || /(?:\+?880|0)1[3-9]\d{8}/.test(text.replace(/[\s-]/g, ""))) {
        ui.toast("Stories can’t contain links or phone numbers. Remove it to publish.");
        ta.focus();
        return;
      }
      const dayAgo = Date.now() - 24 * 3600 * 1000;
      const count = st().stories.filter((x) => x.mine && x.createdAt > dayAgo).length;
      if (count >= 10) {
        ui.toast("Daily story limit reached (10). Try again tomorrow.");
        return;
      }
    }
    const now = Date.now();
    let awarded = 0;
    if (mode === "story") {
      const bg = st().ui.composerBg || "maroon";
      const story = {
        id: ui.id("st"), user: me().username, mine: true, type: "text", text, bg,
        createdAt: now, expiresAt: now + 24 * 3600 * 1000, audience,
        seen: true, reactions: { w: 0, love: 0 }, viewers: 0,
      };
      st().stories.unshift(story);
      if (st().daily.storyAura < st().daily.auraCap) {
        st().daily.storyAura += 4;
        d.addAura(4, "Posted a Today’s Story");
        awarded = 4;
      }
      d.save();
      ta.value = "";
      after();
      ui.toast(
        `Story added · 24h left.${awarded ? " +" + awarded + " Aura" : " Daily Aura cap reached."}`,
        {
          action: {
            label: "Undo",
            fn: () => {
              st().stories = st().stories.filter((x) => x.id !== story.id);
              if (awarded) { d.addAura(-awarded, "Undid a Today’s Story"); }
              after();
            },
          },
        }
      );
      return;
    }
    const post = {
      id: ui.id("p"), kind: "post", user: me().username, type: "text", at: now, text,
      audience: audience === "homies_benched" ? "homies" : audience,
      reactions: { w: 0, love: 0 }, reacted: null, comments: 0, shares: 0, commentList: [],
    };
    st().posts.unshift(post);
    d.addAura(2, "Posted to the feed");
    d.save();
    ta.value = "";
    after();
    ui.toast("Posted. +2 Aura", {
      action: {
        label: "Undo",
        fn: () => {
          st().posts = st().posts.filter((x) => x.id !== post.id);
          d.addAura(-2, "Undid a post");
          after();
        },
      },
    });
  };

  f.openVoiceRecorder = function () {
    const mode = st().ui.composerMode === "story" ? "story" : "post";
    const max = mode === "story" ? 30 : 60;
    let state = "idle";
    let elapsed = 0;
    let timer = null;
    const bars = ui.bars(ui.id("rec"), 44);
    let audience = (document.querySelector("[data-composer-audience]") || {}).value || "public";

    const ctrl = ui.openSheet({
      title: mode === "story" ? "Voice story" : "Voice post",
      sub: mode === "story" ? "Up to 30 seconds · disappears in 24h" : "Up to 60 seconds · permanent",
      body: "",
      foot: "",
      onClose: () => { clearInterval(timer); },
    });
    if (!ctrl) return;

    const render = () => {
      ctrl.setBody(`<div class="panel-soft center-block" style="padding:18px 14px">
          <div class="kicker mb-2">${mode === "story" ? "Today’s Story" : "Feed post"}</div>
          <div class="call-clock" data-rec-time>${ui.clock(elapsed)}</div>
          <div class="wave" style="height:56px;--p:${(elapsed / max) * 100}%" aria-hidden="true">
            ${bars.map((h) => `<span style="--h:${h}%"></span>`).join("")}
            <i class="head"></i>
          </div>
          <p class="field-hint mt-2">${state === "recording" ? "Recording in-app…" : state === "recorded" ? "Recorded. Listen back or record again." : "Recorded in-app only. Uploads aren’t allowed."}</p>
          <div class="flow-actions mt-3" style="justify-content:center">
            ${state === "recording"
              ? `<button class="btn btn-destructive" type="button" data-stop>Stop recording</button>`
              : state === "recorded"
              ? `<button class="btn btn-outline" type="button" data-record>Record again</button>
                 <button class="btn btn-quiet" type="button" data-preview>${ui.icon("play", 14)} Preview</button>`
              : `<button class="btn btn-primary" type="button" data-record>${ui.icon("mic", 15)} Start recording</button>`}
          </div>
          <div class="timer-warn" data-preview-msg hidden></div>
        </div>
        ${state === "recorded" ? `<div class="field mt-3"><label for="voice-caption">Caption <span class="opt">optional</span></label>
          <input id="voice-caption" class="input" maxlength="120" placeholder="Give it a title" value="${esc(ctrl._caption || "")}" data-caption /></div>
          <div class="field"><label for="voice-aud">Audience</label>
          <select id="voice-aud" class="select" data-aud>
            <option value="public">Public</option><option value="homies">Homies only</option>
            ${mode === "story" ? '<option value="homies_benched">Homies + Benched</option>' : ""}
            <option value="only_me">Only me</option>
          </select></div>` : ""}
        <label class="switch mt-2"><input type="checkbox" data-mask ${st().settings.voiceMasking ? "checked" : ""}/><span class="track"></span>
          <span class="switch-label"><b>Voice masking</b><span>Slightly shifts pitch to help protect anonymity</span></span>
        </label>
        <div class="notice mt-2">${ui.icon("shield", 16)}<div>Voice notes are transcribed and checked before publishing. Phone numbers and links are blocked in stories.</div></div>`);
      ctrl.setFoot(`<button class="btn btn-outline" type="button" data-cancel>Cancel</button>
        <button class="btn btn-primary" type="button" data-publish ${state === "recorded" ? "" : "disabled"}>${mode === "story" ? "Add voice story" : "Post voice note"}</button>`);

      ctrl.body.querySelector("[data-record]")?.addEventListener("click", startRec);
      ctrl.body.querySelector("[data-stop]")?.addEventListener("click", stopRec);
      ctrl.body.querySelector("[data-preview]")?.addEventListener("click", () => {
        const msg = ctrl.body.querySelector("[data-preview-msg]");
        msg.hidden = false;
        msg.textContent = "Demo playback is simulated — in production this plays the uploaded voice note.";
      });
      ctrl.body.querySelector("[data-mask]")?.addEventListener("change", (e) => {
        st().settings.voiceMasking = e.target.checked;
        d.save();
        ui.toast(e.target.checked ? "Voice masking on" : "Voice masking off");
      });
      const aud = ctrl.body.querySelector("[data-aud]");
      if (aud) {
        aud.value = audience;
        aud.addEventListener("change", () => { audience = aud.value; });
      }
      ctrl.body.querySelector("[data-caption]")?.addEventListener("input", (e) => { ctrl._caption = e.target.value; });
      ctrl.foot.querySelector("[data-cancel]").addEventListener("click", ctrl.close);
      ctrl.foot.querySelector("[data-publish]").addEventListener("click", publish);
    };

    const startRec = () => {
      state = "recording";
      elapsed = 0;
      clearInterval(timer);
      timer = setInterval(() => {
        elapsed += 1;
        if (elapsed >= max) { stopRec(); return; }
        const t = ctrl.body.querySelector("[data-rec-time]");
        if (t) t.textContent = ui.clock(elapsed);
        const w = ctrl.body.querySelector(".wave");
        if (w) w.style.setProperty("--p", (elapsed / max) * 100 + "%");
      }, 1000);
      render();
    };
    const stopRec = () => {
      clearInterval(timer);
      timer = null;
      if (elapsed < 1) elapsed = 1;
      state = "recorded";
      render();
    };
    const publish = () => {
      if (state !== "recorded") { ui.toast("Record something first."); return; }
      const caption = (ctrl._caption || "").trim();
      const now = Date.now();
      const dur = Math.max(1, elapsed);
      if (mode === "story") {
        const story = {
          id: ui.id("st"), user: me().username, mine: true, type: "voice", duration: dur,
          caption, bg: "black", createdAt: now, expiresAt: now + 24 * 3600 * 1000,
          audience, seen: true, reactions: { w: 0, love: 0 }, viewers: 0,
        };
        st().stories.unshift(story);
        d.addAura(2, "Posted a voice story");
        d.save();
        ctrl.close();
        after();
        ui.toast("Voice story added · 24h left. +2 Aura", {
          action: { label: "Undo", fn: () => { st().stories = st().stories.filter((x) => x.id !== story.id); d.addAura(-2, "Undid a voice story"); after(); } },
        });
      } else {
        const post = {
          id: ui.id("p"), kind: "post", user: me().username, type: "voice", at: now,
          duration: dur, caption, text: "", audience: audience === "homies_benched" ? "homies" : audience,
          reactions: { w: 0, love: 0 }, reacted: null, comments: 0, shares: 0, commentList: [],
        };
        st().posts.unshift(post);
        if (A.voices && document.querySelector("[data-voices-scroll]")) A.voices.focusNext = post.id;
        d.addAura(3, "Posted a voice note");
        d.save();
        ctrl.close();
        after();
        ui.toast("Voice note posted. +3 Aura", {
          action: { label: "Undo", fn: () => { st().posts = st().posts.filter((x) => x.id !== post.id); d.addAura(-3, "Undid a voice note"); after(); } },
        });
      }
    };
    render();
  };

  /* =========================================================
     Today’s Stories viewer
     ========================================================= */
  f.closeViewer = function () {
    if (f._viewer && typeof f._viewer.close === "function") f._viewer.close();
    f._viewer = null;
  };

  f.storyOpen = function (user) {
    const now = Date.now();
    const list = d.activeStories().filter((s) => s.user === user && s.expiresAt > now);
    if (!list.length) {
      ui.toast("That story has expired or isn’t visible to you.");
      after();
      return;
    }
    f.openViewer(list);
  };

  f.storyOwnOpen = function () {
    const list = d.myStory();
    if (!list.length) { ui.toast("You don’t have an active story right now."); return; }
    f.openViewer(list);
  };

  f.openViewer = function (list, startIndex = 0) {
    f.closeViewer();
    ui.closeSheet();
    ui.stopVoice();
    let idx = Math.max(0, Math.min(startIndex, list.length - 1));
    let elapsed = 0;
    let paused = false;
    let timer = null;
    let holdAt = 0;
    let holdFlag = false;
    let closed = false;

    const root = document.createElement("div");
    root.className = "viewer";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", "Today’s Story viewer");
    root.innerHTML = `<div class="viewer-top">
        <div class="vp-bars" data-bars role="tablist" aria-label="Stories in this update"></div>
        <div class="vp-head">
          <span class="vp-user" data-vp-user></span>
          <span class="vp-time" data-vp-time></span>
          <div class="vp-actions">
            <button type="button" data-vp-menu aria-label="Story options">${ui.icon("more", 18)}</button>
            <button type="button" data-vp-close aria-label="Close stories">${ui.icon("close", 20)}</button>
          </div>
        </div>
      </div>
      <div class="vw-stage" data-stage>
        <div class="vw-zones">
          <button class="vw-zone" type="button" data-prev aria-label="Previous story"></button>
          <button class="vw-zone" type="button" data-next aria-label="Next story"></button>
        </div>
        <div data-card style="display:contents"></div>
      </div>
      <div class="vw-reactions" data-reactions></div>`;
    document.body.appendChild(root);
    document.body.style.overflow = "hidden";

    const barsEl = root.querySelector("[data-bars]");
    const cardHost = root.querySelector("[data-card]");
    const reactHost = root.querySelector("[data-reactions]");
    const userEl = root.querySelector("[data-vp-user]");
    const timeEl = root.querySelector("[data-vp-time]");

    const cleanup = () => {
      if (closed) return;
      closed = true;
      clearInterval(timer);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("hashchange", cleanup);
      root.remove();
      document.body.style.overflow = "";
      f._viewer = null;
      if (A.render) A.render({ keepScroll: true });
    };
    f._viewer = { close: cleanup };

    const current = () => list[idx];
    const durationOf = (s) => (s.type === "voice" ? (s.duration || 20) : 6);

    const renderBars = () => {
      barsEl.innerHTML = list
        .map(
          (s, i) => `<button type="button" role="tab" aria-selected="${i === idx}" aria-label="Story ${i + 1} by ${esc(s.user)}" data-bar="${i}">
            <span style="--fill:${i < idx ? 100 : i === idx ? Math.min(100, (elapsed / durationOf(s)) * 100) : 0}%"></span>
          </button>`
        )
        .join("");
      barsEl.querySelectorAll("[data-bar]").forEach((b) =>
        b.addEventListener("click", () => {
          idx = Number(b.dataset.bar);
          elapsed = 0;
          paused = false;
          renderStory();
        })
      );
    };

    const updateProgress = () => {
      const s = current();
      const bar = barsEl.querySelectorAll("[data-bar]")[idx];
      if (bar) {
        const span = bar.querySelector("span");
        if (span) span.style.setProperty("--fill", Math.min(100, (elapsed / durationOf(s)) * 100) + "%");
      }
      const wave = cardHost.querySelector(".sc-wave");
      if (wave && s.type === "voice") {
        const spans = wave.querySelectorAll("span");
        const pct = Math.min(1, elapsed / durationOf(s));
        spans.forEach((sp, i) => sp.classList.toggle("on", i / spans.length <= pct));
      }
      const playBtn = cardHost.querySelector("[data-vp-play]");
      if (playBtn) playBtn.innerHTML = paused ? ui.icon("play", 22) : ui.icon("pause", 22);
    };

    const markSeen = (s) => {
      if (!s.seen) { s.seen = true; d.save(); }
    };

    const renderStory = () => {
      const s = current();
      if (!s) { cleanup(); return; }
      markSeen(s);
      elapsed = 0;
      paused = false;
      userEl.textContent = s.user;
      timeEl.textContent = `${ui.expiryLabel(s.expiresAt)}${s.audience && s.audience !== "public" ? " · " + (s.audience === "only_me" ? "Only me" : s.audience === "homies" ? "Homies only" : "Homies + Benched") : ""}`;
      barsEl.querySelectorAll("[role=tab]").forEach((b, i) => b.setAttribute("aria-selected", String(i === idx)));

      if (s.type === "voice") {
        const bars = ui.bars(s.id, 40);
        cardHost.innerHTML = `<div class="story-card voice">
          <div class="sc-voice-top">${ui.icon("mic", 13)} Voice story · ${ui.clock(s.duration)}</div>
          <div class="sc-voice-mid">
            <button class="sc-play" type="button" data-vp-play aria-label="Pause voice story">${ui.icon("pause", 22)}</button>
            <div class="sc-wave">${bars.map((h) => `<span style="--h:${h}%"></span>`).join("")}</div>
            ${s.caption ? `<p class="sc-caption">${esc(s.caption)}</p>` : `<p class="sc-caption">A voice note for whoever needs it.</p>`}
          </div>
          <div class="sc-foot"><span>${esc(s.user)}</span><span>${esc(ui.expiryLabel(s.expiresAt))}</span></div>
        </div>`;
        cardHost.querySelector("[data-vp-play]").addEventListener("click", (e) => {
          e.stopPropagation();
          paused = !paused;
          updateProgress();
        });
      } else {
        cardHost.innerHTML = `<div class="story-card bg-${esc(s.bg || "maroon")} text-only">
          <div class="sc-text">${esc(s.text)}</div>
          <div class="sc-foot"><span>${esc(s.user)}</span><span>${esc(ui.expiryLabel(s.expiresAt))}</span></div>
        </div>`;
      }
      renderBars();
      renderReactions();
      startTimer();
    };

    const startTimer = () => {
      clearInterval(timer);
      timer = setInterval(() => {
        if (paused) return;
        const s = current();
        elapsed += 0.1;
        if (elapsed >= durationOf(s)) {
          next();
          return;
        }
        updateProgress();
      }, 100);
    };

    const next = () => {
      if (idx < list.length - 1) {
        idx += 1;
        renderStory();
      } else {
        cleanup();
      }
    };
    const prev = () => {
      if (elapsed > 1.2) { elapsed = 0; renderStory(); }
      else if (idx > 0) { idx -= 1; renderStory(); }
      else { elapsed = 0; renderStory(); }
    };

    const renderReactions = () => {
      const s = current();
      if (s.mine) {
        reactHost.innerHTML = `
          <button class="vw-pill" type="button" data-viewers>${ui.icon("eye", 15)} ${s.viewers || 0} viewers</button>
          <button class="vw-pill" type="button" data-w-reaction>W <span data-wcount>${s.reactions.w}</span></button>
          <button class="vw-pill" type="button" data-love-reaction>Love <span data-lcount>${s.reactions.love}</span></button>
          <div class="vw-hint">Only you see the viewer list. Screenshots can’t be fully prevented.</div>`;
        reactHost.querySelector("[data-viewers]").addEventListener("click", () => { paused = true; f.storyViewers(s); });
        reactHost.querySelector("[data-w-reaction]").addEventListener("click", () => react(s, "w"));
        reactHost.querySelector("[data-love-reaction]").addEventListener("click", () => react(s, "love"));
      } else {
        const isHomie = st().homies.includes(s.user);
        reactHost.innerHTML = `
          <button class="vw-pill ${s.myReaction === "w" ? "on" : ""}" type="button" data-reaction="w" aria-pressed="${s.myReaction === "w"}">W <span>${s.reactions.w}</span></button>
          <button class="vw-pill ${s.myReaction === "love" ? "on" : ""}" type="button" data-reaction="love" aria-pressed="${s.myReaction === "love"}">Love <span>${s.reactions.love}</span></button>
          <button class="vw-pill" type="button" data-reply>${ui.icon(isHomie ? "comment" : "send", 15)} ${isHomie ? "Reply" : "Vibe Check"}</button>
          <div class="vw-hint">Hold to pause · tap sides to move · screenshots can’t be fully prevented.</div>`;
        reactHost.querySelectorAll("[data-reaction]").forEach((b) =>
          b.addEventListener("click", () => react(s, b.dataset.reaction))
        );
        reactHost.querySelector("[data-reply]").addEventListener("click", () => {
          cleanup();
          if (isHomie) f.openChat(s.user);
          else f.vibeCheck(s.user);
        });
      }
    };

    const react = (s, kind) => {
      const prevKind = s.myReaction;
      if (prevKind === kind) {
        s.reactions[kind] = Math.max(0, s.reactions[kind] - 1);
        s.myReaction = null;
        ui.toast("Reaction removed");
      } else {
        if (prevKind) s.reactions[prevKind] = Math.max(0, s.reactions[prevKind] - 1);
        s.reactions[kind] += 1;
        s.myReaction = kind;
        ui.toast(`${kind === "w" ? "W" : "Love"} sent · +1 Aura to ${s.user}`);
      }
      d.save();
      renderReactions();
      updateProgress();
      if (prevKind === kind) return;
    };

    const onKey = (e) => {
      if (e.key === "Escape") { e.preventDefault(); cleanup(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); next(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
      else if (e.key === " ") { e.preventDefault(); paused = !paused; updateProgress(); }
    };

    const stage = root.querySelector("[data-stage]");
    stage.addEventListener("pointerdown", (e) => {
      holdAt = Date.now();
      paused = true;
    });
    stage.addEventListener("pointerup", () => {
      if (Date.now() - holdAt > 220) holdFlag = true;
      paused = false;
      setTimeout(() => { holdFlag = false; }, 60);
    });
    stage.addEventListener("pointerleave", () => { paused = false; });
    root.querySelector("[data-next]").addEventListener("click", () => { if (!holdFlag) next(); });
    root.querySelector("[data-prev]").addEventListener("click", () => { if (!holdFlag) prev(); });
    root.querySelector("[data-vp-close]").addEventListener("click", cleanup);

    let sx = 0, sy = 0;
    stage.addEventListener("touchstart", (e) => {
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
    }, { passive: true });
    stage.addEventListener("touchend", (e) => {
      const dy = e.changedTouches[0].clientY - sy;
      const dx = e.changedTouches[0].clientX - sx;
      if (dy > 90 && Math.abs(dy) > Math.abs(dx)) cleanup();
    }, { passive: true });

    root.querySelector("[data-vp-menu]").addEventListener("click", () => {
      paused = true;
      f.storyMenu(current(), cleanup);
    });

    document.addEventListener("keydown", onKey);
    window.addEventListener("hashchange", cleanup);
    renderStory();
  };

  f.storyMenu = function (story, closeViewer) {
    const mine = story.mine;
    const ctrl = ui.openSheet({
      title: "Story options",
      sub: story.user,
      body: `<div class="pref-list">
        ${mine ? `<button class="settings-row" type="button" data-act="viewers"><span class="s-main"><span class="s-title">Viewer list</span><span class="s-sub">${story.viewers || 0} people saw this</span></span>${ui.icon("right", 15)}</button>` : ""}
        ${mine ? `<button class="settings-row" type="button" data-act="delete"><span class="s-main"><span class="s-title">Delete story</span><span class="s-sub">Removes it everywhere now</span></span>${ui.icon("trash", 16)}</button>` : ""}
        ${!mine ? `<button class="settings-row" type="button" data-act="mute"><span class="s-main"><span class="s-title">Mute ${esc(story.user)}</span><span class="s-sub">Hide their stories without blocking</span></span></button>` : ""}
        ${!mine ? `<button class="settings-row" type="button" data-act="block"><span class="s-main"><span class="s-title">Block ${esc(story.user)}</span><span class="s-sub">They can’t see or reach you</span></span></button>` : ""}
        <button class="settings-row" type="button" data-act="report"><span class="s-main"><span class="s-title">Report ${mine ? "an issue" : "this story"}</span><span class="s-sub">Private, reviewed by moderators</span></span></button>
      </div>
      <div class="notice mt-3">${ui.icon("info", 16)}<div>The 24-hour expiry is checked on the server on every request, even if cleanup is delayed.</div></div>`,
      foot: `<button class="btn btn-outline" type="button" data-close>Close</button>`,
      onClose: () => { pausedResume(); },
    });
    if (!ctrl) return;
    const pausedResume = () => { /* viewer resumes on its own only if still open */ };
    ctrl.foot.querySelector("[data-close]").addEventListener("click", ctrl.close);
    ctrl.body.querySelectorAll("[data-act]").forEach((b) =>
      b.addEventListener("click", () => {
        const act = b.dataset.act;
        ctrl.close();
        if (act === "viewers") { f.storyViewers(story); return; }
        if (act === "delete") {
          closeViewer();
          f.deleteStory(story);
          return;
        }
        if (act === "mute") {
          closeViewer();
          f.muteUser(story.user);
          return;
        }
        if (act === "block") {
          closeViewer();
          f.blockUser(story.user);
          return;
        }
        if (act === "report") {
          closeViewer();
          f.report("story", story.user, story.id, story.text || story.caption);
        }
      })
    );
  };

  f.storyViewers = function (story) {
    const receipts = st().settings.storyReceipts;
    const people = ["Femos-7K2PQA", "Memos-5T1WHD", "Femos-8Q6YNB", "Memos-9J4ZTB", "Femos-3M8RQC", "Memos-2X9QKD"];
    ui.openSheet({
      title: "Story insights",
      sub: `${story.viewers || 0} viewers · ${story.reactions.w + story.reactions.love} reactions`,
      body: !receipts
        ? `<div class="notice">${ui.icon("eye", 16)}<div><strong>View receipts are off.</strong> When they’re off for you, you also can’t see who viewed your stories. Turn them on in Settings → Story privacy.</div></div>
           <button class="btn btn-outline btn-block mt-3" type="button" data-go data-to="#/settings">Open story privacy</button>`
        : `<div class="pref-block"><h3>Viewed by</h3><div class="pref-list">${people
            .slice(0, story.viewers || 0)
            .map((u) => `<div class="pref-line"><span class="p-main"><span class="p-title">${u}</span></span><span class="p-sub">seen</span></div>`)
            .join("") || `<div class="pref-line"><span class="p-sub">No views yet.</span></div>`}</div></div>
           <div class="pref-block"><h3>Reactions</h3><div class="pref-list">
            <div class="pref-line"><span class="p-main"><span class="p-title">W</span></span><span class="strong">${story.reactions.w}</span></div>
            <div class="pref-line"><span class="p-main"><span class="p-title">Love</span></span><span class="strong">${story.reactions.love}</span></div>
           </div></div>
           <div class="notice">${ui.icon("lock", 16)}<div>Viewer names are anonymous usernames only. Nothing here reveals real identity.</div></div>`,
      foot: `<button class="btn btn-primary" type="button" data-close>Done</button>`,
    }).foot?.querySelector("[data-close]")?.addEventListener("click", ui.closeSheet);
  };

  f.deleteStory = function (story) {
    const s = st();
    const index = s.stories.findIndex((x) => x.id === story.id);
    if (index < 0) return;
    const copy = { ...story };
    s.stories.splice(index, 1);
    after();
    ui.toast("Story deleted.", {
      action: {
        label: "Undo",
        fn: () => { s.stories.splice(index, 0, copy); after(); },
      },
    });
  };

  f.storySeeAll = function (story) {
    let filter = "homies";
    const ctrl = ui.openSheet({
      title: "All Today’s Stories",
      sub: "Homies first, then relevant, then everyone",
      body: "",
      foot: `<button class="btn btn-outline" type="button" data-close>Close</button>`,
    });
    if (!ctrl) return;
    const render = () => {
      const active = d.activeStories().filter((s) => s.user !== me().username);
      const groups = new Map();
      active.forEach((s) => {
        if (!groups.has(s.user)) groups.set(s.user, []);
        groups.get(s.user).push(s);
      });
      let list = [...groups.entries()];
      if (filter === "homies") list = list.filter(([u]) => st().homies.includes(u));
      if (filter === "nearby") list = list.filter(([u]) => /Memos/.test(u) || st().homies.includes(u));
      ctrl.setBody(`<div class="chips mb-3" role="group" aria-label="Filter stories">
          ${[["homies", "Homies"], ["nearby", "Nearby"], ["global", "Global"]]
            .map(([k, label]) => `<button class="chip" type="button" data-filter="${k}" aria-pressed="${filter === k}">${label}</button>`)
            .join("")}
        </div>
        <div class="pref-list">
          ${list
            .map(
              ([u, ss]) => `<button class="pref-line" type="button" data-open="${esc(u)}" style="width:100%;text-align:left">
                <span class="p-main"><span class="p-title">${esc(u)} ${ss.some((x) => !x.seen) ? `<span class="badge badge-brand" style="margin-left:4px">New</span>` : ""}</span>
                <span class="p-sub">${ss.length} ${ss.length === 1 ? "story" : "stories"} · ${ss.some((x) => x.type === "voice") ? "voice + text" : "text"} · ${ui.expiryLabel(ss[0].expiresAt)}</span></span>
                ${ui.icon("right", 15)}
              </button>`
            )
            .join("") || `<div class="pref-line"><span class="p-sub">No stories in this filter yet.</span></div>`}
        </div>
        <div class="notice mt-3">${ui.icon("clock", 16)}<div>Today’s Stories disappear exactly 24 hours after posting. Expiry is enforced server-side.</div></div>`);
      ctrl.body.querySelectorAll("[data-filter]").forEach((b) =>
        b.addEventListener("click", () => { filter = b.dataset.filter; render(); })
      );
      ctrl.body.querySelectorAll("[data-open]").forEach((b) =>
        b.addEventListener("click", () => {
          const user = b.dataset.open;
          ctrl.close();
          setTimeout(() => f.storyOpen(user), 120);
        })
      );
    };
    render();
    ctrl.foot.querySelector("[data-close]").addEventListener("click", ctrl.close);
  };

  /* =========================================================
     Reactions / comments / share / post menu
     ========================================================= */
  f.react = function (id, kind) {
    const p = st().posts.find((x) => x.id === id);
    if (!p || p.kind !== "post") return;
    if (p.reacted === kind) {
      p.reactions[kind] = Math.max(0, p.reactions[kind] - 1);
      p.reacted = null;
      ui.toast("Reaction removed");
    } else {
      if (p.reacted) p.reactions[p.reacted] = Math.max(0, p.reactions[p.reacted] - 1);
      p.reactions[kind] += 1;
      p.reacted = kind;
      ui.toast(`${kind === "w" ? "W" : "Love"} sent${p.user === me().username ? "" : " · +1 Aura to " + p.user}`);
    }
    d.save();
    after();
  };

  f.comments = function (id) {
    const p = st().posts.find((x) => x.id === id);
    if (!p) return;
    const mine = p.user === me().username;
    const ctrl = ui.openSheet({
      title: "Comments",
      sub: `On ${p.user}’s post`,
      body: `<div class="panel-soft mb-3">
          <div class="person-line"><span class="person-name" style="font-size:12.5px">${esc(p.user)}</span><span class="meta">${ui.timeAgo(p.at)}</span></div>
          <p class="small mt-1" style="color:var(--ink-2);white-space:pre-wrap">${esc((p.text || p.caption || "").slice(0, 220))}</p>
        </div>
        <div data-comment-list>${f.commentListHtml(p)}</div>
        <form data-comment-form novalidate>
          <div class="field mt-3">
            <label for="comment-input">Add a kind comment</label>
            <textarea id="comment-input" class="textarea" style="min-height:74px" maxlength="300" placeholder="Say something human…" data-autofocus></textarea>
            <div class="field-hint">Comments are checked for toxicity. Crisis language never gets posted publicly.</div>
            <div class="err" data-comment-err></div>
          </div>
          <div class="spread"><span class="field-hint">Visible to anyone who can see the post</span>
            <button class="btn btn-primary btn-sm" type="submit">Comment</button></div>
        </form>`,
      foot: `<button class="btn btn-outline" type="button" data-close>Close</button>`,
      onClose: () => { after(); },
    });
    if (!ctrl) return;
    ctrl.foot.querySelector("[data-close]").addEventListener("click", ctrl.close);
    const form = ctrl.body.querySelector("[data-comment-form]");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const ta = form.querySelector("textarea");
      const text = ta.value.trim();
      const err = form.querySelector("[data-comment-err]");
      if (!text) { err.textContent = "Write a comment before posting."; ta.focus(); return; }
      if (f.hasCrisisLanguage(text)) {
        err.textContent = "";
        ctrl.close();
        f.crisis({ title: "That sounds heavy", body: "We didn’t post that comment. Please let us point you toward someone who can listen right now." });
        return;
      }
      const toxic = /(idiot|stupid|pathetic|worthless|nobody asked|kill yourself|hate you)/i;
      if (toxic.test(text)) {
        err.textContent = "This comment wasn’t posted. Let’s keep this space kind — try rephrasing.";
        ta.focus();
        return;
      }
      p.commentList = p.commentList || [];
      p.commentList.push({ user: me().username, text, at: Date.now() });
      p.comments += 1;
      d.save();
      ta.value = "";
      err.textContent = "";
      const list = ctrl.body.querySelector("[data-comment-list]");
      if (list) list.innerHTML = f.commentListHtml(p);
      ui.toast("Comment posted");
      if (A.updateChrome) A.updateChrome();
    });
  };

  f.commentListHtml = function (p) {
    const list = p.commentList || [];
    if (!list.length) return `<p class="small muted" style="padding:8px 0">No comments yet. A short kind one goes a long way.</p>`;
    return `<div>${list
      .map(
        (c) => `<div class="review" style="padding:10px 0">
          <div class="person-line"><button class="person-name" style="font-size:12.5px" type="button" data-open-user="${esc(c.user)}">${esc(c.user)}</button><span class="meta">${ui.timeAgo(c.at)}</span></div>
          <p style="font-size:13px;margin-top:3px;white-space:pre-wrap">${esc(c.text)}</p>
        </div>`
      )
      .join("")}</div>`;
  };

  f.share = function (id) {
    const p = st().posts.find((x) => x.id === id);
    if (!p) return;
    const link = `https://anonimosxd.app/p/${encodeURIComponent(p.id)}`;
    const ctrl = ui.openSheet({
      title: "Share",
      sub: "Stories can only be shared inside their chosen audience.",
      body: `<div class="field">
          <label for="share-link">Post link</label>
          <div class="row"><input id="share-link" class="input" value="${esc(link)}" readonly><button class="btn btn-outline btn-sm" type="button" data-copy>Copy</button></div>
          <div class="field-hint">The link still respects the post’s audience and blocks.</div>
        </div>
        <div class="pref-block"><h3>Send to a Homie</h3>
          <div class="pref-list">
            ${st().homies
              .map((u) => `<button class="pref-line" type="button" data-send="${esc(u)}" style="width:100%;text-align:left"><span class="p-main"><span class="p-title">${esc(u)}</span><span class="p-sub">Homie · free</span></span>${ui.icon("send", 15)}</button>`)
              .join("")}
          </div>
        </div>`,
      foot: `<button class="btn btn-outline" type="button" data-close>Close</button>`,
    });
    if (!ctrl) return;
    ctrl.foot.querySelector("[data-close]").addEventListener("click", ctrl.close);
    ctrl.body.querySelector("[data-copy]").addEventListener("click", () => ui.copy(link));
    ctrl.body.querySelectorAll("[data-send]").forEach((b) =>
      b.addEventListener("click", () => {
        p.shares += 1;
        d.save();
        b.disabled = true;
        b.querySelector(".p-sub").textContent = "Sent";
        ui.toast(`Sent to ${b.dataset.send}`);
        after();
      })
    );
  };

  f.postMenu = function (id) {
    const p = st().posts.find((x) => x.id === id);
    if (!p) return;
    const mine = p.user === me().username;
    const ctrl = ui.openSheet({
      title: "Post options",
      sub: mine ? "Your post" : p.user,
      body: `<div class="pref-list">
        <button class="settings-row" type="button" data-act="profile"><span class="s-main"><span class="s-title">View profile</span></span>${ui.icon("right", 15)}</button>
        ${!mine ? `<button class="settings-row" type="button" data-act="mute"><span class="s-main"><span class="s-title">Mute ${esc(p.user)}</span><span class="s-sub">Hide their stories; posts stay visible</span></span></button>
        <button class="settings-row" type="button" data-act="block"><span class="s-main"><span class="s-title">Block ${esc(p.user)}</span><span class="s-sub">Content and contact are hidden both ways</span></span></button>
        <button class="settings-row" type="button" data-act="cut"><span class="s-main"><span class="s-title">Cut off</span><span class="s-sub">End this connection without a public block</span></span></button>` : ""}
        <button class="settings-row" type="button" data-act="report"><span class="s-main"><span class="s-title">Report post</span><span class="s-sub">Private review with a snapshot of the content</span></span></button>
        ${mine ? `<button class="settings-row" type="button" data-act="delete"><span class="s-main"><span class="s-title" style="color:var(--danger)">Delete post</span><span class="s-sub">Can be undone right after</span></span></button>` : ""}
      </div>`,
      foot: `<button class="btn btn-outline" type="button" data-close>Close</button>`,
    });
    if (!ctrl) return;
    ctrl.foot.querySelector("[data-close]").addEventListener("click", ctrl.close);
    ctrl.body.querySelectorAll("[data-act]").forEach((b) =>
      b.addEventListener("click", () => {
        const act = b.dataset.act;
        ctrl.close();
        if (act === "profile") { location.hash = "#/profile/" + encodeURIComponent(p.user); return; }
        if (act === "mute") { f.muteUser(p.user); return; }
        if (act === "block") { f.blockUser(p.user); return; }
        if (act === "cut") { f.cutOffUser(p.user); return; }
        if (act === "report") { f.report("post", p.user, p.id, p.text || p.caption); return; }
        if (act === "delete") {
          const index = st().posts.findIndex((x) => x.id === p.id);
          const copy = { ...p };
          st().posts.splice(index, 1);
          after();
          ui.toast("Post deleted.", {
            action: { label: "Undo", fn: () => { st().posts.splice(index, 0, copy); after(); } },
          });
        }
      })
    );
  };

  f.muteUser = function (user) {
    if (!st().mutes.includes(user)) st().mutes.push(user);
    after();
    ui.toast(`Muted ${user}. Their stories are hidden.`, {
      action: { label: "Undo", fn: () => { st().mutes = st().mutes.filter((x) => x !== user); after(); } },
    });
  };

  f.blockUser = function (user) {
    if (!st().blocks.includes(user)) st().blocks.push(user);
    const wasHomie = st().homies.includes(user);
    st().homies = st().homies.filter((x) => x !== user);
    after();
    ui.toast(`Blocked ${user}. They can’t reach you.`, {
      action: {
        label: "Undo",
        fn: () => {
          st().blocks = st().blocks.filter((x) => x !== user);
          if (wasHomie && !st().homies.includes(user)) st().homies.push(user);
          after();
        },
      },
    });
    st()._blockedHomies = st()._blockedHomies || {};
    st()._blockedHomies[user] = wasHomie;
  };

  f.cutOffUser = function (user) {
    if (!st().cutOffs.includes(user)) st().cutOffs.push(user);
    const wasHomie = st().homies.includes(user);
    st().homies = st().homies.filter((x) => x !== user);
    after();
    ui.toast(`Cut off ${user}. The connection is closed quietly.`, {
      action: {
        label: "Undo",
        fn: () => {
          st().cutOffs = st().cutOffs.filter((x) => x !== user);
          if (wasHomie && !st().homies.includes(user)) st().homies.push(user);
          after();
        },
      },
    });
  };

  f.userMenu = function (user) {
    const ctrl = ui.openSheet({
      title: user,
      sub: "Anonymous profile",
      body: `<div class="pref-list">
        <button class="settings-row" type="button" data-act="mute"><span class="s-main"><span class="s-title">Mute stories</span><span class="s-sub">Posts stay in your feed</span></span></button>
        <button class="settings-row" type="button" data-act="cut"><span class="s-main"><span class="s-title">Cut off</span><span class="s-sub">Quietly end this connection</span></span></button>
        <button class="settings-row" type="button" data-act="block"><span class="s-main"><span class="s-title">Block</span><span class="s-sub">Hide each other everywhere</span></span></button>
        <button class="settings-row" type="button" data-act="report"><span class="s-main"><span class="s-title">Report profile</span><span class="s-sub">Private review</span></span></button>
      </div>`,
      foot: `<button class="btn btn-outline" type="button" data-close>Close</button>`,
    });
    if (!ctrl) return;
    ctrl.foot.querySelector("[data-close]").addEventListener("click", ctrl.close);
    ctrl.body.querySelectorAll("[data-act]").forEach((b) =>
      b.addEventListener("click", () => {
        const act = b.dataset.act;
        ctrl.close();
        if (act === "mute") f.muteUser(user);
        if (act === "cut") f.cutOffUser(user);
        if (act === "block") f.blockUser(user);
        if (act === "report") f.report("user", user);
      })
    );
  };

  /* =========================================================
     Reports + crisis
     ========================================================= */
  f.report = function (type, target, targetId, snapshot) {
    const ctrl = ui.openSheet({
      title: "Report",
      sub: `About ${target}`,
      body: `<form data-report novalidate>
        <fieldset style="border:0;padding:0;margin:0">
          <legend class="field-label mb-2">What happened?</legend>
          <div class="radio-group">
            ${[
              ["harass", "Harassment or bullying"],
              ["hate", "Hate speech"],
              ["selfharm", "Self-harm or crisis"],
              ["spam", "Spam or a bot"],
              ["contact", "Asking for off-platform contact"],
              ["other", "Something else"],
            ]
              .map(
                ([v, label], i) => `<label class="radio"><input type="radio" name="reason" value="${v}" ${i === 0 ? "checked" : ""}><span>${label}</span></label>`
              )
              .join("")}
          </div>
        </fieldset>
        <div class="field mt-3">
          <label for="report-notes">Notes <span class="opt">optional</span></label>
          <textarea id="report-notes" class="textarea" maxlength="500" placeholder="Anything that helps us understand"></textarea>
        </div>
        <div class="notice">${ui.icon("shield", 16)}<div><strong>What happens next.</strong> We snapshot the content, review it, and notify you of the outcome. Reports are never shown to the person you report.</div></div>
        <div class="err mt-2" data-report-err></div>
        <div class="flow-actions mt-3">
          <button class="btn btn-outline" type="button" data-cancel>Cancel</button>
          <button class="btn btn-destructive" type="submit">Send report</button>
        </div>
      </form>`,
    });
    if (!ctrl) return;
    ctrl.body.querySelector("[data-cancel]").addEventListener("click", ctrl.close);
    const form = ctrl.body.querySelector("[data-report]");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const reason = form.querySelector('input[name="reason"]:checked').value;
      const notes = form.querySelector("#report-notes").value.trim();
      const priority = reason === "selfharm" ? "high" : "normal";
      const labels = { harass: "Harassment", hate: "Hate speech", selfharm: "Self-harm or crisis", spam: "Spam", contact: "Off-platform contact", other: "Other" };
      st().reports.push({
        id: "RP-" + Math.floor(900 + Math.random() * 99),
        kind: type, priority, status: "open", at: Date.now(),
        reporter: me().username, targetUser: target, reason: labels[reason],
        detail: notes, targetId, snapshot: snapshot || null,
      });
      d.save();
      ctrl.close();
      if (reason === "selfharm") {
        f.crisis({ title: "Thank you for flagging this", body: "A crisis-trained moderator is being alerted. If you’re the one struggling, you deserve support right now too." });
      } else {
        ui.toast("Report received. We’ll review it privately.");
      }
    });
  };

  f.crisis = function (opts = {}) {
    ui.openSheet({
      title: opts.title || "You are not alone",
      sub: "Support, right now",
      body: `<div class="notice notice-warm" style="border-left-color:var(--brand);background:var(--brand-soft)">${ui.icon("heart", 16)}<div>${opts.body || "If what you’re carrying feels like too much, you don’t have to hold it by yourself. Reaching out is not an overreaction."}</div></div>
        <div class="pref-block mt-3">
          <h3>Bangladesh</h3>
          <div class="pref-list">
            <div class="pref-line"><span class="p-main"><span class="p-title">Emergency</span><span class="p-sub">Immediate danger to yourself or someone else</span></span><a class="btn btn-outline btn-sm" href="tel:999">Call 999</a></div>
            <div class="pref-line"><span class="p-main"><span class="p-title">Kaan Pete Roi</span><span class="p-sub">Emotional support helpline · 09612-119911</span></span><a class="btn btn-outline btn-sm" href="tel:09612119911">Call</a></div>
          </div>
        </div>
        <div class="pref-block">
          <h3>Talk to someone on AnonimosXD</h3>
          <div class="pref-list">
            <button class="pref-line" type="button" data-go data-to="#/listeners/listeners" style="width:100%;text-align:left"><span class="p-main"><span class="p-title">Listeners</span><span class="p-sub">Peer support · free chat, time-pool calls</span></span>${ui.icon("right", 15)}</button>
            <button class="pref-line" type="button" data-go data-to="#/therapy" style="width:100%;text-align:left"><span class="p-main"><span class="p-title">Therapists</span><span class="p-sub">Verified professionals · paid sessions</span></span>${ui.icon("right", 15)}</button>
          </div>
        </div>
        <div class="notice">${ui.icon("info", 16)}<div><strong>Demo resource list.</strong> In production, numbers are localized and verified. If a line is busy, try another or ask someone nearby to stay with you.</div></div>`,
      foot: `<button class="btn btn-outline" type="button" data-close>Close</button>
        <button class="btn btn-primary" type="button" data-listeners>Talk to a Listener</button>`,
    });
    setTimeout(() => {
      const sheet = document.querySelector(".scrim .sheet");
      if (!sheet) return;
      sheet.querySelector("[data-close]").addEventListener("click", ui.closeSheet);
      sheet.querySelectorAll("[data-go]").forEach((b) =>
        b.addEventListener("click", () => {
          ui.closeSheet();
          location.hash = b.dataset.to;
        })
      );
      sheet.querySelector("[data-listeners]").addEventListener("click", () => {
        ui.closeSheet();
        location.hash = "#/listeners/listeners";
      });
    }, 0);
  };

  /* =========================================================
     Homies
     ========================================================= */
  f.requestHomie = function (user) {
    st().homieSent = st().homieSent || [];
    st().vibesSent = st().vibesSent || [];
    if (st().homies.includes(user)) { ui.toast(`${user} is already a Homie.`); return; }
    if (st().homieSent.includes(user)) { ui.toast("Request already sent. Give them time."); return; }
    const ctrl = ui.openSheet({
      title: "Request Homie",
      sub: user,
      body: `<p class="subtle" style="font-size:13.5px;line-height:1.55">Being Homies is mutual. They can say <strong>Cool!</strong>, <strong>Sorry!</strong>, or <strong>Bench</strong> (a follower). No free texting until they accept.</p>
        <div class="notice mt-3">${ui.icon("shield", 16)}<div>They will only ever see your anonymous username — not your phone, email or birthday.</div></div>`,
      foot: `<button class="btn btn-outline" type="button" data-close>Cancel</button>
        <button class="btn btn-primary" type="button" data-send>Send request</button>`,
    });
    if (!ctrl) return;
    ctrl.foot.querySelector("[data-close]").addEventListener("click", ctrl.close);
    ctrl.foot.querySelector("[data-send]").addEventListener("click", () => {
      st().homieSent.push(user);
      d.save();
      ctrl.close();
      after();
      ui.toast(`Homie request sent to ${user}.`);
    });
  };

  f.vibeCheck = function (user) {
    st().vibesSent = st().vibesSent || [];
    if (st().homies.includes(user)) { f.openChat(user); return; }
    const ctrl = ui.openSheet({
      title: "Vibe Check",
      sub: `One message to ${user}`,
      body: `<p class="subtle" style="font-size:13px;line-height:1.55;margin-bottom:12px">Vibe Check sends exactly one message. No follow-ups until they accept.</p>
        <form data-vibe novalidate>
          <div class="field">
            <label for="vibe-text">Your message</label>
            <textarea id="vibe-text" class="textarea" maxlength="240" placeholder="Say something real. Keep it kind." data-autofocus></textarea>
            <div class="field-hint"><span data-vibe-count>0</span>/240 · visible only to them</div>
            <div class="err" data-vibe-err></div>
          </div>
          <button class="btn btn-primary btn-block" type="submit">Send Vibe Check</button>
        </form>
        <div class="notice mt-3">${ui.icon("shield", 16)}<div>Off-platform contact requests are blocked. If someone asks for your number, report it.</div></div>`,
      foot: `<button class="btn btn-outline" type="button" data-close>Cancel</button>`,
    });
    if (!ctrl) return;
    ctrl.foot.querySelector("[data-close]").addEventListener("click", ctrl.close);
    const form = ctrl.body.querySelector("[data-vibe]");
    const ta = form.querySelector("#vibe-text");
    const count = form.querySelector("[data-vibe-count]");
    ta.addEventListener("input", () => { count.textContent = ta.value.length; });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const err = form.querySelector("[data-vibe-err]");
      const text = ta.value.trim();
      if (text.length < 3) { err.textContent = "Write at least a few words."; ta.focus(); return; }
      if (f.hasCrisisLanguage(text)) { err.textContent = ""; ctrl.close(); f.crisis({ title: "That sounds heavy", body: "We didn’t send that. Talking to a trained Listener is free and might help right now." }); return; }
      const bad = /(https?:\/\/|www\.|(?:\+?880|0)1[3-9]\d{8})/i.test(text.replace(/[\s-]/g, ""));
      if (bad) { err.textContent = "Remove links or phone numbers — off-platform contact isn’t allowed."; return; }
      st().vibesSent.push({ user, text, at: Date.now() });
      d.save();
      ctrl.close();
      after();
      ui.toast("Vibe Check sent. One message only until they accept.");
    });
  };

  f.homieAccept = function (id) {
    const s = st();
    const req = s.homieRequests.find((x) => x.id === id);
    if (!req) return;
    s.homieRequests = s.homieRequests.filter((x) => x.id !== id);
    if (!s.homies.includes(req.from)) s.homies.push(req.from);
    d.save();
    after();
    ui.toast(`You’re Homies with ${req.from}. +5 Aura to them.`, {
      action: { label: "Undo", fn: () => { s.homies = s.homies.filter((x) => x !== req.from); s.homieRequests.push(req); after(); } },
    });
  };

  f.homieBench = function (id) {
    const s = st();
    const req = s.homieRequests.find((x) => x.id === id);
    if (!req) return;
    s.homieRequests = s.homieRequests.filter((x) => x.id !== id);
    s.benchedList = s.benchedList || [];
    if (!s.benchedList.includes(req.from)) s.benchedList.push(req.from);
    s.benched = (s.benched || 2) + 1;
    d.save();
    after();
    ui.toast(`${req.from} is now Benched. +5 Aura to them.`, {
      action: { label: "Undo", fn: () => { s.benchedList = s.benchedList.filter((x) => x !== req.from); s.benched -= 1; s.homieRequests.push(req); after(); } },
    });
  };

  f.homieReject = function (id) {
    const s = st();
    const req = s.homieRequests.find((x) => x.id === id);
    if (!req) return;
    s.homieRequests = s.homieRequests.filter((x) => x.id !== id);
    d.save();
    after();
    ui.toast("Request declined politely.", {
      action: { label: "Undo", fn: () => { s.homieRequests.push(req); after(); } },
    });
  };

  f.relAccept = function (id) {
    const s = st();
    const req = s.relationshipRequests.find((x) => x.id === id);
    if (!req) return;
    s.relationshipRequests = s.relationshipRequests.filter((x) => x.id !== id);
    s.relLabels = s.relLabels || {};
    s.relLabels[req.from] = req.type;
    d.save();
    after();
    ui.toast(`Label set with ${req.from}: ${req.type}.`, {
      action: { label: "Undo", fn: () => { delete s.relLabels[req.from]; s.relationshipRequests.push(req); after(); } },
    });
  };

  f.relDecline = function (id) {
    const s = st();
    const req = s.relationshipRequests.find((x) => x.id === id);
    if (!req) return;
    s.relationshipRequests = s.relationshipRequests.filter((x) => x.id !== id);
    d.save();
    after();
    ui.toast("No label added.", {
      action: { label: "Undo", fn: () => { s.relationshipRequests.push(req); after(); } },
    });
  };

  f.openChat = function (user, opts = {}) {
    const isListener = st().listeners.some((l) => l.user === user) || st().healers.some((h) => h.user === user);
    const isHomie = st().homies.includes(user);
    const roleLabel = isListener ? (st().healers.some((h) => h.user === user) ? "Healer" : "Listener") : isHomie ? "Homie" : "Conversation";
    st().chats = st().chats || {};
    st().chats[user] = st().chats[user] || [];
    const msgs = st().chats[user];
    let replyTimer = null;
    const ctrl = ui.openSheet({
      title: user,
      sub: `${roleLabel} · ${isListener ? "chat is always free" : "free messaging"}`,
      tall: true,
      body: `<div class="chat-body" data-chat>${f.chatMessagesHtml(msgs)}</div>
        <form data-chat-form>
          <div class="chat-input-row">
            <label class="sr-only" for="chat-input">Message ${esc(user)}</label>
            <input id="chat-input" class="input" maxlength="500" placeholder="Write a message…" autocomplete="off" data-autofocus />
            <button class="btn btn-primary" type="submit" aria-label="Send message">${ui.icon("send", 17)}</button>
          </div>
          <div class="field-hint mt-1">Crisis language is routed to support. Calls are never recorded.</div>
        </form>`,
      foot: `<button class="btn btn-outline" type="button" data-close>Close</button>${isListener ? `<button class="btn btn-primary" type="button" data-call>Call</button>` : ""}`,
      onClose: () => { clearTimeout(replyTimer); after(); },
    });
    if (!ctrl) return;
    ctrl.foot.querySelector("[data-close]").addEventListener("click", ctrl.close);
    ctrl.foot.querySelector("[data-call]")?.addEventListener("click", () => {
      ctrl.close();
      f.listenerCall(user, st().healers.some((h) => h.user === user) ? "healer" : "listener");
    });
    const chatEl = ctrl.body.querySelector("[data-chat]");
    const scrollChat = () => { if (chatEl) chatEl.scrollTop = chatEl.scrollHeight; };
    scrollChat();
    const form = ctrl.body.querySelector("[data-chat-form]");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = form.querySelector("input");
      const text = input.value.trim();
      if (!text) return;
      if (f.hasCrisisLanguage(text)) {
        ctrl.close();
        f.crisis({ title: "Let’s pause here", body: "Your message wasn’t sent as a normal chat. It sounds like you need a human response, not a bubble on a screen." });
        return;
      }
      msgs.push({ from: "me", text, at: Date.now() });
      d.save();
      input.value = "";
      chatEl.innerHTML = f.chatMessagesHtml(msgs);
      scrollChat();
      clearTimeout(replyTimer);
      replyTimer = setTimeout(() => {
        if (!ctrl.root.isConnected) return;
        const replies = ["I’m here.", "Thank you for saying that.", "That makes sense. Want to tell me more?", "I hear you. Take your time."];
        msgs.push({ from: "them", text: replies[Math.floor(Math.random() * replies.length)], at: Date.now() });
        d.save();
        chatEl.innerHTML = f.chatMessagesHtml(msgs);
        scrollChat();
      }, 1400);
    });
  };

  f.chatMessagesHtml = function (msgs) {
    if (!msgs.length) return `<p class="small muted center-block" style="padding:20px 0">No messages yet. Say hello.</p>`;
    return msgs
      .map(
        (m) => `<div class="msg ${m.from === "me" ? "me" : "them"}">${esc(m.text)}<div class="msg-time" style="color:${m.from === "me" ? "rgba(255,255,255,.65)" : "var(--ink-3)"}">${ui.timeAgo(m.at)}</div></div>`
      )
      .join("");
  };

  /* =========================================================
     Homie call (BDT per minute)
     ========================================================= */
  f.homieCall = function (user) {
    let phase = "dialing";
    let seconds = 0;
    let interval = null;
    let ended = false;
    let muted = false;
    const rate = 1;
    const startBal = me().bdt;
    let billed = 0;

    const ctrl = ui.openSheet({
      title: `Call ${user}`,
      sub: "৳1 per minute · from BDT wallet",
      body: "",
      foot: "",
      onClose: () => { clearInterval(interval); if (phase === "connected" && !ended) finalize(true); },
    });
    if (!ctrl) return;

    const render = () => {
      if (phase === "dialing") {
        ctrl.setBody(`<div class="center-block">
          ${ui.avatarRing("phone", true)}
          <h3 style="margin-top:8px">${esc(user)}</h3>
          <p class="call-sub">Calling… they can accept or reject. Nothing is billed until audio connects.</p>
          <p class="field-hint mt-2">BDT balance ${ui.money(startBal)}</p>
        </div>`);
        ctrl.setFoot(`<button class="btn btn-destructive" type="button" data-cancel>Cancel</button>`);
        ctrl.foot.querySelector("[data-cancel]").addEventListener("click", () => { phase = "cancelled"; ctrl.close(); ui.toast("Call cancelled. Nothing was charged."); });
      } else if (phase === "connected") {
        const cost = Math.max(1, Math.ceil(seconds / 60)) * rate;
        ctrl.setBody(`<div class="center-block">
          ${ui.avatarRing("phone", false)}
          <div class="call-clock" data-call-clock>${ui.mmss(seconds)}</div>
          <p class="call-sub">Connected · ${muted ? "muted" : "live"}</p>
          <div class="call-meter">
            <div class="meter-row"><span>Rate</span><b>৳${rate}/min</b></div>
            <div class="meter-row"><span>This call (estimate)</span><b>${ui.money(cost)}</b></div>
            <div class="meter-row"><span>Wallet after</span><b>${ui.money(Math.max(0, startBal - cost))}</b></div>
          </div>
          <div class="call-controls">
            <button class="call-btn" type="button" data-mute aria-pressed="${muted}" aria-label="${muted ? "Unmute" : "Mute"}">${ui.icon(muted ? "ban" : "mic", 20)}</button>
            <button class="call-btn end" type="button" data-end aria-label="End call">${ui.icon("phone", 20)}</button>
          </div>
          <p class="field-hint mt-2">No recording. Both sides hear only what you say.</p>
        </div>`);
        ctrl.setFoot(`<button class="btn btn-outline" type="button" data-note>Send a note instead</button>
          <button class="btn btn-destructive" type="button" data-end>End call</button>`);
        ctrl.body.querySelector("[data-mute]").addEventListener("click", () => { muted = !muted; render(); });
        ctrl.body.querySelector("[data-end]").addEventListener("click", () => finalize());
        ctrl.foot.querySelector("[data-end]").addEventListener("click", () => finalize());
        ctrl.foot.querySelector("[data-note]").addEventListener("click", () => { ctrl.close(); f.openChat(user); });
      } else if (phase === "ended") {
        ctrl.setBody(`<div class="center-block">
          <div class="success-icon brand">${ui.icon("check", 24)}</div>
          <h3>Call ended</h3>
          <p>${ui.mmss(seconds)} · ${ui.money(billed)} charged from your BDT wallet.</p>
          <div class="call-meter" style="text-align:left">
            <div class="meter-row"><span>New wallet balance</span><b>${ui.money(me().bdt)}</b></div>
            <div class="meter-row"><span>Recording</span><b>None</b></div>
          </div>
        </div>`);
        ctrl.setFoot(`<button class="btn btn-primary" type="button" data-done>Done</button>`);
        ctrl.foot.querySelector("[data-done]").addEventListener("click", ctrl.close);
      }
    };

    const finalize = (silent) => {
      if (ended) return;
      ended = true;
      clearInterval(interval);
      if (phase !== "connected") return;
      billed = Math.max(1, Math.ceil(seconds / 60)) * rate;
      if (billed > me().bdt) billed = me().bdt;
      me().bdt = Math.max(0, me().bdt - billed);
      st().homieCalls = st().homieCalls || [];
      st().homieCalls.unshift({ user, seconds, billed, at: Date.now() });
      d.save();
      phase = "ended";
      if (silent) { ui.toast(`Call ended · ${ui.money(billed)} billed`); return; }
      render();
      after({ render: false });
    };

    setTimeout(() => {
      if (!ctrl.root.isConnected) return;
      phase = "connected";
      render();
      interval = setInterval(() => {
        seconds += 1;
        const clock = ctrl.body.querySelector("[data-call-clock]");
        if (clock) clock.textContent = ui.mmss(seconds);
        const rows = ctrl.body.querySelectorAll(".meter-row b");
        if (rows && rows.length >= 3) {
          const cost = Math.max(1, Math.ceil(seconds / 60)) * rate;
          rows[1].textContent = ui.money(cost);
          rows[2].textContent = ui.money(Math.max(0, startBal - cost));
        }
        if (Math.ceil(seconds / 60) >= startBal) {
          finalize();
        }
      }, 1000);
    }, 1700);

    render();
  };

  /* =========================================================
     Listener calls + packs
     ========================================================= */
  f.notEnough = function (opts) {
    const ctrl = ui.openSheet({
      title: "Not enough Aura Points",
      body: `<div class="center-block" style="padding:4px 4px 0">
          <div class="success-icon brand">${ui.icon("wallet", 24)}</div>
          <h3>You need ${ui.n(opts.needed)} points</h3>
          <p>${esc(opts.message)}</p>
          <div class="receipt" style="text-align:left">
            <div class="rb-line"><span>Your balance</span><b>${ui.n(me().points)} pts</b></div>
            <div class="rb-line"><span>Needed</span><b>${ui.n(opts.needed)} pts</b></div>
          </div>
        </div>`,
      foot: `<button class="btn btn-outline" type="button" data-close>Not now</button>
        <button class="btn btn-primary" type="button" data-buy>Buy Aura Points</button>`,
    });
    if (!ctrl) return;
    ctrl.foot.querySelector("[data-close]").addEventListener("click", ctrl.close);
    ctrl.foot.querySelector("[data-buy]").addEventListener("click", () => {
      ctrl.close();
      f.buyPoints({ label: opts.continueLabel || "Continue", onDone: opts.onDone });
    });
  };

  f.buyListenerPack = function () {
    if (me().points < 100) {
      f.notEnough({
        needed: 100,
        message: "A 30-minute Listener pool costs 100 Aura Points. Top up, then come right back.",
        continueLabel: "Buy the pack",
        onDone: () => f.buyListenerPack(),
      });
      return;
    }
    let step = "confirm";
    const ctrl = ui.openSheet({
      title: "Listener time",
      sub: "30 minutes for 100 Aura Points",
      body: "",
      foot: "",
      onMount: () => render(),
    });
    if (!ctrl) return;
    const before = st().listenerBalance;
    function render() {
      if (step === "confirm") {
        ctrl.setBody(`<div class="panel-soft mb-3">
            <div class="spread"><span class="kicker">Current time</span><b>${Math.floor(before / 60)} min</b></div>
            <div class="spread mt-1"><span class="kicker">After this pack</span><b>${Math.floor(before / 60) + 30} min</b></div>
          </div>
          <div class="review-box">
            <div class="rb-line"><span>Session pack</span><b>30 minutes</b></div>
            <div class="rb-line"><span>Price</span><b>100 Aura Points</b></div>
            <div class="rb-line"><span>Validity</span><b>30 days</b></div>
            <div class="rb-line"><span>Your balance</span><b>${ui.n(me().points)} pts</b></div>
          </div>
          <div class="notice">${ui.icon("clock", 16)}<div>Packs stack. Minutes are used from the oldest pack first and never go negative. Rejected or failed calls use nothing.</div></div>`);
        ctrl.setFoot(`<button class="btn btn-outline" type="button" data-close>Cancel</button>
          <button class="btn btn-primary" type="button" data-buy>Buy for 100 pts</button>`);
        ctrl.foot.querySelector("[data-close]").addEventListener("click", ctrl.close);
        ctrl.foot.querySelector("[data-buy]").addEventListener("click", () => {
          if (me().points < 100) { ctrl.close(); f.buyListenerPack(); return; }
          d.addPoints(-100, "Listener pack · 30 min", "Session time pool");
          st().listenerBalance += 1800;
          st().packs.unshift({
            id: ui.id("pk"), tier: "listener", seconds: 1800, pricePoints: 100,
            purchasedAt: Date.now(), expiresAt: Date.now() + 30 * 24 * 3600 * 1000,
            label: "Listener pack · 30 min",
          });
          d.save();
          if (A.updateChrome) A.updateChrome();
          step = "done";
          render();
        });
      } else {
        ctrl.setBody(`<div class="center-block">
            <div class="success-icon brand">${ui.icon("check", 26)}</div>
            <h3>30 minutes added</h3>
            <p>Your Listener pool is now <strong>${Math.floor(st().listenerBalance / 60)} minutes</strong>. Find someone whenever you’re ready.</p>
            <div class="receipt"><div class="rb-line"><span>Paid</span><b>100 Aura Points</b></div><div class="rb-line"><span>Expires</span><b>${new Date(Date.now() + 30 * 24 * 3600 * 1000).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</b></div></div>
          </div>`);
        ctrl.setFoot(`<button class="btn btn-outline" type="button" data-close>Done</button>
          <button class="btn btn-primary" type="button" data-find>Find a Listener</button>`);
        ctrl.foot.querySelector("[data-close]").addEventListener("click", () => { ctrl.close(); after(); });
        ctrl.foot.querySelector("[data-find]").addEventListener("click", () => { ctrl.close(); location.hash = "#/listeners/listeners"; after(); });
      }
    }
  };

  f.buyHealerPack = function () {
    let method = "bKash";
    let step = "confirm";
    const ctrl = ui.openSheet({
      title: "Healer time",
      sub: "30 minutes for ৳300",
      body: "",
      foot: "",
      onMount: () => render(),
    });
    if (!ctrl) return;
    function render() {
      if (step === "confirm") {
        ctrl.setBody(`<div class="review-box">
            <div class="rb-line"><span>Healer pool</span><b>30 minutes</b></div>
            <div class="rb-line"><span>Price</span><b>${ui.money(300)}</b></div>
            <div class="rb-line"><span>Current balance</span><b>${Math.round(st().healerBalance / 60)} min</b></div>
            <div class="rb-line"><span>Validity</span><b>30 days</b></div>
          </div>
          <div class="pref-block"><h3>Payment method</h3>
            <div class="chips">${METHODS.map((m) => `<button class="chip" type="button" data-method="${m}" aria-pressed="${method === m}">${m}</button>`).join("")}</div>
          </div>
          <div class="notice">${ui.icon("shield", 16)}<div>Paid in BDT, not Aura Points. Held as a time pool that can be split across calls.</div></div>`);
        ctrl.setFoot(`<button class="btn btn-outline" type="button" data-close>Cancel</button><button class="btn btn-primary" type="button" data-pay>Pay ${ui.money(300)}</button>`);
        ctrl.foot.querySelector("[data-close]").addEventListener("click", ctrl.close);
        ctrl.foot.querySelector("[data-pay]").addEventListener("click", () => {
          step = "processing"; render();
          setTimeout(() => {
            if (!ctrl.root.isConnected) return;
            st().healerBalance += 1800;
            st().packs.unshift({
              id: ui.id("pk"), tier: "healer", seconds: 1800, pricePoints: 0, priceBDT: 300,
              purchasedAt: Date.now(), expiresAt: Date.now() + 30 * 24 * 3600 * 1000,
              label: "Healer pack · 30 min",
            });
            st().walletTx.unshift({ id: ui.id("wt"), label: "Healer pack · 30 min", amount: 0, at: Date.now(), meta: `${method} · ${ui.money(300)}` });
            d.save();
            step = "done"; render();
          }, 1500);
        });
        ctrl.body.querySelectorAll("[data-method]").forEach((b) =>
          b.addEventListener("click", () => {
            method = b.dataset.method;
            ctrl.body.querySelectorAll("[data-method]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          })
        );
      } else if (step === "processing") {
        ctrl.setBody(`<div class="center-block" style="padding:30px 0"><div class="success-icon brand"><span class="spin"></span></div><h3>Confirming ${esc(method)}</h3><p>Do not close this sheet.</p></div>`);
        ctrl.setFoot(`<button class="btn btn-outline" type="button" disabled>Please wait…</button>`);
      } else {
        ctrl.setBody(`<div class="center-block"><div class="success-icon brand">${ui.icon("check", 26)}</div><h3>Healer minutes added</h3><p>You now have <strong>${Math.round(st().healerBalance / 60)} minutes</strong> in your Healer pool.</p><div class="receipt"><div class="rb-line"><span>Paid</span><b>${ui.money(300)} · ${esc(method)}</b></div><div class="rb-line"><span>Valid for</span><b>30 days</b></div></div></div>`);
        ctrl.setFoot(`<button class="btn btn-outline" type="button" data-close>Done</button><button class="btn btn-primary" type="button" data-find>Find a Healer</button>`);
        ctrl.foot.querySelector("[data-close]").addEventListener("click", () => { ctrl.close(); after(); });
        ctrl.foot.querySelector("[data-find]").addEventListener("click", () => { ctrl.close(); location.hash = "#/listeners/healers"; after(); });
      }
    }
  };

  f.saveListener = function (user) {
    st().savedListeners = st().savedListeners || [];
    const has = st().savedListeners.includes(user);
    if (has) st().savedListeners = st().savedListeners.filter((x) => x !== user);
    else st().savedListeners.push(user);
    d.save();
    after();
    ui.toast(has ? `Removed ${user} from saved` : `Saved ${user}`, {
      action: { label: "Undo", fn: () => { if (has) st().savedListeners.push(user); else st().savedListeners = st().savedListeners.filter((x) => x !== user); after(); } },
    });
  };

  f.listenerCall = function (user, tier) {
    const person = tier === "healer" ? d.healer(user) : d.listener(user);
    if (!person) return;
    if (person.status === "offline") {
      ui.toast(`${user} is offline right now. Try again when they’re online.`);
      return;
    }
    const isHealer = tier === "healer";
    const balance = isHealer ? st().healerBalance : st().listenerBalance;
    if (balance <= 0) {
      if (isHealer) {
        ui.openSheet({
          title: "No Healer minutes",
          body: ui.notice("info", "Healer calls use a separate 30-minute pool. It costs ৳300 and stays valid for 30 days.") + `<div class="panel-soft mt-3"><div class="spread"><span>Current balance</span><b>${Math.round(balance / 60)} min</b></div></div>`,
          foot: `<button class="btn btn-outline" type="button" data-close>Not now</button><button class="btn btn-primary" type="button" data-buy>Buy 30 min · ${ui.money(300)}</button>`,
        }).sheet.querySelector("[data-buy]")?.addEventListener("click", () => { ui.closeSheet(); f.buyHealerPack(); });
        setTimeout(() => {
          const s = document.querySelector(".scrim .sheet");
          if (s) {
            s.querySelector("[data-close]")?.addEventListener("click", ui.closeSheet);
            s.querySelector("[data-buy]")?.addEventListener("click", () => { ui.closeSheet(); f.buyHealerPack(); });
          }
        }, 0);
      } else {
        ui.openSheet({
          title: "No Listener minutes",
          body: ui.notice("info", "Calls use your 30-minute Listener pool. A pack costs 100 Aura Points.") + `<div class="panel-soft mt-3"><div class="spread"><span>Time left</span><b>0 min</b></div><div class="spread mt-1"><span>Aura Points</span><b>${ui.n(me().points)}</b></div></div>`,
          foot: `<button class="btn btn-outline" type="button" data-close>Not now</button><button class="btn btn-primary" type="button" data-buy>Get 30 min</button>`,
        });
        setTimeout(() => {
          const s = document.querySelector(".scrim .sheet");
          if (s) {
            s.querySelector("[data-close]")?.addEventListener("click", ui.closeSheet);
            s.querySelector("[data-buy]")?.addEventListener("click", () => { ui.closeSheet(); f.buyListenerPack(); });
          }
        }, 0);
      }
      return;
    }

    let phase = "requesting";
    let seconds = 0;
    let elapsed = 0;
    let interval = null;
    let countdown = 15;
    let finalized = false;
    let connectedAt = 0;
    let timer = null;
    let timeLeft = balance;

    const ctrl = ui.openSheet({
      title: `${isHealer ? "Healer" : "Listener"} call`,
      sub: `${user} · ${isHealer ? "Healer minutes" : "Listener pool"}`,
      body: "",
      foot: "",
      dismissible: false,
      onClose: () => {
        clearInterval(interval);
        clearInterval(timer);
        if (phase === "connected" && !finalized) finalize(true);
      },
    });
    if (!ctrl) return;

    const requestAccept = () => {
      clearInterval(countdownTimer);
      phase = "connected";
      connectedAt = Date.now();
      render();
      timer = setInterval(() => {
        seconds += 1;
        timeLeft = Math.max(0, balance - seconds);
        const clock = ctrl.body.querySelector("[data-call-clock]");
        if (clock) clock.textContent = ui.mmss(seconds);
        const left = ctrl.body.querySelector("[data-time-left]");
        if (left) left.textContent = ui.mmss(timeLeft);
        const warn = ctrl.body.querySelector("[data-warn]");
        if (warn) warn.hidden = timeLeft > 120;
        if (timeLeft <= 0) finalize();
      }, 1000);
    };

    const countdownTimer = setInterval(() => {
      if (phase !== "requesting") return;
      countdown -= 1;
      const el = ctrl.body.querySelector("[data-countdown]");
      if (el) el.textContent = countdown;
      if (countdown <= 0) {
        clearInterval(countdownTimer);
        ctrl.body.innerHTML = `<div class="center-block"><div class="success-icon" style="background:var(--warn-soft);color:var(--warn)">${ui.icon("clock", 24)}</div><h3>Request timed out</h3><p>${esc(user)} didn’t pick up. Nothing was deducted from your pool.</p></div>`;
        ctrl.setFoot(`<button class="btn btn-outline" type="button" data-close>Close</button><button class="btn btn-primary" type="button" data-retry>Try again</button>`);
        ctrl.foot.querySelector("[data-close]").addEventListener("click", ctrl.close);
        ctrl.foot.querySelector("[data-retry]").addEventListener("click", () => { ctrl.close(); f.listenerCall(user, tier); });
        phase = "timeout";
      }
    }, 1000);

    const acceptTimer = setTimeout(() => {
      if (!ctrl.root.isConnected || phase !== "requesting") return;
      requestAccept();
    }, 2600);

    function render() {
      if (phase === "requesting") {
        ctrl.setBody(`<div class="center-block">
          ${ui.avatarRing(isHealer ? "shield" : "mic", true)}
          <h3 style="margin-top:8px">${esc(user)}</h3>
          <p class="call-sub">Waiting for them to accept · <span data-countdown>${countdown}</span>s</p>
          <div class="call-meter" style="text-align:left">
            <div class="meter-row"><span>Your time</span><b>${Math.floor(balance / 60)} min</b></div>
            <div class="meter-row"><span>Billing starts</span><b>When audio connects</b></div>
            <div class="meter-row"><span>If rejected</span><b>0 minutes used</b></div>
          </div>
          <p class="field-hint mt-2">Metered on the server, per second. Under 15 seconds is free.</p>
        </div>`);
        ctrl.setFoot(`<button class="btn btn-outline" type="button" data-cancel>Cancel request</button>`);
        ctrl.foot.querySelector("[data-cancel]").addEventListener("click", () => {
          clearInterval(countdownTimer); clearTimeout(acceptTimer); phase = "cancelled"; ctrl.close();
          ui.toast("Request cancelled. Nothing was charged.");
        });
      } else if (phase === "connected") {
        ctrl.setBody(`<div class="center-block">
          ${ui.avatarRing(isHealer ? "shield" : "mic", false)}
          <div class="call-clock" data-call-clock>00:00</div>
          <p class="call-sub">Connected · ${ui.money(0)} so far</p>
          <div class="call-meter">
            <div class="meter-row"><span>Time remaining</span><b data-time-left>${ui.mmss(balance)}</b></div>
            <div class="meter-row"><span>Billing</span><b>Per second · ${isHealer ? "Healer" : "Listener"} pool</b></div>
          </div>
          <div class="timer-warn" data-warn hidden>2 minutes left. The call will end automatically at zero.</div>
          <div class="call-controls">
            <button class="call-btn" type="button" data-mute aria-label="Mute">${ui.icon("mic", 20)}</button>
            <button class="call-btn end" type="button" data-end aria-label="End call">${ui.icon("phone", 20)}</button>
          </div>
          <p class="field-hint mt-2">No recording by default. End any time for abuse.</p>
        </div>`);
        ctrl.setFoot(`<button class="btn btn-outline" type="button" data-buy>Buy another 30 min</button>
          <button class="btn btn-destructive" type="button" data-end>End call</button>`);
        ctrl.body.querySelector("[data-mute]").addEventListener("click", () => ui.toast("Muted (demo)"));
        ctrl.body.querySelector("[data-end]").addEventListener("click", () => finalize());
        ctrl.foot.querySelector("[data-end]").addEventListener("click", () => finalize());
        ctrl.foot.querySelector("[data-buy]").addEventListener("click", () => { ctrl.close(); isHealer ? f.buyHealerPack() : f.buyListenerPack(); });
      } else if (phase === "ended") {
        const used = Math.min(seconds, Math.ceil(seconds));
        const billed = used < 15 ? 0 : Math.min(balance, used);
        ctrl.setBody(`<div class="center-block">
          <div class="success-icon brand">${ui.icon("check", 24)}</div>
          <h3>Call ended</h3>
          <p>${ui.mmss(seconds)} with ${esc(user)} · ${billed === 0 ? "no pool minutes used" : ui.minutesLabel(billed) + " used"}.</p>
          ${billed === 0 && seconds < 15 ? `<div class="notice mt-3" style="text-align:left">${ui.icon("info", 16)}<div>The call was under 15 seconds, so nothing was deducted.</div></div>` : ""}
          <div class="call-meter" style="text-align:left">
            <div class="meter-row"><span>Pool remaining</span><b>${Math.floor((isHealer ? st().healerBalance : st().listenerBalance) / 60)} min</b></div>
            <div class="meter-row"><span>Charge</span><b>${billed === 0 ? "Free" : ui.minutesLabel(billed)}</b></div>
          </div>
          <div class="mt-3">
            <p class="field-hint mb-2">Rate the conversation (optional)</p>
            <div class="row" style="justify-content:center" data-stars>
              ${[1, 2, 3, 4, 5].map((n) => `<button class="chip" type="button" data-star="${n}" aria-label="${n} star${n > 1 ? "s" : ""}">★</button>`).join("")}
            </div>
          </div>
        </div>`);
        ctrl.setFoot(`<button class="btn btn-outline" type="button" data-close>Skip</button>
          <button class="btn btn-primary" type="button" data-done>Done</button>`);
        let rating = 0;
        ctrl.body.querySelectorAll("[data-star]").forEach((b) =>
          b.addEventListener("click", () => {
            rating = Number(b.dataset.star);
            ctrl.body.querySelectorAll("[data-star]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          })
        );
        const finish = () => {
          if (rating) {
            const h = st().callHistory[0];
            if (h) h.rating = rating;
            d.save();
            ui.toast("Thanks — ratings keep this space safer.");
          }
          ctrl.close();
          after();
        };
        ctrl.foot.querySelector("[data-close]").addEventListener("click", finish);
        ctrl.foot.querySelector("[data-done]").addEventListener("click", finish);
      }
    }

    const finalize = (silent) => {
      if (finalized) return;
      finalized = true;
      clearInterval(interval);
      clearInterval(timer);
      clearTimeout(acceptTimer);
      if (phase !== "connected") return;
      const used = seconds;
      const billed = used < 15 ? 0 : Math.min(balance, used);
      if (isHealer) st().healerBalance = Math.max(0, st().healerBalance - billed);
      else st().listenerBalance = Math.max(0, st().listenerBalance - billed);
      st().callHistory.unshift({
        id: ui.id("c"), who: user, tier, at: Date.now(), seconds: used, rating: null,
      });
      d.save();
      phase = "ended";
      if (silent) {
        ui.toast(`Call ended · ${billed ? ui.minutesLabel(billed) + " used" : "no minutes used"}`);
        after({ render: false });
        return;
      }
      render();
      after({ render: false });
    };

    render();
  };

  /* =========================================================
     Shortcuts + design notes
     ========================================================= */
  f.shortcuts = function () {
    const rows = [
      ["1 — 5", "Jump between the five tabs"],
      ["N", "Compose a new post"],
      ["B", "Open Buy Aura Points"],
      ["/", "Search people by username"],
      ["D", "Toggle light / dark"],
      ["?", "This shortcut sheet"],
      ["Esc", "Close a sheet or the story viewer"],
      ["← / →", "Move between stories"],
      ["↑ / ↓", "Voices: previous / next voice"],
      ["Home / End", "Voices: first voice / end of the reel"],
      ["Space", "Pause or resume a story or voice"],
    ];
    ui.openSheet({
      title: "Keyboard shortcuts",
      sub: "Only when you’re not typing",
      body: `<div class="kbd-list">${rows
        .map(([k, v]) => `<div class="kbd-row"><span>${esc(v)}</span><kbd>${esc(k)}</kbd></div>`)
        .join("")}</div>
        <div class="notice mt-3">${ui.icon("keyboard", 16)}<div>Shortcuts never fire while a text field is focused, so typing stays predictable.</div></div>`,
      foot: `<button class="btn btn-primary" type="button" data-close>Close</button>`,
    }).foot.querySelector("[data-close]").addEventListener("click", ui.closeSheet);
  };

  f.designNotes = function () {
    const rules = [
      ["Consistency", "One maroon/white/black system, one vocabulary, the same components across all four surfaces."],
      ["Shortcuts", "Keys for the four tabs, compose, buy, search, theme — plus a shortcut sheet that never fires while typing."],
      ["Informative feedback", "Every action answers immediately: optimistic reactions, metered timers, skeletons, receipts and status steps."],
      ["Dialogue closure", "Multi-step flows end with a clear receipt and the next action, never a dead end."],
      ["Simple error handling", "Inline validation, a retry path for failed payments, and plain-language explanations instead of codes."],
      ["Easy reversal", "Undo for posts, stories, mutes, blocks, cuts, saves and relationship labels."],
      ["Internal locus of control", "Cancel and back everywhere, explicit end-call controls, no forced flows, no dark patterns."],
      ["Reduce memory load", "Sticky header balances, visible step trackers, summaries before paying, and one message of guidance at a time."],
    ];
    ui.openSheet({
      title: "Design notes",
      sub: "Eight golden rules, applied quietly",
      body: `${rules
        .map(
          ([h, p], i) => `<div class="review" style="padding:11px 0">
            <div class="person-line"><span class="badge badge-brand">${i + 1}</span><span class="strong" style="font-size:13px">${esc(h)}</span></div>
            <p style="font-size:12.5px;margin-top:4px">${esc(p)}</p>
          </div>`
        )
        .join("")}
        <div class="notice mt-3">${ui.icon("info", 16)}<div><strong>Prototype note.</strong> Voice recording, playback and payments are simulated locally. No data leaves this browser.</div></div>`,
      foot: `<button class="btn btn-primary" type="button" data-close>Close</button>`,
    }).foot.querySelector("[data-close]").addEventListener("click", ui.closeSheet);
  };
})();
