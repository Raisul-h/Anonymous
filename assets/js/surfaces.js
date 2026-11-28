/* AnonimosXD — role surfaces: Listener Mode, Therapist Portal, Admin Panel */
(function () {
  const A = (window.A = window.A || {});
  const ui = A.ui;
  const d = A.data;
  const S = (A.surfaces = {});
  const esc = ui.esc;
  const st = () => d.state;
  const me = () => d.state.me;

  const after = () => {
    d.save();
    if (A.updateChrome) A.updateChrome();
    if (A.render) A.render({ keepScroll: true });
  };

  const amount = (seconds, rate) => ((Number(seconds) || 0) / 60) * (Number(rate) || 0);
  const bdt = (v) => "৳" + (Math.round((Number(v) || 0) * 100) / 100).toLocaleString("en-US");
  const mins = (sec) => Math.round((Number(sec) || 0) / 60);
  const dur = (sec) => {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    const h = Math.floor(s / 3600);
    const m = Math.round((s % 3600) / 60);
    return h ? `${h}h ${m}m` : `${m}m`;
  };
  const day = (ts) =>
    new Date(ts).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const stamp = (ts) =>
    new Date(ts).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const left = (ts) => {
    const ms = Number(ts) - Date.now();
    if (ms <= 0) return "expired";
    const h = Math.floor(ms / 3600000);
    return h >= 1 ? `${h}h left` : `${Math.max(1, Math.round(ms / 60000))}m left`;
  };

  const sheet = (opts = {}) => {
    const ctrl = ui.openSheet({
      title: opts.title,
      sub: opts.sub,
      body: opts.body || "",
      foot: opts.foot || `<button class="btn btn-outline" type="button" data-close>Close</button>`,
      tall: opts.tall !== false,
      wide: !!opts.wide,
      dismissible: opts.dismissible,
      onClose: opts.onClose,
    });
    if (!ctrl) return null;
    ctrl.foot?.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", ctrl.close));
    if (opts.mount) opts.mount(ctrl);
    return ctrl;
  };

  const pick = (root, sel) => root.querySelector(sel);

  /* =========================================================
     Shared surface chrome
     ========================================================= */
  const META = {
    listener: {
      title: "Listener Mode",
      sub: "Peer support workspace",
      base: "#/listener-mode",
      tabs: [
        ["overview", "Overview"],
        ["inbox", "Inbox"],
        ["minutes", "Minutes"],
        ["payouts", "Payouts"],
      ],
    },
    therapist: {
      title: "Therapist Portal",
      sub: "Private clinical workspace",
      base: "#/therapist-portal",
      tabs: [
        ["requests", "Requests"],
        ["sessions", "Sessions"],
        ["earnings", "Earnings"],
        ["profile", "Profile"],
      ],
    },
    admin: {
      title: "Admin Panel",
      sub: "Allowlisted · 2FA verified",
      base: "#/admin",
      tabs: [
        ["overview", "Overview"],
        ["hires", "Hires"],
        ["applications", "Applications"],
        ["reports", "Reports"],
        ["payouts", "Payouts"],
        ["therapists", "Therapists"],
      ],
    },
  };

  S.header = function (key, tab) {
    const m = META[key];
    if (!m) return "";
    return `<header class="surface-bar">
        <a class="icon-btn" href="#/stories" data-action="nav" data-to="#/stories" aria-label="Leave ${esc(m.title)}">${ui.icon("back", 18)}</a>
        <div class="surface-brand">
          <span class="surface-mark" aria-hidden="true">A</span>
          <div class="t"><b>${esc(m.title)}</b><span>${esc(m.sub)}</span></div>
        </div>
        <button class="icon-btn" type="button" data-action="theme" aria-label="Switch theme">
          ${st().theme === "dark" ? ui.icon("sun", 18) : ui.icon("moon", 18)}
        </button>
      </header>
      <div class="surface-tabs">
        <nav class="subtabs" aria-label="${esc(m.title)} sections">
          ${m.tabs
            .map(
              ([k, label]) =>
                `<a class="subtab" href="${m.base}/${k}" ${k === tab ? 'aria-current="page"' : ""}>${label}</a>`
            )
            .join("")}
        </nav>
      </div>`;
  };

  S.foot = function (text) {
    return `<div class="safety-strip">
      <span>${esc(text)} <button type="button" data-action="crisis">Crisis support</button></span>
      <span class="tiny" style="letter-spacing:.02em">Demo · data stays in this browser</span>
    </div>`;
  };

  /* =========================================================
     Listener Mode
     ========================================================= */
  const listenerPreview = () => {
    if (me().isListener) return "";
    return `<div class="demo-strip" style="margin-top:14px">
      <span class="badge">Preview</span>
      <span>You’re viewing the Listener workspace demo. Apply from your profile to make it yours.</span>
      <a class="text-btn" href="#/profile">Open profile</a>
    </div>`;
  };

  const twoFaNote = () => {
    if (!me().isListener || me().twoFA) return "";
    return `<div style="margin:14px var(--gutter) 0">${ui.notice(
      "warn",
      "<strong>2FA is required for Listener accounts.</strong> Your workspace stays available in this demo, but approval is conditional on enabling it in Security."
    )}</div>`;
  };

  const availabilityControl = (w) => {
    const opts = [
      ["online", "Online", "Take calls"],
      ["away", "Away", "Only chats"],
      ["offline", "Offline", "Hidden"],
    ];
    return `<div class="chips" role="group" aria-label="Your availability">
      ${opts
        .map(
          ([value, label, sub]) =>
            `<button class="chip" type="button" data-action="lm-avail" data-value="${value}" aria-pressed="${w.availability === value}" title="${sub}">${ui.statusDot(value === "online" ? "online" : value === "away" ? "busy" : "offline")} ${label}</button>`
        )
        .join("")}
    </div>`;
  };

  const availabilityBadge = (w) =>
    w.availability === "online"
      ? ui.badge("Online", "badge-ok")
      : w.availability === "away"
      ? ui.badge("Away", "badge-warn")
      : ui.badge("Offline");

  const inboxItemHtml = (item, compact) => {
    const isCall = item.kind === "call";
    return `<div class="queue-item">
      <div class="queue-head">
        <button class="person-name" type="button" data-action="open-user" data-user="${esc(item.from)}">${esc(item.from)}</button>
        ${isCall ? ui.badge("Call request", "badge-brand") : ui.badge("Chat", "badge-ok")}
        <span class="dot"></span><span class="meta">${ui.timeAgo(item.at)}</span>
      </div>
      <p class="small subtle" style="margin-top:5px">${esc(item.note)}</p>
      <div class="queue-actions">
        ${
          isCall
            ? `<button class="btn btn-primary btn-sm" type="button" data-action="lm-take-call" data-id="${esc(item.id)}">Accept call</button>
               <button class="btn btn-outline btn-sm" type="button" data-action="lm-decline" data-id="${esc(item.id)}">Decline</button>`
            : `<button class="btn btn-primary btn-sm" type="button" data-action="lm-chat" data-id="${esc(item.id)}">Open chat</button>
               <button class="btn btn-outline btn-sm" type="button" data-action="lm-decline" data-id="${esc(item.id)}">Not now</button>`
        }
      </div>
      ${isCall && !compact ? `<p class="field-hint" style="margin-top:7px">${ui.icon("clock", 11)} Ring expires in about ${Math.max(1, Math.round((Number(item.secondsLeft) || 30) / 10)) * 10}s. Declining is always free.</p>` : ""}
    </div>`;
  };

  S.listener = function (tab) {
    const w = st().listenerWorkspace;
    const render = {
      overview: S.listenerOverview,
      inbox: S.listenerInbox,
      minutes: S.listenerMinutes,
      payouts: S.listenerPayouts,
    }[tab] || S.listenerOverview;
    return `<div class="surface-body page-fade">
      ${listenerPreview()}
      ${twoFaNote()}
      ${render(w)}
      ${S.foot("You are not alone. Peer support is not emergency care.")}
    </div>`;
  };

  S.listenerOverview = function (w) {
    const unpaid = amount(w.unpaidSeconds, w.rate);
    const items = w.inbox || [];
    return `<div class="metrics">
        <div class="metric"><div class="m-label">Unpaid earnings</div><div class="m-val">${bdt(unpaid)}</div><div class="m-delta">${Math.round(w.unpaidSeconds / 60)} billed min</div></div>
        <div class="metric"><div class="m-label">Today</div><div class="m-val">${dur(w.todaySeconds)}</div><div class="m-delta">${w.todayCalls} calls taken</div></div>
        <div class="metric"><div class="m-label">Rating</div><div class="m-val">${w.rating}</div><div class="m-delta">anonymous feedback</div></div>
        <div class="metric"><div class="m-label">Availability</div><div class="m-val" style="font-size:17px">${esc(w.availability)}</div><div class="m-delta">${w.availability === "online" ? "receiving calls" : "not taking calls"}</div></div>
      </div>

      <div class="surface-section">
        <div class="sec-head"><h2>Availability</h2>${availabilityBadge(w)}</div>
        <div class="panel-soft">
          <p class="panel-sub">You only receive calls while you’re online. Availability appears as a dot — never a name, photo or location.</p>
          <div class="mt-3">${availabilityControl(w)}</div>
          <p class="field-hint mt-2">Chat requests are free and can wait. Call requests ring for a short window, then expire.</p>
        </div>
      </div>

      <div class="surface-section">
        <div class="sec-head"><h2>Inbox</h2><a class="text-btn" href="#/listener-mode/inbox">Open inbox</a></div>
        ${
          items.length
            ? `<div class="admin-queue">${items.slice(0, 2).map((x) => inboxItemHtml(x, true)).join("")}</div>`
            : `<div class="empty"><b>Quiet right now</b><p>New requests appear here. You can stay offline without losing your place.</p></div>`
        }
      </div>

      <div class="surface-section">
        <div class="sec-head"><h2>Today</h2><span class="meta">resets at midnight</span></div>
        <div class="panel-soft">
          <div class="session-stat"><span>Talk time</span><b>${dur(w.todaySeconds)}</b></div>
          <div class="session-stat"><span>Calls taken</span><b>${w.todayCalls}</b></div>
          <div class="session-stat"><span>Earned today</span><b>${bdt(amount(w.todaySeconds, w.rate))}</b></div>
          <div class="session-stat"><span>Your rate</span><b>${bdt(w.rate)} / min</b></div>
        </div>
      </div>

      <div class="surface-section">
        <h2 style="font-size:14.5px;margin-bottom:8px">Billing that protects both sides</h2>
        ${ui.notice(
          "info",
          "Calls are metered per second. Under 15 seconds is free, a warning appears at 2 minutes, and the call ends automatically when the listener pool runs out. Declined calls cost nothing."
        )}
      </div>`;
  };

  S.listenerInbox = function (w) {
    const items = w.inbox || [];
    return `<div class="surface-section" style="margin-top:16px">
        <div class="sec-head"><h2>Requests</h2><span class="count">${items.length} waiting</span></div>
        <div class="panel-soft mb-3" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
          <div><div class="kicker" style="font-size:9.5px">Availability</div><div class="strong" style="font-size:14px">${esc(w.availability[0].toUpperCase() + w.availability.slice(1))}</div></div>
          ${availabilityControl(w)}
        </div>
        ${
          items.length
            ? `<div class="admin-queue">${items.map((x) => inboxItemHtml(x)).join("")}</div>`
            : `<div class="empty"><b>No requests right now</b><p>You’re all caught up. New calls and chats will appear here.</p></div>`
        }
      </div>
      <div class="surface-section">
        ${ui.notice(
          "info",
          "<strong>You can always say no.</strong> Declining has no penalty. If someone raises immediate danger, open crisis resources and stay with them until help is reached."
        )}
      </div>`;
  };

  S.listenerMinutes = function (w) {
    const unpaid = amount(w.unpaidSeconds, w.rate);
    const threshold = 100;
    const ready = unpaid >= threshold;
    return `<div class="surface-section" style="margin-top:16px">
        <div class="sec-head"><h2>Billed minutes</h2><span class="meta">per second</span></div>
        <div class="panel-soft">
          <div class="spread">
            <div><div class="kicker">Unpaid</div><div style="font-size:29px;font-weight:780;letter-spacing:-.035em;line-height:1.1">${bdt(unpaid)}</div><div class="field-hint">${mins(w.unpaidSeconds)} minutes · ${bdt(w.rate)} / min</div></div>
            <a class="btn btn-primary btn-sm" href="#/listener-mode/payouts">Payouts</a>
          </div>
          <div class="mt-3">
            <div class="spread" style="font-size:11px;color:var(--ink-3)"><span>${ready ? "Ready to request" : "Minimum " + bdt(threshold)}</span><span>${Math.min(100, Math.round((unpaid / threshold) * 100))}%</span></div>
            <div class="status-steps" style="margin-top:6px" aria-hidden="true">
              ${[1, 2, 3].map((i) => `<span class="${unpaid >= (threshold / 3) * i ? "done" : ""}"></span>`).join("")}
            </div>
          </div>
        </div>

        <div class="panel-soft mt-3">
          <div class="session-stat"><span>Today’s talk time</span><b>${dur(w.todaySeconds)}</b></div>
          <div class="session-stat"><span>Today’s earnings</span><b>${bdt(amount(w.todaySeconds, w.rate))}</b></div>
          <div class="session-stat"><span>Minimum free window</span><b>15 seconds</b></div>
          <div class="session-stat"><span>Warning</span><b>2 minutes left</b></div>
        </div>
      </div>

      <div class="surface-section">
        <h2 style="font-size:14.5px;margin-bottom:8px">How metering works</h2>
        <dl class="detail-list">
          <div class="detail-row"><dt>Billing unit</dt><dd>Every second of connected call time. Rejected or failed calls cost nothing.</dd></div>
          <div class="detail-row"><dt>Short calls</dt><dd>Under 15 seconds is free. This covers wrong numbers and quick check-ins.</dd></div>
          <div class="detail-row"><dt>Warning</dt><dd>Both sides see a warning at 2 minutes, then the call ends when the pool reaches zero.</dd></div>
          <div class="detail-row"><dt>Rate</dt><dd>${bdt(w.rate)} per minute for Listener calls. Healer and therapy pricing is separate.</dd></div>
        </dl>
      </div>`;
  };

  S.listenerPayouts = function (w) {
    const unpaid = amount(w.unpaidSeconds, w.rate);
    const threshold = 100;
    const ready = unpaid >= threshold;
    return `<div class="surface-section" style="margin-top:16px">
        <div class="balance-card" style="margin:0">
          ${ui.ring(unpaid, Math.max(threshold, unpaid), bdt(unpaid), "unpaid")}
          <div class="balance-main">
            <h3>Payout balance</h3>
            <p>${mins(w.unpaidSeconds)} billed minutes · ${bdt(w.rate)}/min</p>
            <div class="balance-actions">
              <button class="btn btn-primary btn-sm" type="button" data-action="lm-request-payout" ${ready ? "" : 'aria-disabled="true"'}>Request payout</button>
              <button class="btn btn-outline btn-sm" type="button" data-action="lm-rules">How payouts work</button>
            </div>
            ${ready ? "" : `<p class="field-hint mt-2">Minimum payout is ${bdt(threshold)}. Keep listening — or save minutes for later.</p>`}
          </div>
        </div>
      </div>

      <div class="surface-section">
        <div class="sec-head"><h2>Payout history</h2><span class="count">${w.payouts.length}</span></div>
        ${
          w.payouts.length
            ? `<div class="table-wrap"><table class="tbl">
                <thead><tr><th>Payout</th><th>Date</th><th>Minutes</th><th>Amount</th><th>Method</th><th></th></tr></thead>
                <tbody>${w.payouts
                  .map(
                    (p) => `<tr>
                      <td class="name">${esc(p.id)}</td>
                      <td>${day(p.at)}</td>
                      <td class="num">${mins(p.seconds)}</td>
                      <td class="num">${bdt(p.amount)}</td>
                      <td>${esc(p.method || "bKash")}</td>
                      <td><button class="text-btn" type="button" data-action="lm-payout" data-id="${esc(p.id)}">Receipt</button></td>
                    </tr>`
                  )
                  .join("")}</tbody>
              </table></div>`
            : `<div class="empty"><b>No payouts yet</b><p>Your first payout will appear here with its gateway reference.</p></div>`
        }
      </div>

      <div class="surface-section">
        ${ui.notice(
          "info",
          "<strong>Payouts are reviewed and paid by Admin.</strong> Flagged calls are checked first; nothing is deducted automatically. 2FA is required before money moves."
        )}
      </div>`;
  };

  /* ---- listener interactions ---- */
  S.listenerChat = function (itemId) {
    const w = st().listenerWorkspace;
    const item = (w.inbox || []).find((x) => x.id === itemId);
    if (!item) { ui.toast("That request is no longer available."); return; }
    const ctrl = ui.openSheet({
      title: item.from,
      sub: "Anonymous chat · free · demo",
      tall: true,
      body: `<div class="chat-body" data-chat>
          <div class="msg them">${esc(item.note.replace(/[“”"]/g, ""))}</div>
          <div class="msg them">I saw you’re online. No rush — I just needed to say it out loud.</div>
          <div class="msg-time">Anonymous · now</div>
        </div>
        <div data-chat-crisis></div>`,
      foot: `<div class="chat-input-row" style="width:100%">
          <label class="sr-only" for="lm-chat-input">Reply</label>
          <input id="lm-chat-input" class="input" maxlength="500" placeholder="Reply as yourself — no advice unless they ask.">
          <button class="btn btn-primary" type="button" data-send>Send</button>
        </div>`,
      onMount: (c) => {
        const body = pick(c.body, "[data-chat]");
        const input = pick(c.body, "#lm-chat-input");
        const send = () => {
          const text = input.value.trim();
          if (!text) { input.focus(); return; }
          const meEl = document.createElement("div");
          meEl.className = "msg me";
          meEl.textContent = text;
          body.appendChild(meEl);
          const timeEl = document.createElement("div");
          timeEl.className = "msg-time";
          timeEl.style.textAlign = "right";
          timeEl.textContent = "You · now";
          body.appendChild(timeEl);
          input.value = "";
          body.scrollTop = body.scrollHeight;
          if (A.flows && A.flows.hasCrisisLanguage && A.flows.hasCrisisLanguage(text)) {
            const host = pick(c.body, "[data-chat-crisis]");
            host.innerHTML = `<div class="notice notice-danger mt-2">${ui.icon("alert", 16)}<div><strong>That sounds heavy.</strong> Stay with them, acknowledge what they said, and open crisis resources together. <button class="inline-link" type="button" data-crisis-open style="font-size:inherit">Crisis resources</button></div></div>`;
            host.querySelector("[data-crisis-open]").addEventListener("click", () => A.flows.crisis());
          }
          ui.toast("Reply sent. This demo doesn’t store chat messages.");
          input.focus();
        };
        pick(c.foot, "[data-send]").addEventListener("click", send);
        input.addEventListener("keydown", (e) => {
          if (e.key === "Enter") { e.preventDefault(); send(); }
        });
        input.focus();
      },
    });
    if (!ctrl) return;
  };

  S.listenerCall = function (itemId) {
    const w = st().listenerWorkspace;
    const item = (w.inbox || []).find((x) => x.id === itemId);
    if (!item) { ui.toast("That call request has expired."); return; }
    if (w.availability !== "online") { ui.toast("Go online first — you’re currently " + w.availability + "."); return; }
    let billed = 0;
    let timer = null;
    let muted = false;
    let finished = false;
    const ctrl = ui.openSheet({
      title: "Call connected",
      sub: item.from + " · anonymous · per-second billing",
      dismissible: false,
      body: `<div class="center-block" style="padding-top:8px">
          <div class="call-avatar-ring pulse">${ui.icon("mic", 26)}</div>
          <div class="call-clock" data-clock>0:00</div>
          <div class="call-sub">Billed time · demo runs at 10× speed</div>
        </div>
        <div class="call-meter">
          <div class="meter-row"><span>Rate</span><b>${bdt(w.rate)} / min</b></div>
          <div class="meter-row"><span>Free window</span><b>first 15s</b></div>
          <div class="meter-row"><span>Earned so far</span><b data-earn>${bdt(0)}</b></div>
        </div>
        <p class="timer-warn" data-warn></p>
        <div class="notice mt-2">${ui.icon("shield", 16)}<div>You’re the listener here. No diagnosis, no promises, and no off-platform contact. <button class="inline-link" type="button" data-crisis-now style="font-size:inherit">Crisis protocol</button></div></div>`,
      foot: `<button class="btn btn-outline" type="button" data-mute>Mute</button><button class="btn btn-danger" type="button" data-end>End call</button>`,
      onClose: () => clearInterval(timer),
      onMount: (c) => {
        const clock = pick(c.body, "[data-clock]");
        const earn = pick(c.body, "[data-earn]");
        const warn = pick(c.body, "[data-warn]");
        const mute = pick(c.foot, "[data-mute]");
        timer = setInterval(() => {
          billed += 6;
          clock.textContent = ui.clock(billed);
          earn.textContent = bdt(billed >= 15 ? amount(billed, w.rate) : 0);
          if (billed >= 120) warn.textContent = "2-minute warning · the pool will end the call automatically";
        }, 1000);
        mute.addEventListener("click", () => {
          muted = !muted;
          mute.textContent = muted ? "Unmute" : "Mute";
          mute.setAttribute("aria-pressed", String(muted));
        });
        pick(c.body, "[data-crisis-now]").addEventListener("click", () => A.flows.crisis());
        const finish = () => {
          if (finished) return;
          finished = true;
          clearInterval(timer);
          const index = w.inbox.findIndex((x) => x.id === item.id);
          const seconds = billed;
          const paid = seconds >= 15 ? amount(seconds, w.rate) : 0;
          w.inbox = w.inbox.filter((x) => x.id !== item.id);
          w.todayCalls += 1;
          w.todaySeconds += seconds;
          w.unpaidSeconds += seconds;
          ctrl.close();
          after();
          ui.toast(
            seconds < 15
              ? "Call ended under 15 seconds — free. No charge to either side."
              : `Call ended · ${dur(seconds)} · +${bdt(paid)} added to your balance.`,
            {
              action: {
                label: "Undo",
                fn: () => {
                  if (index >= 0) w.inbox.splice(index, 0, item);
                  w.todayCalls = Math.max(0, w.todayCalls - 1);
                  w.todaySeconds = Math.max(0, w.todaySeconds - seconds);
                  w.unpaidSeconds = Math.max(0, w.unpaidSeconds - seconds);
                  after();
                },
              },
            }
          );
        };
        pick(c.foot, "[data-end]").addEventListener("click", finish);
      },
    });
    if (!ctrl) return;
  };

  S.listenerRequestPayout = function () {
    const w = st().listenerWorkspace;
    const unpaid = amount(w.unpaidSeconds, w.rate);
    if (unpaid < 100) {
      ui.toast("Minimum payout is " + bdt(100) + ". You’re at " + bdt(unpaid) + ".");
      return;
    }
    const ctrl = sheet({
      title: "Request payout",
      sub: bdt(unpaid) + " · " + mins(w.unpaidSeconds) + " billed minutes",
      body: `<div class="review-box">
          <div class="rb-line"><span>Unpaid balance</span><b>${bdt(unpaid)}</b></div>
          <div class="rb-line"><span>Billed minutes</span><b>${mins(w.unpaidSeconds)}</b></div>
          <div class="rb-line"><span>Rate</span><b>${bdt(w.rate)} / min</b></div>
          <div class="rb-line"><span>Processing</span><b>1–2 working days after review</b></div>
        </div>
        <div class="field"><label for="lm-method">Send to</label>
          <select id="lm-method" class="select"><option>bKash</option><option>Nagad</option><option>Rocket</option></select>
        </div>
        ${ui.notice("info", "<strong>No instant deduction.</strong> Your balance is reserved while Admin reviews, then paid to the method you choose.")}`,
      foot: `<button class="btn btn-outline" type="button" data-close>Cancel</button><button class="btn btn-primary" type="button" data-request>Request ${bdt(unpaid)}</button>`,
      mount: (c) => {
        pick(c.foot, "[data-request]").addEventListener("click", () => {
          const method = pick(c.body, "#lm-method").value;
          const id = "PO-" + Math.floor(120 + Math.random() * 80);
          const entry = { id, at: Date.now(), seconds: w.unpaidSeconds, rate: w.rate, amount: unpaid, method, ref: "Pending review" };
          const queue = { id, who: me().username, tier: "Listener", seconds: w.unpaidSeconds, rate: w.rate, flags: 0, status: "requested" };
          const seconds = w.unpaidSeconds;
          w.payouts.unshift(entry);
          w.unpaidSeconds = 0;
          st().admin.payouts.unshift(queue);
          d.save();
          c.close();
          after();
          ui.toast(`Payout requested · ${bdt(unpaid)} to ${method}.`, {
            action: {
              label: "Undo",
              fn: () => {
                w.payouts = w.payouts.filter((x) => x.id !== id);
                w.unpaidSeconds = seconds;
                st().admin.payouts = st().admin.payouts.filter((x) => x.id !== id);
                after();
              },
            },
          });
        });
      },
    });
    if (!ctrl) return;
  };

  S.listenerPayoutReceipt = function (id) {
    const p = st().listenerWorkspace.payouts.find((x) => x.id === id);
    if (!p) return;
    sheet({
      title: "Payout " + p.id,
      sub: day(p.at) + " · " + bdt(p.amount),
      body: `<div class="review-box">
          <div class="rb-line"><span>Amount</span><b>${bdt(p.amount)}</b></div>
          <div class="rb-line"><span>Billed minutes</span><b>${mins(p.seconds)}</b></div>
          <div class="rb-line"><span>Rate</span><b>${bdt(p.rate)} / min</b></div>
          <div class="rb-line"><span>Method</span><b>${esc(p.method || "bKash")}</b></div>
          <div class="rb-line"><span>Reference</span><b>${esc(p.ref || "—")}</b></div>
        </div>
        ${ui.notice("info", "Keep this receipt. Payouts are sent by Admin after review; flagged calls are checked before payment.")}`,
      foot: `<button class="btn btn-outline" type="button" data-close>Close</button><button class="btn btn-primary" type="button" data-download>Download</button>`,
      mount: (c) => pick(c.foot, "[data-download]").addEventListener("click", () => A.flows.downloadJSON("anonimosxd-payout-" + p.id + ".json", p)),
    });
  };

  S.listenerRules = function () {
    sheet({
      title: "Payout rules",
      sub: "Clear, slow, and reversible",
      body: `<dl class="detail-list">
          <div class="detail-row"><dt>Minimum</dt><dd>${bdt(100)} in unpaid earnings. Minutes stay in your balance until you request a payout.</dd></div>
          <div class="detail-row"><dt>Review</dt><dd>Admin checks flagged calls and 2FA status. You’re told if anything needs a reply.</dd></div>
          <div class="detail-row"><dt>Methods</dt><dd>bKash, Nagad or Rocket. Bank transfer is available for larger balances.</dd></div>
          <div class="detail-row"><dt>Errors</dt><dd>If a payout fails, the balance returns automatically. Nothing is silently lost.</dd></div>
          <div class="detail-row"><dt>Disputes</dt><dd>Open a support case from the receipt. Escrow is never touched while a review is open.</dd></div>
        </dl>
        ${ui.notice("info", "Aura Points are separate. They buy Listener packs and campaigns and can’t be cashed out.")}`,
    });
  };

  S.setAvailability = function (value) {
    const w = st().listenerWorkspace;
    w.availability = value;
    after();
    ui.toast(
      value === "online"
        ? "You’re online. Call requests can ring now."
        : value === "away"
        ? "Away. Chat requests can wait; calls are paused."
        : "Offline. You won’t receive new requests.",
      {
        action: {
          label: "Undo",
          fn: () => {
            w.availability = value === "online" ? "offline" : "online";
            after();
          },
        },
      }
    );
  };

  S.declineListenerRequest = function (id) {
    const w = st().listenerWorkspace;
    const index = w.inbox.findIndex((x) => x.id === id);
    if (index < 0) return;
    const item = w.inbox[index];
    w.inbox.splice(index, 1);
    after();
    ui.toast("Declined. No penalty, and they’re told gently.", {
      action: { label: "Undo", fn: () => { w.inbox.splice(index, 0, item); after(); } },
    });
  };

  /* =========================================================
     Therapist Portal
     ========================================================= */
  const currentTherapist = () => {
    let t = d.therapist(st().ui.therapistId);
    if (!t) {
      t = st().therapists[0];
      if (t) st().ui.therapistId = t.id;
    }
    return t;
  };

  const portalPicker = () => {
    const t = currentTherapist();
    return `<div class="demo-strip" style="margin-top:14px">
      <span class="badge">Demo portal</span>
      <label class="row" style="gap:6px;font-size:11px">Signed in as
        <select class="select" data-input="portal-therapist" aria-label="Choose demo therapist" style="width:auto;min-height:32px;font-size:11.5px;padding:5px 30px 5px 10px">
          ${st().therapists.map((x) => `<option value="${esc(x.id)}" ${x.id === t.id ? "selected" : ""}>${esc(x.name)}</option>`).join("")}
        </select>
      </label>
      <span class="meta">Only this therapist’s hires are decrypted for the session.</span>
    </div>`;
  };

  const therapistHires = (t) => st().hires.filter((h) => h.therapistId === t.id);
  const hireBadge = (h) =>
    h.status === "accepted"
      ? ui.badge("Confirmed", "badge-ok")
      : h.status === "completed"
      ? ui.badge("Completed", "badge")
      : h.status === "paid_pending_acceptance"
      ? ui.badge("Awaiting you", "badge-warn")
      : h.status === "declined"
      ? ui.badge("Declined", "badge-danger")
      : ui.badge("Refunded");

  S.therapist = function (tab) {
    const t = currentTherapist();
    if (!t) {
      return `<div class="surface-body">${ui.empty("No therapist profile", "Create a therapist account from the Admin Panel demo first.")}</div>`;
    }
    const render = {
      requests: S.therapistRequests,
      sessions: S.therapistSessions,
      earnings: S.therapistEarnings,
      profile: S.therapistProfile,
    }[tab] || S.therapistRequests;
    return `<div class="surface-body page-fade">
      ${portalPicker()}
      ${render(t)}
      ${S.foot("Therapy is not an emergency service. Call 999 if there is immediate danger.")}
    </div>`;
  };

  S.therapistRequests = function (t) {
    const hires = therapistHires(t);
    const pending = hires.filter((h) => h.status === "paid_pending_acceptance");
    const confirmed = hires.filter((h) => h.status === "accepted");
    const earnings = st().admin.therapistEarnings.find((e) => e.therapistId === t.id);
    return `<div class="metrics">
        <div class="metric"><div class="m-label">Awaiting you</div><div class="m-val">${pending.length}</div><div class="m-delta">48h to respond</div></div>
        <div class="metric"><div class="m-label">Confirmed</div><div class="m-val">${confirmed.length}</div><div class="m-delta">escrow held</div></div>
        <div class="metric"><div class="m-label">Net earnings</div><div class="m-val" style="font-size:19px">${bdt(earnings ? earnings.net : 0)}</div><div class="m-delta">after ${st().admin.platformFeePct}% platform fee</div></div>
        <div class="metric"><div class="m-label">Rating</div><div class="m-val">${t.rating || "—"}</div><div class="m-delta">${t.reviewsCount} reviews</div></div>
      </div>

      <div class="surface-section">
        <div class="sec-head"><h2>New requests</h2><span class="count">${pending.length}</span></div>
        ${
          pending.length
            ? `<div class="admin-queue">${pending
                .map(
                  (h) => `<div class="queue-item">
                    <div class="queue-head">
                      <button class="person-name" type="button" data-action="open-user" data-user="${esc(h.username)}">${esc(h.username)}</button>
                      ${hireBadge(h)}<span class="dot"></span><span class="meta">${ui.timeAgo(h.createdAt)}</span>
                    </div>
                    <p class="small subtle" style="margin-top:5px">${esc(h.slot || "Therapist will suggest")} · ${ui.money(h.fee)} held in escrow · ${left(h.timeoutAt)}</p>
                    <div class="queue-actions">
                      <button class="btn btn-primary btn-sm" type="button" data-action="tp-open" data-id="${esc(h.id)}">Review request</button>
                    </div>
                  </div>`
                )
                .join("")}</div>`
            : `<div class="empty"><b>No new requests</b><p>Paid hire requests appear here. Escrow protects both of you until a session is completed.</p></div>`
        }
      </div>

      <div class="surface-section">
        <div class="sec-head"><h2>Next sessions</h2><a class="text-btn" href="#/therapist-portal/sessions">All sessions</a></div>
        ${
          confirmed.length
            ? `<div class="admin-queue">${confirmed
                .slice(0, 3)
                .map(
                  (h) => `<div class="queue-item">
                    <div class="queue-head"><strong style="font-size:13px">${esc(h.slot || "Slot to confirm")}</strong>${hireBadge(h)}</div>
                    <p class="small subtle" style="margin-top:4px">${esc(h.username)} · ${ui.money(h.fee)} in escrow</p>
                    <div class="queue-actions"><button class="btn btn-outline btn-sm" type="button" data-action="tp-open" data-id="${esc(h.id)}">Open session</button></div>
                  </div>`
                )
                .join("")}</div>`
            : `<div class="empty" style="padding:18px 0"><p>No confirmed sessions yet. Accept a request to schedule one.</p></div>`
        }
      </div>

      <div class="surface-section">
        ${ui.notice(
          "info",
          "<strong>What you can see.</strong> Contact details and intake answers are decrypted only for you and the client. Admin can see that a hire exists and its escrow state — never these answers. Session notes stay with you."
        )}
      </div>`;
  };

  S.therapistSessions = function (t) {
    const hires = therapistHires(t);
    const order = { accepted: 0, completed: 1, paid_pending_acceptance: 2, declined: 3, refunded: 4, expired: 4 };
    const list = [...hires].sort((a, b) => (order[a.status] ?? 9) - (order[b.status] ?? 9) || b.createdAt - a.createdAt);
    return `<div class="surface-section" style="margin-top:16px">
        <div class="sec-head"><h2>Sessions</h2><span class="count">${list.length}</span></div>
        ${
          list.length
            ? `<div class="table-wrap"><table class="tbl">
                <thead><tr><th>Hire</th><th>Client</th><th>Slot</th><th>Fee</th><th>Escrow</th><th>Status</th><th></th></tr></thead>
                <tbody>${list
                  .map(
                    (h) => `<tr>
                      <td class="name">${esc(h.id)}</td>
                      <td>${esc(h.username)}</td>
                      <td>${esc(h.slot || "—")}</td>
                      <td class="num">${ui.money(h.fee)}</td>
                      <td>${esc(h.escrow)}</td>
                      <td>${hireBadge(h)}</td>
                      <td><button class="text-btn" type="button" data-action="tp-open" data-id="${esc(h.id)}">Open</button></td>
                    </tr>`
                  )
                  .join("")}</tbody>
              </table>
              <div class="table-note">Session notes are never visible to Admin. Escrow releases only when you mark the session complete.</div>
            </div>`
            : `<div class="empty"><b>No sessions yet</b><p>Accepted hire requests become sessions here.</p></div>`
        }
      </div>

      <div class="surface-section">
        <h2 style="font-size:14.5px;margin-bottom:8px">Session boundaries</h2>
        <dl class="detail-list">
          <div class="detail-row"><dt>Slots</dt><dd>Confirm a time inside the request. The client is notified immediately.</dd></div>
          <div class="detail-row"><dt>Escrow</dt><dd>Held after payment. Released to you when the session is marked complete.</dd></div>
          <div class="detail-row"><dt>No-shows</dt><dd>Open a support case from the session. Admin reviews the escrow state without reading clinical notes.</dd></div>
          <div class="detail-row"><dt>Records</dt><dd>You keep clinical records outside this platform. AnonimosXD never asks for session notes.</dd></div>
        </dl>
      </div>`;
  };

  S.therapistEarnings = function (t) {
    const hires = therapistHires(t);
    const e = st().admin.therapistEarnings.find((x) => x.therapistId === t.id);
    const gross = e ? e.gross : hires.filter((h) => ["accepted", "completed"].includes(h.status)).reduce((n, h) => n + h.fee, 0);
    const fee = e ? e.fee : Math.round((gross * st().admin.platformFeePct) / 100);
    const net = e ? e.net : gross - fee;
    const status = e ? e.status : "unpaid";
    const history = st().admin.therapistPayoutHistory.filter((p) => p.name === t.name);
    return `<div class="metrics">
        <div class="metric"><div class="m-label">Gross</div><div class="m-val" style="font-size:19px">${ui.money(gross)}</div><div class="m-delta">session fees</div></div>
        <div class="metric"><div class="m-label">Platform fee</div><div class="m-val" style="font-size:19px">${ui.money(fee)}</div><div class="m-delta">${st().admin.platformFeePct}%</div></div>
        <div class="metric"><div class="m-label">Net</div><div class="m-val" style="font-size:19px">${ui.money(net)}</div><div class="m-delta">${status === "paid" ? "paid" : status === "requested" ? "payout requested" : "available"}</div></div>
      </div>

      <div class="surface-section">
        <div class="sec-head"><h2>Balance</h2>${ui.badge(status === "paid" ? "Paid" : status === "requested" ? "Requested" : "Unpaid", status === "paid" ? "badge-ok" : "badge-warn")}</div>
        <div class="panel-soft">
          <div class="spread">
            <div><div class="kicker">Net available</div><div style="font-size:27px;font-weight:780;letter-spacing:-.03em">${ui.money(net)}</div><div class="field-hint">Released sessions minus the platform fee</div></div>
            <button class="btn btn-primary btn-sm" type="button" data-action="tp-request-payout" ${status === "unpaid" && net > 0 ? "" : 'aria-disabled="true"'}>Request payout</button>
          </div>
          <p class="field-hint mt-2">Payouts are sent by Admin to your bank or mobile wallet. 2FA is required to change payout details.</p>
        </div>
      </div>

      <div class="surface-section">
        <div class="sec-head"><h2>Earnings by hire</h2><span class="count">${hires.length}</span></div>
        ${
          hires.length
            ? `<div class="table-wrap"><table class="tbl">
                <thead><tr><th>Hire</th><th>Client</th><th>Fee</th><th>Platform</th><th>Net</th><th>Status</th></tr></thead>
                <tbody>${hires
                  .map(
                    (h) => `<tr>
                      <td class="name">${esc(h.id)}</td>
                      <td>${esc(h.username)}</td>
                      <td class="num">${ui.money(h.fee)}</td>
                      <td class="num">${ui.money(h.platformFee)}</td>
                      <td class="num">${ui.money(h.fee - h.platformFee)}</td>
                      <td>${hireBadge(h)}</td>
                    </tr>`
                  )
                  .join("")}</tbody>
              </table>
              <div class="table-note">Fees are withheld from each session, not billed later. Refunds reverse both sides.</div>
            </div>`
            : `<div class="empty" style="padding:18px 0"><p>No earnings yet.</p></div>`
        }
      </div>

      <div class="surface-section">
        <div class="sec-head"><h2>Payout history</h2><span class="count">${history.length}</span></div>
        ${
          history.length
            ? `<div class="admin-queue">${history
                .map(
                  (p) => `<div class="queue-item">
                    <div class="queue-head"><strong style="font-size:13px">${ui.money(p.amount)}</strong>${ui.badge("Paid", "badge-ok")}<span class="dot"></span><span class="meta">${day(p.at)}</span></div>
                    <p class="small subtle" style="margin-top:4px">${esc(p.method)} · ${esc(p.ref)}</p>
                  </div>`
                )
                .join("")}</div>`
            : `<div class="empty" style="padding:18px 0"><p>No payouts yet.</p></div>`
        }
      </div>`;
  };

  S.therapistProfile = function (t) {
    return `<div class="surface-section" style="margin-top:16px">
        <div class="sec-head"><h2>Public profile</h2>${t.verified ? ui.badge("Verified", "badge-ok") : ui.badge("Verification pending", "badge-warn")}</div>
        <div class="panel-soft">
          <div class="profile-name-line">
            <div class="strong" style="font-size:20px;letter-spacing:-.025em">${esc(t.name)}</div>
            <span class="meta">${esc(t.reg)}</span>
          </div>
          <div class="degrees">${esc(t.degrees)}</div>
          <div class="therapist-meta"><span>${esc(t.specialty)}</span><span class="dot"></span><span>${esc(t.city)}</span></div>
          <div class="flow-actions mt-3">
            <button class="btn btn-outline btn-sm" type="button" data-action="tp-edit-profile">Edit profile</button>
            <a class="btn btn-ghost btn-sm" href="#/therapy/${esc(t.id)}">View public page</a>
          </div>
        </div>
      </div>

      <div class="surface-section">
        <h2 style="font-size:14.5px;margin-bottom:8px">Practice details</h2>
        <dl class="detail-list">
          <div class="detail-row"><dt>Session fee</dt><dd>${ui.money(t.fee)} · ${t.duration} minutes</dd></div>
          <div class="detail-row"><dt>Modes</dt><dd>${esc(t.modes.join(" · "))}</dd></div>
          <div class="detail-row"><dt>Languages</dt><dd>${esc(t.langs.join(" · "))}</dd></div>
          <div class="detail-row"><dt>Availability</dt><dd>${esc(t.available)}</dd></div>
          <div class="detail-row"><dt>Chamber</dt><dd>${esc(t.clinic)}</dd></div>
          <div class="detail-row"><dt>Professional email</dt><dd>${esc(t.email)}</dd></div>
        </dl>
      </div>

      <div class="surface-section">
        <h2 style="font-size:14.5px;margin-bottom:8px">About</h2>
        <p class="subtle" style="font-size:13.5px;line-height:1.6">${esc(t.bio)}</p>
        <div class="chips mt-2">${t.conditions.split(", ").map((c) => `<span class="chip">${esc(c)}</span>`).join("")}</div>
      </div>

      <div class="surface-section">
        ${ui.notice(
          "info",
          "<strong>Public means public.</strong> Clients see credentials, fee, modes and this bio. They never see your email or chamber address until they hire, and never your session notes."
        )}
      </div>`;
  };

  /* ---- therapist interactions ---- */
  S.therapistHire = function (id) {
    const hire = st().hires.find((h) => h.id === id);
    if (!hire) { ui.toast("Hire not found."); return; }
    const t = d.therapist(hire.therapistId) || { slots: [] };
    const intake = hire.intake || {};
    const contact = hire.contact || {};
    let slot = hire.slot || (t.slots && t.slots[0]) || "Therapist will suggest";

    const contactRows = contact.name
      ? `<div class="pref-list">
          <div class="pref-line"><span class="p-main"><span class="p-title">${esc(contact.name)}</span><span class="p-sub">${esc(contact.phone)}</span></span><span class="badge">Only you</span></div>
          ${contact.guardian ? `<div class="pref-line"><span class="p-main"><span class="p-title">Guardian</span><span class="p-sub">${esc(contact.guardian)}</span></span></div>` : ""}
        </div>`
      : `<p class="field-hint">Contact details are not attached to this demo hire.</p>`;

    const intakeRows = intake.concern
      ? `<div class="pref-list">
          <div class="pref-line"><span class="p-main"><span class="p-title">Concern</span><span class="p-sub">${esc(intake.concern)}</span></span></div>
          <div class="pref-line"><span class="p-main"><span class="p-title">Duration & impact</span><span class="p-sub">${esc(intake.duration || "—")} · ${esc(String(intake.impact || "—"))}/5</span></span></div>
          <div class="pref-line"><span class="p-main"><span class="p-title">Sleep</span><span class="p-sub">${esc(intake.sleep || "—")}</span></span></div>
          <div class="pref-line"><span class="p-main"><span class="p-title">Previous therapy</span><span class="p-sub">${esc(intake.previous || "—")}</span></span></div>
          <div class="pref-line"><span class="p-main"><span class="p-title">Medication</span><span class="p-sub">${esc(intake.meds || "—")}</span></span></div>
          <div class="pref-line"><span class="p-main"><span class="p-title">Session preference</span><span class="p-sub">${esc(intake.mode || hire.mode || "—")} · ${esc(intake.lang || "—")} · ${esc(intake.preferred || "no preference")}</span></span></div>
        </div>`
      : `<p class="field-hint">No intake answers are attached to this demo hire.</p>`;

    const safety = intake.safety === "yes" || hire.risk;
    const body = `<div class="review-box">
        <div class="rb-line"><span>Hire</span><b>${esc(hire.id)}</b></div>
        <div class="rb-line"><span>Client</span><b>${esc(hire.username)}</b></div>
        <div class="rb-line"><span>Fee</span><b>${ui.money(hire.fee)} · escrow ${esc(hire.escrow)}</b></div>
        <div class="rb-line"><span>Requested slot</span><b>${esc(hire.slot || "Therapist will suggest")}</b></div>
        <div class="rb-line"><span>Status</span><b>${esc(hire.status.replace(/_/g, " "))}</b></div>
        ${hire.status === "paid_pending_acceptance" ? `<div class="rb-line"><span>Response window</span><b>${left(hire.timeoutAt)}</b></div>` : ""}
      </div>
      ${safety ? ui.notice("danger", "<strong>Safety flag raised at intake.</strong> Confirm the client has support before proceeding. If there is immediate danger, call 999 and follow the crisis protocol.") : ""}
      ${
        hire.status === "paid_pending_acceptance"
          ? `<div class="field"><label>Confirm a slot</label><div class="chips" role="group" aria-label="Session slot">
              ${(t.slots || []).map((sl) => `<button class="chip" type="button" data-slot="${esc(sl)}" aria-pressed="${slot === sl}">${ui.icon("clock", 12)} ${esc(sl)}</button>`).join("")}
            </div><div class="field-hint">Choosing a slot notifies the client immediately.</div></div>`
          : ""
      }
      <div class="pref-block"><h3>Contact · decrypted for you</h3>${contactRows}</div>
      <div class="pref-block"><h3>Intake · encrypted for you and the client</h3>${intakeRows}</div>
      <div class="notice">${ui.icon("lock", 16)}<div><strong>Admin cannot read this screen.</strong> Contact, intake and any notes use therapy-scoped encryption keys. Admin sees only the hire ID, anonymous username, fee and escrow state.</div></div>`;

    let foot = `<button class="btn btn-outline" type="button" data-close>Close</button>`;
    if (hire.status === "paid_pending_acceptance") {
      foot = `<button class="btn btn-outline" type="button" data-decline>Decline & refund</button><button class="btn btn-primary" type="button" data-accept>Accept session</button>`;
    } else if (hire.status === "accepted") {
      foot = `<button class="btn btn-outline" type="button" data-close>Close</button><button class="btn btn-primary" type="button" data-complete>Mark session complete</button>`;
    }

    const ctrl = sheet({
      title: "Hire " + hire.id,
      sub: t.name + " · " + hireBadge(hire).replace(/<[^>]+>/g, "").trim(),
      body,
      foot,
      mount: (c) => {
        c.body.querySelectorAll("[data-slot]").forEach((b) =>
          b.addEventListener("click", () => {
            slot = b.dataset.slot;
            c.body.querySelectorAll("[data-slot]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          })
        );
        const accept = pick(c.foot, "[data-accept]");
        if (accept) {
          accept.addEventListener("click", () => {
            const before = { status: hire.status, slot: hire.slot, acceptedAt: hire.acceptedAt };
            hire.status = "accepted";
            hire.slot = slot;
            hire.acceptedAt = Date.now();
            c.close();
            after();
            ui.toast(`Accepted · ${slot}. ${ui.money(hire.fee)} stays in escrow until completion.`, {
              action: {
                label: "Undo",
                fn: () => { hire.status = before.status; hire.slot = before.slot; hire.acceptedAt = before.acceptedAt; after(); },
              },
            });
          });
        }
        const decline = pick(c.foot, "[data-decline]");
        if (decline) {
          decline.addEventListener("click", () => {
            const before = { status: hire.status, escrow: hire.escrow };
            const wasMine = hire.username === me().username;
            let tx = null;
            hire.status = "declined";
            hire.escrow = "refunded";
            if (wasMine) {
              me().bdt += hire.fee;
              tx = { id: ui.id("wt"), label: "Therapy refund · " + hire.id, amount: 0, at: Date.now(), meta: hire.therapistName + " · refunded" };
              st().walletTx.unshift(tx);
            }
            c.close();
            after();
            ui.toast(`Declined. ${ui.money(hire.fee)} refunded in full.`, {
              action: {
                label: "Undo",
                fn: () => {
                  hire.status = before.status;
                  hire.escrow = before.escrow;
                  if (tx) {
                    st().walletTx = st().walletTx.filter((x) => x.id !== tx.id);
                    me().bdt = Math.max(0, me().bdt - hire.fee);
                  }
                  after();
                },
              },
            });
          });
        }
        const complete = pick(c.foot, "[data-complete]");
        if (complete) {
          complete.addEventListener("click", () => {
            const before = { status: hire.status, escrow: hire.escrow, completedAt: hire.completedAt };
            hire.status = "completed";
            hire.escrow = "released";
            hire.completedAt = Date.now();
            c.close();
            after();
            ui.toast(`Session complete · ${ui.money(hire.fee - hire.platformFee)} net released.`, {
              action: {
                label: "Undo",
                fn: () => { hire.status = before.status; hire.escrow = before.escrow; hire.completedAt = before.completedAt; after(); },
              },
            });
          });
        }
      },
    });
    if (!ctrl) return;
  };

  S.therapistEditProfile = function () {
    const t = currentTherapist();
    if (!t) return;
    const before = { fee: t.fee, available: t.available, bio: t.bio, modes: [...t.modes] };
    const modes = new Set(t.modes);
    const ctrl = sheet({
      title: "Edit public profile",
      sub: "Changes are public immediately",
      body: `<div class="field"><label for="tp-fee">Session fee (BDT)</label><input id="tp-fee" class="input" inputmode="numeric" value="${t.fee}"><div class="field-hint">The Admin panel sees the fee and platform share, not your clinical notes.</div></div>
        <div class="field"><label for="tp-available">Availability</label><input id="tp-available" class="input" maxlength="40" value="${esc(t.available)}" placeholder="Today / This week"></div>
        <div class="field"><label>Session modes</label><div class="chips" role="group" aria-label="Session modes">
          ${["Online", "In-person"].map((m) => `<button class="chip" type="button" data-mode="${m}" aria-pressed="${modes.has(m)}">${m}</button>`).join("")}
        </div></div>
        <div class="field"><label for="tp-bio">About</label><textarea id="tp-bio" class="textarea" maxlength="420">${esc(t.bio)}</textarea></div>
        <div class="err" data-err></div>
        <div class="notice">${ui.icon("info", 16)}<div>Verification and registration number are changed only by Admin review.</div></div>`,
      foot: `<button class="btn btn-outline" type="button" data-close>Cancel</button><button class="btn btn-primary" type="button" data-save>Save changes</button>`,
      mount: (c) => {
        c.body.querySelectorAll("[data-mode]").forEach((b) =>
          b.addEventListener("click", () => {
            const m = b.dataset.mode;
            if (modes.has(m)) modes.delete(m); else modes.add(m);
            b.setAttribute("aria-pressed", String(modes.has(m)));
          })
        );
        pick(c.foot, "[data-save]").addEventListener("click", () => {
          const err = pick(c.body, "[data-err]");
          const fee = Number(pick(c.body, "#tp-fee").value);
          const available = pick(c.body, "#tp-available").value.trim();
          const bio = pick(c.body, "#tp-bio").value.trim();
          if (!fee || fee < 100) { err.textContent = "Set a fee of at least ৳100."; return; }
          if (!modes.size) { err.textContent = "Choose at least one session mode."; return; }
          if (!available) { err.textContent = "Add an availability label."; return; }
          if (bio.length < 20) { err.textContent = "Please keep at least a sentence about your approach."; return; }
          t.fee = Math.round(fee);
          t.available = available;
          t.bio = bio;
          t.modes = [...modes];
          d.save();
          c.close();
          after();
          ui.toast("Profile updated.", {
            action: {
              label: "Undo",
              fn: () => {
                t.fee = before.fee;
                t.available = before.available;
                t.bio = before.bio;
                t.modes = before.modes;
                after();
              },
            },
          });
        });
      },
    });
    if (!ctrl) return;
  };

  S.therapistRequestPayout = function () {
    const t = currentTherapist();
    const e = st().admin.therapistEarnings.find((x) => x.therapistId === t.id);
    if (!e || e.status !== "unpaid" || e.net <= 0) {
      ui.toast("There is no unpaid balance to request.");
      return;
    }
    sheet({
      title: "Request payout",
      sub: ui.money(e.net) + " net · " + t.name,
      body: `<div class="review-box">
          <div class="rb-line"><span>Gross</span><b>${ui.money(e.gross)}</b></div>
          <div class="rb-line"><span>Platform fee</span><b>− ${ui.money(e.fee)}</b></div>
          <div class="rb-line"><span>Net payout</span><b>${ui.money(e.net)}</b></div>
          <div class="rb-line"><span>Payout method</span><b>Bank · ending 4412</b></div>
        </div>
        ${ui.notice("info", "Admin reviews the payout, then sends it to the bank account on file. You’ll get a notification and a reference number.")}`,
      foot: `<button class="btn btn-outline" type="button" data-close>Cancel</button><button class="btn btn-primary" type="button" data-request>Request ${ui.money(e.net)}</button>`,
      mount: (c) => {
        pick(c.foot, "[data-request]").addEventListener("click", () => {
          const prev = e.status;
          e.status = "requested";
          d.save();
          c.close();
          after();
          ui.toast("Payout requested. Admin will review and pay it.", {
            action: { label: "Undo", fn: () => { e.status = prev; after(); } },
          });
        });
      },
    });
  };

  /* =========================================================
     Admin Panel
     ========================================================= */
  S.admin = function (tab) {
    const render = {
      overview: S.adminOverview,
      hires: S.adminHires,
      applications: S.adminApplications,
      reports: S.adminReports,
      payouts: S.adminPayouts,
      therapists: S.adminTherapists,
    }[tab] || S.adminOverview;
    return `<div class="surface-body page-fade">
      <div class="pii-banner">${ui.icon("shield", 16)}<div><b>Restricted data path.</b> Admin roles have no column privilege for contact details, intake answers, chats or clinical notes. Those fields are never loaded into this surface. Therapy rows use separate encryption keys.</div></div>
      ${render()}
      ${S.foot("Admin access is allowlisted and 2FA-protected. All actions are logged.")}
    </div>`;
  };

  const payoutAmount = (p) => amount(p.seconds, p.rate);

  S.adminOverview = function () {
    const s = st();
    const openReports = s.reports.filter((r) => r.status === "open");
    const pendingHires = s.hires.filter((h) => h.status === "paid_pending_acceptance");
    const applications = s.listenerApplications.filter((a) => a.status === "submitted" || a.status === "under_review");
    const escrow = s.hires.filter((h) => h.escrow === "held").reduce((n, h) => n + h.fee, 0);
    const due =
      s.admin.payouts.filter((p) => p.status !== "paid").reduce((n, p) => n + payoutAmount(p), 0) +
      s.admin.therapistEarnings.filter((e) => e.status !== "paid").reduce((n, e) => n + e.net, 0);
    return `<div class="metrics">
        <div class="metric"><div class="m-label">Open reports</div><div class="m-val">${openReports.length}</div><div class="m-delta">${openReports.filter((r) => r.priority === "high").length} high priority</div></div>
        <div class="metric"><div class="m-label">Awaiting acceptance</div><div class="m-val">${pendingHires.length}</div><div class="m-delta">therapist responses</div></div>
        <div class="metric"><div class="m-label">Listener applications</div><div class="m-val">${applications.length}</div><div class="m-delta">identity review</div></div>
        <div class="metric"><div class="m-label">Escrow held</div><div class="m-val" style="font-size:19px">${ui.money(escrow)}</div><div class="m-delta">across ${s.hires.filter((h) => h.escrow === "held").length} hires</div></div>
        <div class="metric"><div class="m-label">Payouts due</div><div class="m-val" style="font-size:19px">${ui.money(due)}</div><div class="m-delta">listeners + therapists</div></div>
      </div>

      <div class="surface-section">
        <div class="sec-head"><h2>Review queue</h2><a class="text-btn" href="#/admin/reports">Open reports</a></div>
        ${
          openReports.length
            ? `<div class="admin-queue">${openReports
                .slice(0, 3)
                .map(
                  (r) => `<div class="queue-item">
                    <div class="queue-head">
                      <strong style="font-size:12.5px">${esc(r.id)}</strong>
                      ${r.priority === "high" ? ui.badge("High", "badge-danger") : ui.badge(r.kind)}
                      <span class="dot"></span><span class="meta">${ui.timeAgo(r.at)}</span>
                    </div>
                    <p class="small subtle" style="margin-top:4px">${esc(r.reason)} · about ${esc(r.targetUser)}</p>
                    <div class="queue-actions"><button class="btn btn-outline btn-sm" type="button" data-action="admin-report" data-id="${esc(r.id)}">Review</button></div>
                  </div>`
                )
                .join("")}</div>`
            : `<div class="empty" style="padding:18px 0"><p>No open reports. The queue is clear.</p></div>`
        }
      </div>

      <div class="surface-section">
        <div class="sec-head"><h2>Platform health</h2><span class="meta">demo configuration</span></div>
        <div class="panel-soft">
          <div class="session-stat"><span>Admin access</span><b>IP allowlist + 2FA</b></div>
          <div class="session-stat"><span>PII columns</span><b>Denied to Admin role</b></div>
          <div class="session-stat"><span>Therapy encryption</span><b>Separate key scope</b></div>
          <div class="session-stat"><span>Payment webhooks</span><b>Verified · idempotent</b></div>
          <div class="session-stat"><span>Session notes</span><b>Not stored</b></div>
        </div>
      </div>

      <div class="surface-section">
        ${ui.notice(
          "info",
          "<strong>Structural, not cosmetic.</strong> The Hires table below has no contact or intake columns at all. Restricted values are not hidden with CSS — they are never sent to this page."
        )}
      </div>`;
  };

  S.adminHires = function () {
    const hires = [...st().hires].sort((a, b) => b.createdAt - a.createdAt);
    const held = hires.filter((h) => h.escrow === "held").reduce((n, h) => n + h.fee, 0);
    return `<div class="metrics">
        <div class="metric"><div class="m-label">Hires</div><div class="m-val">${hires.length}</div><div class="m-delta">all time</div></div>
        <div class="metric"><div class="m-label">Escrow held</div><div class="m-val" style="font-size:19px">${ui.money(held)}</div><div class="m-delta">protected funds</div></div>
        <div class="metric"><div class="m-label">Platform fees</div><div class="m-val" style="font-size:19px">${ui.money(hires.reduce((n, h) => n + (h.platformFee || 0), 0))}</div><div class="m-delta">across hires</div></div>
      </div>

      <div class="surface-section">
        <div class="sec-head"><h2>Hires</h2><span class="count">restricted columns</span></div>
        <div class="table-wrap"><table class="tbl">
          <thead><tr><th>Hire</th><th>Anonymous user</th><th>Therapist</th><th>Fee</th><th>Platform</th><th>Escrow</th><th>Status</th><th></th></tr></thead>
          <tbody>${hires
            .map(
              (h) => `<tr>
                <td class="name">${esc(h.id)}</td>
                <td>${esc(h.username)}</td>
                <td>${esc(h.therapistName)}</td>
                <td class="num">${ui.money(h.fee)}</td>
                <td class="num">${ui.money(h.platformFee)}</td>
                <td>${esc(h.escrow)}</td>
                <td>${hireBadge(h)}</td>
                <td><button class="text-btn" type="button" data-action="admin-hire" data-id="${esc(h.id)}">Open</button></td>
              </tr>`
            )
            .join("")}</tbody>
        </table>
        <div class="table-note">Contact details and intake answers are not columns in this view. Refunds reverse escrow without exposing clinical content.</div>
        </div>
      </div>`;
  };

  S.adminHire = function (id) {
    const hire = st().hires.find((h) => h.id === id);
    if (!hire) return;
    const body = `<div class="review-box">
        <div class="rb-line"><span>Hire</span><b>${esc(hire.id)}</b></div>
        <div class="rb-line"><span>Anonymous user</span><b>${esc(hire.username)}</b></div>
        <div class="rb-line"><span>Therapist</span><b>${esc(hire.therapistName)}</b></div>
        <div class="rb-line"><span>Fee</span><b>${ui.money(hire.fee)}</b></div>
        <div class="rb-line"><span>Platform fee</span><b>${ui.money(hire.platformFee)}</b></div>
        <div class="rb-line"><span>Escrow</span><b>${esc(hire.escrow)}</b></div>
        <div class="rb-line"><span>Status</span><b>${esc(hire.status.replace(/_/g, " "))}</b></div>
        <div class="rb-line"><span>Created</span><b>${stamp(hire.createdAt)}</b></div>
        <div class="rb-line"><span>Safety flag</span><b>${hire.risk ? "Raised at intake" : "None"}</b></div>
      </div>
      <div class="pref-block"><h3>Contact</h3>
        <div class="pref-list"><div class="pref-line"><span class="p-main"><span class="p-title">Name and phone</span><span class="p-sub">Column privilege denied · encrypted with therapy keys</span></span><span class="badge">Restricted</span></div></div>
      </div>
      <div class="pref-block"><h3>Intake</h3>
        <div class="pref-list"><div class="pref-line"><span class="p-main"><span class="p-title">Clinical intake answers</span><span class="p-sub">No decryption key is issued to the Admin role</span></span><span class="badge">Restricted</span></div></div>
      </div>
      <div class="notice">${ui.icon("lock", 16)}<div><strong>What Admin can do.</strong> Manage the escrow state and open a support case. Clinical questions go to the therapist. Contact details are never shown here.</div></div>`;

    const canRefund = ["paid_pending_acceptance", "accepted"].includes(hire.status);
    const ctrl = sheet({
      title: "Hire " + hire.id,
      sub: hire.therapistName,
      body,
      foot: `<button class="btn btn-outline" type="button" data-close>Close</button>${canRefund ? `<button class="btn btn-destructive" type="button" data-refund>Refund escrow</button>` : ""}`,
      mount: (c) => {
        const refund = pick(c.foot, "[data-refund]");
        if (!refund) return;
        refund.addEventListener("click", () => {
          c.setBody(`<div class="center-block" style="padding:12px 4px">
              <div class="success-icon" style="background:var(--danger-soft);color:var(--danger)">${ui.icon("alert", 24)}</div>
              <h3>Refund ${ui.money(hire.fee)}?</h3>
              <p>This releases the escrow back to ${esc(hire.username)} and marks the hire refunded. The therapist sees the escrow state change, not any clinical content.</p>
            </div>`);
          c.setFoot(`<button class="btn btn-outline" type="button" data-cancel>Keep held</button><button class="btn btn-danger" type="button" data-confirm>Refund ${ui.money(hire.fee)}</button>`);
          pick(c.foot, "[data-cancel]").addEventListener("click", c.close);
          pick(c.foot, "[data-confirm]").addEventListener("click", () => {
            const before = { status: hire.status, escrow: hire.escrow };
            hire.status = "refunded";
            hire.escrow = "refunded";
            c.close();
            after();
            ui.toast(`Refunded ${ui.money(hire.fee)} to ${hire.username}.`, {
              action: { label: "Undo", fn: () => { hire.status = before.status; hire.escrow = before.escrow; after(); } },
            });
          });
        });
      },
    });
    if (!ctrl) return;
  };

  const appStatusBadge = (a) =>
    a.status === "approved"
      ? ui.badge("Approved", "badge-ok")
      : a.status === "rejected"
      ? ui.badge("Rejected", "badge-danger")
      : a.status === "under_review"
      ? ui.badge("Under review", "badge-warn")
      : ui.badge("Submitted");

  S.adminApplications = function () {
    const apps = [...st().listenerApplications].sort((a, b) => b.at - a.at);
    const pending = apps.filter((a) => a.status === "submitted" || a.status === "under_review");
    return `<div class="surface-section" style="margin-top:16px">
        <div class="sec-head"><h2>Listener applications</h2><span class="count">${pending.length} waiting</span></div>
        ${
          apps.length
            ? `<div class="admin-queue">${apps
                .map(
                  (a) => `<div class="queue-item">
                    <div class="queue-head">
                      <button class="person-name" type="button" data-action="open-user" data-user="${esc(a.username)}">${esc(a.username)}</button>
                      ${appStatusBadge(a)}<span class="dot"></span><span class="meta">${ui.timeAgo(a.at)}</span>
                    </div>
                    <p class="small subtle" style="margin-top:4px">${esc(a.realName)} · ${esc(a.city)} · ${esc(a.availability)}</p>
                    <div class="queue-actions"><button class="btn btn-outline btn-sm" type="button" data-action="admin-app" data-id="${esc(a.id)}">Open application</button></div>
                  </div>`
                )
                .join("")}</div>`
            : `<div class="empty"><b>No applications</b><p>New applications appear here for private identity review.</p></div>`
        }
      </div>

      <div class="surface-section">
        ${ui.notice(
          "info",
          "<strong>Identity is visible only here.</strong> This is the only surface with a column privilege for legal names, phone numbers and KYC files. Approving unlocks Listener Mode; the user app still shows only the anonymous username."
        )}
      </div>`;
  };

  S.adminApplication = function (id) {
    const app = st().listenerApplications.find((a) => a.id === id);
    if (!app) return;
    const body = `<div class="review-box">
        <div class="rb-line"><span>Anonymous username</span><b>${esc(app.username)}</b></div>
        <div class="rb-line"><span>Legal name</span><b>${esc(app.realName)}</b></div>
        <div class="rb-line"><span>Phone</span><b>${esc(app.phone)}</b></div>
        <div class="rb-line"><span>City</span><b>${esc(app.city)}</b></div>
        <div class="rb-line"><span>Languages</span><b>${esc(app.langs)}</b></div>
        <div class="rb-line"><span>Availability</span><b>${esc(app.availability)}</b></div>
        <div class="rb-line"><span>Experience</span><b>${esc(app.experience || "—")}</b></div>
        <div class="rb-line"><span>KYC</span><b>${app.kyc ? esc(app.kyc) : "Not attached"}</b></div>
        <div class="rb-line"><span>2FA commitment</span><b>${app.twoFAReady ? "Enabled" : "Required before activation"}</b></div>
      </div>
      <div class="pref-block"><h3>Why they want to listen</h3><div class="panel-soft"><p class="small subtle" style="line-height:1.55">${esc(app.motivation)}</p></div></div>
      ${ui.notice("info", "Approving adds this username to the Listener directory. It does not grant access to therapy data, chats or Admin tools.")}`;
    const canAct = app.status === "submitted" || app.status === "under_review";
    const ctrl = sheet({
      title: "Application " + app.id,
      sub: app.username + " · " + day(app.at),
      body,
      foot: canAct
        ? `<button class="btn btn-outline" type="button" data-close>Close</button><button class="btn btn-destructive" type="button" data-reject>Reject</button><button class="btn btn-primary" type="button" data-approve>Approve</button>`
        : `<button class="btn btn-outline" type="button" data-close>Close</button>`,
      mount: (c) => {
        const approve = pick(c.foot, "[data-approve]");
        if (approve) {
          approve.addEventListener("click", () => {
            const s = st();
            const before = { status: app.status, reviewedAt: app.reviewedAt };
            const wasListener = me().isListener;
            const mine = app.username === me().username;
            const existing = s.listeners.find((l) => l.user === app.username);
            app.status = "approved";
            app.reviewedAt = Date.now();
            if (s.myApplication && s.myApplication.id === app.id) {
              s.myApplication.status = "approved";
              s.myApplication.reviewedAt = app.reviewedAt;
            }
            if (mine) me().isListener = true;
            if (!existing) {
              s.listeners.unshift({
                user: app.username,
                tier: "listener",
                status: "offline",
                rating: 4.5,
                hours: 0,
                langs: String(app.langs || "English").split(",").map((x) => x.trim()).filter(Boolean),
                tags: "New peer listener",
                bio: "Newly approved peer listener.",
                lastTalked: null,
              });
            }
            d.save();
            c.close();
            after();
            ui.toast(`${app.username} approved as a Listener.`, {
              action: {
                label: "Undo",
                fn: () => {
                  app.status = before.status;
                  app.reviewedAt = before.reviewedAt;
                  if (s.myApplication && s.myApplication.id === app.id) s.myApplication.status = before.status;
                  if (mine) me().isListener = wasListener;
                  if (!existing) s.listeners = s.listeners.filter((l) => l.user !== app.username);
                  after();
                },
              },
            });
          });
        }
        const reject = pick(c.foot, "[data-reject]");
        if (reject) {
          reject.addEventListener("click", () => {
            c.setBody(`<div class="notice notice-danger mb-3">${ui.icon("alert", 16)}<div><strong>Reject this application?</strong> They keep every free support space and can reapply after the cooldown. Identity details stay with Admin review.</div></div>
              <div class="field"><label for="admin-reject-reason">Reason</label>
                <select id="admin-reject-reason" class="select">
                  <option>KYC incomplete</option>
                  <option>Not enough listening experience</option>
                  <option>Safety concern</option>
                  <option>Application incomplete</option>
                </select>
              </div>
              <div class="field"><label for="admin-reject-note">Private note <span class="opt">optional</span></label><textarea id="admin-reject-note" class="textarea" maxlength="300" placeholder="Context for the review log"></textarea></div>`);
            c.setFoot(`<button class="btn btn-outline" type="button" data-cancel>Back</button><button class="btn btn-danger" type="button" data-confirm>Reject application</button>`);
            pick(c.foot, "[data-cancel]").addEventListener("click", () => S.adminApplication(app.id));
            pick(c.foot, "[data-confirm]").addEventListener("click", () => {
              const reason = pick(c.body, "#admin-reject-reason").value;
              const note = pick(c.body, "#admin-reject-note").value.trim();
              const before = { status: app.status, reviewedAt: app.reviewedAt, rejectionReason: app.rejectionReason, rejectionNote: app.rejectionNote };
              app.status = "rejected";
              app.reviewedAt = Date.now();
              app.rejectionReason = reason;
              app.rejectionNote = note;
              if (st().myApplication && st().myApplication.id === app.id) {
                st().myApplication.status = "rejected";
                st().myApplication.reviewedAt = app.reviewedAt;
                st().myApplication.rejectionReason = reason;
              }
              d.save();
              c.close();
              after();
              ui.toast(`Application ${app.id} rejected. They can reply for feedback.`, {
                action: {
                  label: "Undo",
                  fn: () => {
                    Object.assign(app, before);
                    if (st().myApplication && st().myApplication.id === app.id) st().myApplication.status = before.status;
                    after();
                  },
                },
              });
            });
          });
        }
      },
    });
    if (!ctrl) return;
  };

  const reportKindLabel = {
    comment: "Comment",
    crisis: "Crisis",
    therapist: "Therapist",
    therapy: "Therapy support",
    post: "Post",
    user: "Profile",
  };

  S.adminReports = function () {
    const list = [...st().reports].sort((a, b) => {
      if ((a.status === "open") !== (b.status === "open")) return a.status === "open" ? -1 : 1;
      if ((a.priority === "high") !== (b.priority === "high")) return a.priority === "high" ? -1 : 1;
      return b.at - a.at;
    });
    const open = list.filter((r) => r.status === "open");
    return `<div class="surface-section" style="margin-top:16px">
        <div class="sec-head"><h2>Reports</h2><span class="count">${open.length} open</span></div>
        ${
          list.length
            ? `<div class="admin-queue">${list
                .map((r) => {
                  const resolved = r.status !== "open";
                  return `<div class="queue-item">
                    <div class="queue-head">
                      <strong style="font-size:12.5px">${esc(r.id)}</strong>
                      ${ui.badge(reportKindLabel[r.kind] || r.kind)}
                      ${r.priority === "high" ? ui.badge("High", "badge-danger") : ""}
                      ${resolved ? ui.badge(r.status === "dismissed" ? "Dismissed" : "Resolved", r.status === "dismissed" ? "" : "badge-ok") : ""}
                      <span class="dot"></span><span class="meta">${ui.timeAgo(r.at)}</span>
                    </div>
                    <p class="small subtle" style="margin-top:4px">${esc(r.reason)} · about ${esc(r.targetUser)} · reported by ${esc(r.reporter)}</p>
                    ${r.outcome ? `<p class="field-hint" style="margin-top:3px">Outcome: ${esc(r.outcome)}</p>` : ""}
                    <div class="queue-actions"><button class="btn btn-outline btn-sm" type="button" data-action="admin-report" data-id="${esc(r.id)}">${resolved ? "View record" : "Review"}</button></div>
                  </div>`;
                })
                .join("")}</div>`
            : `<div class="empty"><b>Nothing reported</b><p>The moderation queue is empty.</p></div>`
        }
      </div>

      <div class="surface-section">
        ${ui.notice(
          "info",
          "<strong>Moderation is private.</strong> The person reported never sees who reported them or the review notes. Crisis reports always offer support resources instead of punishment."
        )}
      </div>`;
  };

  S.adminReport = function (id) {
    const r = st().reports.find((x) => x.id === id);
    if (!r) return;
    let context = "";
    if (r.kind === "comment" && r.parent) {
      context = `<div class="queue-detail">
          <div class="q-parent">On ${esc(r.parent.user)}’s post · ${ui.timeAgo(r.parent.at)}</div>
          <div style="white-space:pre-wrap">${esc(r.parent.text)}</div>
          <div class="q-highlight">${esc(r.comment || "")}</div>
        </div>`;
    } else if (r.kind === "crisis") {
      context = `<div class="queue-detail">
          <div class="q-parent">Today’s Story · audience ${esc(r.audience || "public")} · ${r.held ? "currently held" : "visible"}</div>
          <div style="white-space:pre-wrap">${esc(r.story || "")}</div>
        </div>
        <div class="supportive mt-2">${ui.icon("heart", 13)} A crisis-trained moderator responds. The first message offers support and resources; enforcement is not automatic.</div>`;
    } else if (r.detail) {
      context = `<div class="queue-detail"><div class="q-parent">Reported detail</div><div style="white-space:pre-wrap">${esc(r.detail)}</div></div>`;
    }
    const open = r.status === "open";
    let actions = "";
    if (open) {
      if (r.kind === "comment") {
        actions = `<button class="btn btn-primary btn-sm" type="button" data-act="remove">Remove comment</button><button class="btn btn-outline btn-sm" type="button" data-act="dismiss">Dismiss</button>`;
      } else if (r.kind === "crisis") {
        actions = `<button class="btn btn-primary btn-sm" type="button" data-act="hold">Keep hidden · send support</button><button class="btn btn-outline btn-sm" type="button" data-act="restore">Restore with support</button>`;
      } else if (r.kind === "therapist" || r.kind === "therapy") {
        actions = `<button class="btn btn-primary btn-sm" type="button" data-act="escalate">Escalate to verification</button><button class="btn btn-outline btn-sm" type="button" data-act="dismiss">Dismiss</button>`;
      } else {
        actions = `<button class="btn btn-primary btn-sm" type="button" data-act="remove">Remove content</button><button class="btn btn-outline btn-sm" type="button" data-act="dismiss">Dismiss</button>`;
      }
    }
    const ctrl = sheet({
      title: "Report " + r.id,
      sub: r.reason + " · " + (r.priority === "high" ? "high priority" : "normal"),
      body: `<div class="review-box">
          <div class="rb-line"><span>Reported by</span><b>${esc(r.reporter)}</b></div>
          <div class="rb-line"><span>About</span><b>${esc(r.targetUser)}</b></div>
          <div class="rb-line"><span>Type</span><b>${esc(reportKindLabel[r.kind] || r.kind)}</b></div>
          <div class="rb-line"><span>Received</span><b>${stamp(r.at)}</b></div>
          <div class="rb-line"><span>Status</span><b>${esc(r.status)}</b></div>
        </div>
        ${context}
        ${r.outcome ? `${ui.notice("ok", "<strong>Outcome:</strong> " + esc(r.outcome))}` : ""}
        ${open ? `<div class="queue-actions mt-3">${actions}</div>` : ""}`,
      foot: `<button class="btn btn-outline" type="button" data-close>Close</button>`,
      mount: (c) => {
        const finish = (outcome, status) => {
          const before = { status: r.status, outcome: r.outcome, resolvedAt: r.resolvedAt };
          r.status = status || "resolved";
          r.outcome = outcome;
          r.resolvedAt = Date.now();
          d.save();
          c.close();
          after();
          ui.toast("Report updated · " + outcome, {
            action: {
              label: "Undo",
              fn: () => { Object.assign(r, before); after(); },
            },
          });
        };
        c.body.querySelectorAll("[data-act]").forEach((b) =>
          b.addEventListener("click", () => {
            const act = b.dataset.act;
            if (act === "remove") finish("Content removed and the author notified.");
            else if (act === "dismiss") finish("No violation found.", "dismissed");
            else if (act === "hold") finish("Story stays hidden. Crisis resources were sent to the author.");
            else if (act === "restore") finish("Story restored with a support overlay and resources.");
            else if (act === "escalate") finish("Escalated to the verification team for review.");
          })
        );
      },
    });
    if (!ctrl) return;
  };

  S.adminPayouts = function () {
    const s = st();
    const listenerDue = s.admin.payouts.filter((p) => p.status !== "paid");
    const therapistDue = s.admin.therapistEarnings.filter((e) => e.status !== "paid");
    const platformFees =
      s.admin.therapistEarnings.reduce((n, e) => n + e.fee, 0) +
      s.hires.filter((h) => h.escrow === "released").reduce((n, h) => n + (h.platformFee || 0), 0);
    return `<div class="metrics">
        <div class="metric"><div class="m-label">Listener payouts</div><div class="m-val" style="font-size:19px">${ui.money(listenerDue.reduce((n, p) => n + payoutAmount(p), 0))}</div><div class="m-delta">${listenerDue.length} waiting</div></div>
        <div class="metric"><div class="m-label">Therapist payouts</div><div class="m-val" style="font-size:19px">${ui.money(therapistDue.reduce((n, e) => n + e.net, 0))}</div><div class="m-delta">${therapistDue.length} accounts</div></div>
        <div class="metric"><div class="m-label">Platform fees</div><div class="m-val" style="font-size:19px">${ui.money(platformFees)}</div><div class="m-delta">${s.admin.platformFeePct}% share</div></div>
      </div>

      <div class="surface-section">
        <div class="sec-head"><h2>Listener payouts</h2><span class="count">${listenerDue.length} waiting</span></div>
        <div class="table-wrap"><table class="tbl">
          <thead><tr><th>Batch</th><th>Listener</th><th>Minutes</th><th>Rate</th><th>Amount</th><th>Flags</th><th>Status</th><th></th></tr></thead>
          <tbody>${s.admin.payouts
            .map(
              (p) => `<tr>
                <td class="name">${esc(p.id)}</td>
                <td>${esc(p.who)}</td>
                <td class="num">${mins(p.seconds)}</td>
                <td class="num">${bdt(p.rate)}</td>
                <td class="num">${bdt(payoutAmount(p))}</td>
                <td>${p.flags ? ui.badge(p.flags + " flagged", "badge-danger") : "—"}</td>
                <td>${ui.badge(p.status === "paid" ? "Paid" : p.status === "requested" ? "Requested" : p.status === "under_review" ? "Review" : "Unpaid", p.status === "paid" ? "badge-ok" : p.status === "under_review" ? "badge-warn" : "")}</td>
                <td>${
                  p.status === "paid"
                    ? `<span class="meta">${p.ref || "paid"}</span>`
                    : p.status === "under_review"
                    ? `<button class="text-btn" type="button" data-action="admin-clear-flags" data-id="${esc(p.id)}">Clear flags</button>`
                    : `<button class="text-btn" type="button" data-action="admin-pay-listener" data-id="${esc(p.id)}">Pay</button>`
                }</td>
              </tr>`
            )
            .join("")}</tbody>
        </table>
        <div class="table-note">Amount = connected seconds ÷ 60 × rate. Flagged batches are reviewed before payment.</div>
        </div>
      </div>

      <div class="surface-section">
        <div class="sec-head"><h2>Therapist payouts</h2><span class="count">${therapistDue.length} accounts</span></div>
        <div class="table-wrap"><table class="tbl">
          <thead><tr><th>Therapist</th><th>Gross</th><th>Platform</th><th>Net</th><th>Status</th><th></th></tr></thead>
          <tbody>${s.admin.therapistEarnings
            .map(
              (e) => `<tr>
                <td class="name">${esc(e.name)}</td>
                <td class="num">${ui.money(e.gross)}</td>
                <td class="num">${ui.money(e.fee)}</td>
                <td class="num">${ui.money(e.net)}</td>
                <td>${ui.badge(e.status === "paid" ? "Paid" : e.status === "requested" ? "Requested" : "Unpaid", e.status === "paid" ? "badge-ok" : "badge-warn")}</td>
                <td>${e.status !== "paid" ? `<button class="text-btn" type="button" data-action="admin-pay-therapist" data-id="${esc(e.therapistId)}">Mark paid</button>` : `<span class="meta">settled</span>`}</td>
              </tr>`
            )
            .join("")}</tbody>
        </table>
        <div class="table-note">The Admin role sees totals and escrow state only. Clinical records and notes are never part of this table.</div>
        </div>
      </div>

      <div class="surface-section">
        <div class="sec-head"><h2>Recent payouts</h2><span class="count">${s.admin.payoutHistory.length + s.admin.therapistPayoutHistory.length}</span></div>
        <div class="admin-queue">${[
          ...s.admin.payoutHistory.map((p) => ({ kind: "Listener", name: p.who, amount: p.amount, at: p.at, method: p.method, ref: p.ref })),
          ...s.admin.therapistPayoutHistory.map((p) => ({ kind: "Therapist", name: p.name, amount: p.amount, at: p.at, method: p.method, ref: p.ref })),
        ]
          .sort((a, b) => b.at - a.at)
          .slice(0, 8)
          .map(
            (p) => `<div class="queue-item">
              <div class="queue-head"><strong style="font-size:12.5px">${ui.money(p.amount)}</strong>${ui.badge(p.kind)}<span class="dot"></span><span class="meta">${day(p.at)}</span></div>
              <p class="small subtle" style="margin-top:4px">${esc(p.name)} · ${esc(p.method)} · ${esc(p.ref)}</p>
            </div>`
          )
          .join("")}</div>
      </div>`;
  };

  const payListener = async function (id) {
    const p = st().admin.payouts.find((x) => x.id === id);
    if (!p || p.status === "paid") return;
    const total = payoutAmount(p);
    const yes = await ui.confirm({
      title: "Pay " + bdt(total) + "?",
      body: `Send this batch to <strong>${esc(p.who)}</strong> by ${esc(p.status === "requested" ? "their chosen method" : "bKash")}. This closes the batch and keeps a gateway reference.`,
      confirmLabel: "Pay now",
    });
    if (!yes) return;
    const before = p.status;
    p.status = "paid";
    p.paidAt = Date.now();
    p.ref = "BKX-" + Math.floor(1000 + Math.random() * 8999);
    st().admin.payoutHistory.unshift({ id: p.id, who: p.who, amount: total, at: Date.now(), method: "bKash", ref: p.ref });
    after();
    ui.toast(`Paid ${bdt(total)} to ${p.who} · ${p.ref}.`, {
      action: {
        label: "Undo",
        fn: () => {
          p.status = before;
          delete p.paidAt;
          st().admin.payoutHistory = st().admin.payoutHistory.filter((x) => x.ref !== p.ref);
          after();
        },
      },
    });
  };

  S.clearFlags = async function (id) {
    const p = st().admin.payouts.find((x) => x.id === id);
    if (!p) return;
    const yes = await ui.confirm({
      title: "Clear flags?",
      body: `${p.flags} call${p.flags === 1 ? "" : "s"} were flagged for ${esc(p.who)}. Clearing means you reviewed the call metadata and found no policy breach. Chat content is never visible to Admin.`,
      confirmLabel: "Clear & queue",
    });
    if (!yes) return;
    const flags = p.flags;
    const before = p.status;
    p.flags = 0;
    p.status = "unpaid";
    after();
    ui.toast(`Flags cleared. ${esc(p.who)} can now be paid.`, {
      action: { label: "Undo", fn: () => { p.flags = flags; p.status = before; after(); } },
    });
  };

  const payTherapist = async function (therapistId) {
    const e = st().admin.therapistEarnings.find((x) => x.therapistId === therapistId);
    if (!e || e.status === "paid") return;
    const yes = await ui.confirm({
      title: "Pay " + ui.money(e.net) + "?",
      body: `Mark the net payout to <strong>${esc(e.name)}</strong> as paid. This records a bank reference and does not expose any therapy data.`,
      confirmLabel: "Mark paid",
    });
    if (!yes) return;
    const before = e.status;
    const ref = "DBBL-" + Math.floor(10000 + Math.random() * 89999);
    e.status = "paid";
    e.paidAt = Date.now();
    st().admin.therapistPayoutHistory.unshift({ id: "TP-" + Math.floor(50 + Math.random() * 40), name: e.name, amount: e.net, at: Date.now(), method: "Bank", ref });
    after();
    ui.toast(`Therapist payout recorded · ${ui.money(e.net)} · ${ref}.`, {
      action: { label: "Undo", fn: () => { e.status = before; st().admin.therapistPayoutHistory = st().admin.therapistPayoutHistory.filter((x) => x.ref !== ref); after(); } },
    });
  };

  S.adminTherapists = function () {
    const list = st().therapists;
    const verified = list.filter((t) => t.verified).length;
    return `<div class="metrics">
        <div class="metric"><div class="m-label">Therapists</div><div class="m-val">${list.length}</div><div class="m-delta">${verified} verified</div></div>
        <div class="metric"><div class="m-label">Median fee</div><div class="m-val" style="font-size:19px">${ui.money([...list].sort((a, b) => a.fee - b.fee)[Math.floor(list.length / 2)]?.fee || 0)}</div><div class="m-delta">BDT per session</div></div>
        <div class="metric"><div class="m-label">With earnings</div><div class="m-val">${st().admin.therapistEarnings.length}</div><div class="m-delta">accounts</div></div>
      </div>

      <div class="surface-section">
        <div class="sec-head"><h2>Directory</h2><button class="btn btn-primary btn-sm" type="button" data-action="admin-add-therapist">Add therapist</button></div>
        <div class="table-wrap"><table class="tbl">
          <thead><tr><th>Name</th><th>Registration</th><th>Fee</th><th>Modes</th><th>Net</th><th>Verification</th><th></th></tr></thead>
          <tbody>${list
            .map((t) => {
              const e = st().admin.therapistEarnings.find((x) => x.therapistId === t.id);
              return `<tr>
                <td class="name">${esc(t.name)}</td>
                <td>${esc(t.reg || "—")}</td>
                <td class="num">${ui.money(t.fee)}</td>
                <td>${esc(t.modes.join(" · "))}</td>
                <td class="num">${ui.money(e ? e.net : 0)}</td>
                <td>${t.verified ? ui.badge("Verified", "badge-ok") : ui.badge("Pending", "badge-warn")}</td>
                <td>
                  <a class="text-btn" href="#/therapy/${esc(t.id)}">Profile</a>
                  <button class="text-btn" type="button" data-action="admin-verify" data-id="${esc(t.id)}">${t.verified ? "Unverify" : "Verify"}</button>
                </td>
              </tr>`;
            })
            .join("")}</tbody>
        </table>
        <div class="table-note">Verification checks registration and identity. Admin never sees session notes, and creating an account never grants access to existing therapy records.</div>
        </div>
      </div>

      <div class="surface-section">
        ${ui.notice(
          "info",
          "<strong>Least privilege.</strong> Adding a therapist provisions a public profile and portal access only. Therapy content remains encrypted with per-hire keys the Admin role cannot use."
        )}
      </div>`;
  };

  S.adminVerifyTherapist = function (id) {
    const t = d.therapist(id);
    if (!t) return;
    const before = t.verified;
    t.verified = !t.verified;
    after();
    ui.toast(`${t.name} is now ${t.verified ? "verified" : "unverified"}.`, {
      action: { label: "Undo", fn: () => { t.verified = before; after(); } },
    });
  };

  S.adminAddTherapist = function () {
    const modes = new Set(["Online"]);
    const ctrl = sheet({
      title: "Add therapist",
      sub: "Creates a portal account and public profile",
      body: `<div class="field"><label for="at-name">Full name</label><input id="at-name" class="input" maxlength="80" placeholder="Dr. ..."></div>
        <div class="field"><label for="at-degrees">Degrees</label><input id="at-degrees" class="input" maxlength="120" placeholder="MBBS, MD (Psychiatry)"></div>
        <div class="field-row">
          <div class="field"><label for="at-specialty">Specialty</label><input id="at-specialty" class="input" maxlength="90" placeholder="Anxiety · sleep"></div>
          <div class="field"><label for="at-city">City</label><input id="at-city" class="input" maxlength="60" placeholder="Dhaka"></div>
        </div>
        <div class="field-row">
          <div class="field"><label for="at-fee">Fee (BDT)</label><input id="at-fee" class="input" inputmode="numeric" placeholder="1500"></div>
          <div class="field"><label for="at-duration">Duration (min)</label><input id="at-duration" class="input" inputmode="numeric" value="50"></div>
        </div>
        <div class="field"><label for="at-reg">Registration</label><input id="at-reg" class="input" maxlength="40" placeholder="BM&DC A-00000"></div>
        <div class="field"><label for="at-email">Professional email</label><input id="at-email" class="input" inputmode="email" maxlength="90" placeholder="name@clinic.example"></div>
        <div class="field"><label>Modes</label><div class="chips" role="group" aria-label="Modes">${["Online", "In-person"].map((m) => `<button class="chip" type="button" data-mode="${m}" aria-pressed="${modes.has(m)}">${m}</button>`).join("")}</div></div>
        <div class="field"><label for="at-bio">About <span class="opt">optional</span></label><textarea id="at-bio" class="textarea" maxlength="420" placeholder="Approach, populations, languages."></textarea></div>
        <div class="err" data-err></div>
        <div class="notice">${ui.icon("shield", 16)}<div>New therapists start unverified. Verification requires registration review before their profile is marked verified.</div></div>`,
      foot: `<button class="btn btn-outline" type="button" data-close>Cancel</button><button class="btn btn-primary" type="button" data-create>Create account</button>`,
      mount: (c) => {
        c.body.querySelectorAll("[data-mode]").forEach((b) =>
          b.addEventListener("click", () => {
            const m = b.dataset.mode;
            if (modes.has(m)) modes.delete(m); else modes.add(m);
            b.setAttribute("aria-pressed", String(modes.has(m)));
          })
        );
        pick(c.foot, "[data-create]").addEventListener("click", () => {
          const err = pick(c.body, "[data-err]");
          const name = pick(c.body, "#at-name").value.trim();
          const degrees = pick(c.body, "#at-degrees").value.trim();
          const specialty = pick(c.body, "#at-specialty").value.trim();
          const city = pick(c.body, "#at-city").value.trim();
          const fee = Number(pick(c.body, "#at-fee").value);
          const duration = Number(pick(c.body, "#at-duration").value);
          const reg = pick(c.body, "#at-reg").value.trim();
          const email = pick(c.body, "#at-email").value.trim();
          const bio = pick(c.body, "#at-bio").value.trim();
          if (name.length < 4) { err.textContent = "Enter the therapist’s full name."; return; }
          if (degrees.length < 3) { err.textContent = "Add their degrees."; return; }
          if (!specialty || !city) { err.textContent = "Add a specialty and city."; return; }
          if (!fee || fee < 100) { err.textContent = "Set a session fee of at least ৳100."; return; }
          if (!modes.size) { err.textContent = "Choose at least one session mode."; return; }
          if (reg.length < 5) { err.textContent = "Add the registration number."; return; }
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = "Enter a professional email."; return; }
          const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 22) || "therapist";
          const id = slug + "-" + Math.random().toString(36).slice(2, 5);
          const t = {
            id, name, degrees, specialty, city,
            rating: 0, reviewsCount: 0,
            fee: Math.round(fee), duration: Math.round(duration) || 50,
            modes: [...modes], langs: ["English", "বাংলা"],
            reg, verified: false, available: "This week",
            experience: 0, clinic: "To be confirmed", email,
            conditions: specialty, bio: bio || "Profile pending completion.",
            slots: ["Therapist will suggest"], reviews: [],
          };
          st().therapists.push(t);
          d.save();
          c.close();
          after();
          ui.toast(`${name} added. Verification is pending.`, {
            action: {
              label: "Undo",
              fn: () => { st().therapists = st().therapists.filter((x) => x.id !== id); after(); },
            },
          });
        });
      },
    });
    if (!ctrl) return;
  };

  /* =========================================================
     Action dispatcher (fallback from app.js)
     ========================================================= */
  S.handleAction = function (action, el) {
    const data = el.dataset;
    switch (action) {
      case "lm-avail":
        S.setAvailability(data.value);
        return true;
      case "lm-take-call":
        S.listenerCall(data.id);
        return true;
      case "lm-decline":
        S.declineListenerRequest(data.id);
        return true;
      case "lm-chat":
        S.listenerChat(data.id);
        return true;
      case "lm-request-payout":
        S.listenerRequestPayout();
        return true;
      case "lm-payout":
        S.listenerPayoutReceipt(data.id);
        return true;
      case "lm-rules":
        S.listenerRules();
        return true;
      case "tp-open":
        S.therapistHire(data.id);
        return true;
      case "tp-edit-profile":
        S.therapistEditProfile();
        return true;
      case "tp-request-payout":
        S.therapistRequestPayout();
        return true;
      case "admin-hire":
        S.adminHire(data.id);
        return true;
      case "admin-app":
        S.adminApplication(data.id);
        return true;
      case "admin-report":
        S.adminReport(data.id);
        return true;
      case "admin-pay-listener":
        payListener(data.id);
        return true;
      case "admin-clear-flags":
        S.clearFlags(data.id);
        return true;
      case "admin-pay-therapist":
        payTherapist(data.id);
        return true;
      case "admin-verify":
        S.adminVerifyTherapist(data.id);
        return true;
      case "admin-add-therapist":
        S.adminAddTherapist();
        return true;
      default:
        return false;
    }
  };
})();
