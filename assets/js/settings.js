/* AnonimosXD — settings, account, applications, therapy hiring */
(function () {
  const A = (window.A = window.A || {});
  const ui = A.ui;
  const d = A.data;
  const f = (A.flows = A.flows || {});
  const S = (A.settings = {});
  const esc = ui.esc;
  const me = () => d.state.me;
  const st = () => d.state;

  /* =========================================================
     helpers
     ========================================================= */
  const setPath = (path, value) => {
    const parts = String(path).split(".");
    let obj = st();
    for (let i = 0; i < parts.length - 1; i++) {
      if (!obj[parts[i]] || typeof obj[parts[i]] !== "object") obj[parts[i]] = {};
      obj = obj[parts[i]];
    }
    obj[parts[parts.length - 1]] = value;
    d.save();
  };

  const getPath = (path) => {
    return String(path)
      .split(".")
      .reduce((obj, key) => (obj == null ? obj : obj[key]), st());
  };

  const paint = (keepScroll = true) => {
    d.save();
    if (A.updateChrome) A.updateChrome();
    if (A.render) A.render({ keepScroll });
  };

  const closeFoot = `<button class="btn btn-outline" type="button" data-x-close>Done</button>`;

  const sheet = (opts = {}) => {
    const ctrl = ui.openSheet({
      title: opts.title,
      sub: opts.sub,
      body: opts.body || "",
      foot: opts.foot || closeFoot,
      tall: opts.tall !== false,
      wide: !!opts.wide,
      dismissible: opts.dismissible,
      onClose: opts.onClose,
      onMount: opts.onMount,
    });
    if (!ctrl) return null;
    ctrl.foot?.querySelectorAll("[data-x-close]").forEach((b) => b.addEventListener("click", ctrl.close));
    if (opts.mount) opts.mount(ctrl);
    return ctrl;
  };

  const sw = (label, sub, path, checked, note) => `<label class="switch" style="padding:9px 13px">
      <input type="checkbox" data-toggle="${path}" ${checked ? "checked" : ""}>
      <span class="track"></span>
      <span class="switch-label"><b>${label}</b><span>${sub}</span></span>
    </label>${note ? `<div class="field-hint" style="padding:0 13px 9px">${note}</div>` : ""}`;

  const bindToggles = (ctrl, after) => {
    ctrl.body.querySelectorAll("[data-toggle]").forEach((inp) => {
      inp.addEventListener("change", () => {
        setPath(inp.dataset.toggle, inp.checked);
        if (after) after(inp);
        else ui.toast("Preference saved");
      });
    });
  };

  const bindSelects = (ctrl, after) => {
    ctrl.body.querySelectorAll("[data-pref]").forEach((sel) => {
      sel.addEventListener("change", () => {
        setPath("settings.privacy." + sel.dataset.pref, sel.value);
        if (after) after(sel);
        else ui.toast("Privacy updated");
      });
    });
  };

  const btn = (sel, fn, root) => {
    const host = root || document;
    const el = host.querySelector(sel);
    if (el) el.addEventListener("click", fn);
    return el;
  };

  const rowBtn = (label, sub, attrs, right) => `<button class="settings-row" type="button" ${attrs}>
      <span class="s-main"><span class="s-title">${label}</span>${sub ? `<span class="s-sub">${sub}</span>` : ""}</span>
      ${right || `<span class="chev">${ui.icon("right", 15)}</span>`}
    </button>`;

  const txAmount = (n) => `<b style="font-variant-numeric:tabular-nums;color:${n >= 0 ? "var(--ok)" : "var(--ink)"}">${n > 0 ? "+" : n < 0 ? "−" : ""}${ui.n(Math.abs(n))}${n === 0 ? "" : " pts"}</b>`;

  const statusCopy = (h) =>
    ({
      paid_pending_acceptance: "Awaiting therapist acceptance",
      accepted: "Confirmed",
      completed: "Completed",
      expired: "Refunded · expired",
      refunded: "Refunded",
      declined: "Declined · refunded",
    }[h.status] || h.status);

  /* =========================================================
     dispatcher
     ========================================================= */
  S.open = function (section) {
    const fn = {
      wallet: S.wallet,
      "listener-mode": S.listenerSection,
      account: S.account,
      security: S.security,
      notifications: S.notifications,
      privacy: S.privacy,
      "story-privacy": S.storyPrivacy,
      "therapy-privacy": S.therapyPrivacy,
      blocking: S.blocking,
      safety: S.safety,
      ads: S.ads,
      shortcuts: () => f.shortcuts(),
      help: S.help,
      about: S.about,
    }[section];
    if (fn) fn();
  };

  /* =========================================================
     Wallet
     ========================================================= */
  S.wallet = function () {
    const s = st();
    const ctrl = sheet({
      title: "Wallet",
      sub: "Aura Points, receipts and ad rewards",
      body: `<div class="panel-soft mb-3">
        <div class="spread" style="align-items:flex-start">
          <div>
            <div class="kicker">Aura Points</div>
            <div style="font-size:30px;font-weight:790;letter-spacing:-.035em;line-height:1.1">${ui.n(me().points)}</div>
            <div class="field-hint">For Listener packs and campaigns</div>
          </div>
          <div style="text-align:right">
            <div class="kicker">BDT wallet</div>
            <div class="strong" style="font-size:19px">${ui.money(me().bdt)}</div>
            <div class="field-hint">Homie calls · ৳1/min</div>
          </div>
        </div>
        <div class="flow-actions mt-3">
          <button class="btn btn-primary btn-sm" type="button" data-buy>Buy Aura Points</button>
          <button class="btn btn-outline btn-sm" type="button" data-ad>Watch ad · +${s.daily.adPoints}</button>
        </div>
      </div>

      ${me().age < 18 ? ui.notice("warn", "<strong>Under-18 account.</strong> Purchases are capped monthly and rewarded ads are disabled by policy.") : ""}

      <div class="pref-block">
        <h3>Recent activity</h3>
        <div class="pref-list">
          ${s.walletTx
            .slice(0, 10)
            .map(
              (tx) => `<div class="pref-line">
                <span class="p-main"><span class="p-title">${esc(tx.label)}</span><span class="p-sub">${ui.timeAgo(tx.at)}${tx.meta ? " · " + esc(tx.meta) : ""}</span></span>
                <span style="text-align:right">${txAmount(tx.amount)}</span>
              </div>`
            )
            .join("")}
        </div>
      </div>

      <div class="pref-block">
        <h3>Spending</h3>
        <div class="pref-list">
          <div class="pref-line"><span class="p-main"><span class="p-title">Listener session pool</span><span class="p-sub">100 Aura Points · 30 min · stacks</span></span><button class="btn btn-outline btn-sm" type="button" data-pack>Buy</button></div>
          <div class="pref-line"><span class="p-main"><span class="p-title">Ad campaigns</span><span class="p-sub">Text-only placements · reviewed by moderators</span></span><button class="btn btn-outline btn-sm" type="button" data-campaign>Create</button></div>
        </div>
      </div>

      <div class="pref-block">
        <h3>Receipts</h3>
        <div class="flow-actions">
          <button class="btn btn-outline btn-sm" type="button" data-statement>${ui.icon("download", 14)} Download statement</button>
          <button class="btn btn-outline btn-sm" type="button" data-history>Payment history</button>
        </div>
        <p class="field-hint mt-2">Gateway webhooks are verified and idempotent. A payment can never be credited twice.</p>
      </div>`,
      mount: (c) => {
        btn("[data-buy]", () => { c.close(); f.buyPoints(); }, c.body);
        btn("[data-ad]", () => { c.close(); f.rewardAd(); }, c.body);
        btn("[data-pack]", () => { c.close(); f.buyListenerPack(); }, c.body);
        btn("[data-campaign]", () => { c.close(); S.createCampaign(); }, c.body);
        btn("[data-statement]", () => f.downloadJSON("anonimosxd-wallet.json", { points: me().points, bdt: me().bdt, transactions: st().walletTx }), c.body);
        btn("[data-history]", () => S.paymentHistory(), c.body);
      },
    });
    if (!ctrl) return;
  };

  S.paymentHistory = function () {
    const tx = st().walletTx;
    sheet({
      title: "Payment history",
      sub: "Orders, refunds and ad rewards",
      body: `<div class="pref-list">${tx
        .map(
          (t) => `<div class="pref-line">
            <span class="p-main"><span class="p-title">${esc(t.label)}</span><span class="p-sub">${new Date(t.at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}${t.meta ? " · " + esc(t.meta) : ""}</span></span>
            <span style="text-align:right">${txAmount(t.amount)}</span>
          </div>`
        )
        .join("")}</div>
      <div class="notice mt-3">${ui.icon("shield", 16)}<div>Every order keeps its gateway reference. Refunds return to the original method within 5–7 working days.</div></div>`,
    });
  };

  /* =========================================================
     Listener application status
     ========================================================= */
  S.listenerSection = function () {
    const app = st().myApplication;
    sheet({
      title: "Listener Mode",
      sub: me().isListener ? "Approved workspace" : "Peer support, with real safeguards",
      body: `<div class="panel-soft mb-3">
          <div class="spread"><div><div class="panel-title">${me().isListener ? "You’re approved" : app ? "Application " + S.appLabel(app.status) : "Apply to listen"}</div>
          <div class="panel-sub">${me().isListener ? "Availability, inbox, minutes and payouts live in Listener Mode." : "18+ only. Users only ever see your anonymous username."}</div></div>
          ${me().isListener ? ui.badge("Approved", "badge-ok") : app ? ui.badge(S.appLabel(app.status), app.status === "rejected" ? "badge-danger" : "badge-warn") : ""}</div>
          ${app ? `<div class="status-steps mt-3">${["submitted", "under_review", "approved"].map((x, i) => `<span class="${i < S.appIndex(app.status) ? "done" : i === S.appIndex(app.status) ? "on" : ""}"></span>`).join("")}</div>
          <p class="field-hint mt-2">${esc(S.appCopy(app.status))}</p>` : ""}
        </div>
        <div class="pref-list">
          ${rowBtn("What Listeners do", "Listen, don’t diagnose. Calls are metered per second from a user’s pool.", 'data-info="listen"')}
          ${rowBtn("What Admins see", "Your legal name, phone and KYC — never your chats or calls.", 'data-info="admin"')}
          ${rowBtn("What users see", "Only your anonymous username, rating and tags.", 'data-info="users"')}
        </div>
        <div class="notice mt-3">${ui.icon("shield", 16)}<div><strong>2FA is mandatory</strong> for Listener and Healer accounts, along with crisis-protocol training and a review of flags.</div></div>`,
      foot: me().isListener
        ? `<button class="btn btn-outline" type="button" data-x-close>Close</button><button class="btn btn-primary" type="button" data-workspace>Open workspace</button>`
        : app
        ? `<button class="btn btn-outline" type="button" data-x-close>Close</button><button class="btn btn-primary" type="button" data-status>View application</button>`
        : `<button class="btn btn-outline" type="button" data-x-close>Not now</button><button class="btn btn-primary" type="button" data-apply>Apply · 18+</button>`,
      mount: (c) => {
        c.body.querySelectorAll("[data-info]").forEach((b) =>
          b.addEventListener("click", () => {
            const kind = b.dataset.info;
            const copy = {
              listen: "You hold space for peer support. You never promise therapy, diagnosis or medication advice. If someone is in danger, you follow the crisis protocol and stay with them until support is reached.",
              admin: "Only the Admin review team can read your application identity. Admins cannot read your conversations, and therapy data uses separate encryption keys.",
              users: "Your username, Listener or Healer badge, rating and hours. No photos, no real name, no contact details.",
            }[kind];
            ui.openSheet({ title: "How it works", body: `<p class="subtle" style="font-size:13.5px;line-height:1.6">${copy}</p>`, foot: closeFoot, onMount: (cc) => cc.foot.querySelector("[data-x-close]").addEventListener("click", cc.close) });
          })
        );
        btn("[data-status]", () => { c.close(); S.applicationStatus(); }, c.foot);
        btn("[data-apply]", () => { c.close(); S.applyListener(); }, c.foot);
        btn("[data-workspace]", () => { c.close(); location.hash = "#/listener-mode/overview"; }, c.foot);
      },
    });
  };

  S.appLabel = (status) =>
    ({ submitted: "Submitted", under_review: "Under review", more_info: "More info needed", approved: "Approved", rejected: "Not approved" }[status] || status);
  S.appIndex = (status) => (status === "approved" ? 2 : status === "under_review" ? 1 : 0);
  S.appCopy = (status) =>
    ({
      submitted: "Your application is queued for a private review. You’ll hear back within 2–3 working days.",
      under_review: "An Admin is reviewing your application. Your real details are visible only on the Admin surface.",
      more_info: "The review team needs a little more information. Check your notifications.",
      approved: "Approved. Listener Mode is now part of your header and settings.",
      rejected: "Not approved this time. You can reply for feedback or reapply after the cooldown.",
    }[status] || "");

  S.applicationStatus = function () {
    const app = st().myApplication;
    if (!app) { ui.toast("You don’t have an application on file."); return; }
    const ctrl = sheet({
      title: "Application " + app.id,
      sub: S.appLabel(app.status) + " · submitted " + ui.timeAgo(app.at),
      body: `<div class="status-steps">${["submitted", "under_review", "approved"].map((x, i) => `<span class="${i < S.appIndex(app.status) ? "done" : i === S.appIndex(app.status) ? "on" : ""}"></span>`).join("")}</div>
        <p class="field-hint mt-2 mb-3">${esc(S.appCopy(app.status))}</p>
        <div class="review-box">
          <div class="rb-line"><span>Anonymous username</span><b>${esc(app.username)}</b></div>
          <div class="rb-line"><span>Legal name</span><b>${esc(app.realName)}</b></div>
          <div class="rb-line"><span>Phone</span><b>${esc(app.phone)}</b></div>
          <div class="rb-line"><span>City</span><b>${esc(app.city)}</b></div>
          <div class="rb-line"><span>Availability</span><b>${esc(app.availability)}</b></div>
          <div class="rb-line"><span>KYC</span><b>${app.kyc ? "Attached" : "Not attached"}</b></div>
        </div>
        <div class="notice">${ui.icon("lock", 16)}<div><strong>Identity stays with Admin review.</strong> Nothing on this screen is visible to users. Admins cannot read your future chats or calls.</div></div>
        ${app.status === "rejected" ? `<div class="notice notice-warn mt-3">${ui.icon("info", 16)}<div><strong>Reapply cooldown.</strong> You can apply again after 30 days. The demo lets you submit a fresh application now.</div></div>` : ""}`,
      foot:
        app.status === "submitted" || app.status === "under_review"
          ? `<button class="btn btn-outline" type="button" data-x-close>Close</button><button class="btn btn-destructive" type="button" data-withdraw>Withdraw</button>`
          : `<button class="btn btn-outline" type="button" data-x-close>Close</button>${app.status === "rejected" ? `<button class="btn btn-primary" type="button" data-reapply>Reapply</button>` : ""}`,
      mount: (c) => {
        btn("[data-withdraw]", async () => {
          const yes = await ui.confirm({
            title: "Withdraw application?",
            body: "Your identity details are deleted from the review queue. You can apply again later.",
            confirmLabel: "Withdraw",
            danger: true,
          });
          if (!yes) return;
          st().listenerApplications = st().listenerApplications.filter((x) => x.id !== app.id);
          st().myApplication = null;
          d.save();
          c.close();
          paint();
          ui.toast("Application withdrawn. Identity details removed.");
        }, c.foot);
        btn("[data-reapply]", () => { c.close(); S.applyListener(); }, c.foot);
      },
    });
    if (!ctrl) return;
  };

  /* =========================================================
     Account
     ========================================================= */
  S.account = function () {
    const s = st();
    const ctrl = sheet({
      title: "Account",
      sub: "Anonymous by default. Contact details stay private.",
      body: `<div class="panel-soft mb-3">
          <div class="spread"><div><div class="kicker">Anonymous username</div><div class="strong" style="font-size:18px;letter-spacing:-.02em">${esc(me().username)}</div></div>${ui.badge("Fixed", "badge")}</div>
          <p class="field-hint mt-2">Generated at signup (Memos / Femos). It can’t be changed, and other people never see your real identity.</p>
        </div>
        <div class="pref-list">
          ${rowBtn("Phone", "Used for login and OTP only", 'data-contact="phone"', `<span class="s-value">${esc(me().phone || "+880 17•• •••678")}</span>`)}
          ${rowBtn("Email", "Login, receipts and optional alerts", 'data-contact="email"', `<span class="s-value">${esc(me().email || "m•••@example.com")}</span>`)}
          ${rowBtn("Date of birth", "Age gate · under-18 restrictions apply from this", 'data-dob="1"', `<span class="s-value">${esc(me().birthdate)}</span>`)}
          ${rowBtn("Favorite date", "Shown only on your own profile", 'data-edit="1"', `<span class="s-value">${esc(me().favDate)}</span>`)}
        </div>
        <div class="pref-block mt-4">
          <h3>Password</h3>
          <div class="pref-list">${rowBtn("Change password", "Argon2id hashing · sign out other sessions", 'data-password="1"')}</div>
        </div>
        <div class="pref-block">
          <h3>Your data</h3>
          <div class="pref-list">
            ${rowBtn("Export my data", "Posts, stories, wallet, Aura and settings", 'data-export="1"')}
            ${rowBtn("Deactivate account", "Hide your profile and content", 'data-deactivate="1"')}
          </div>
          <div class="notice notice-danger mt-3">${ui.icon("alert", 16)}<div><strong>Deletion is permanent.</strong> Deleting removes your posts, stories and media. Moderation or legal holds can delay specific items.</div></div>
          <button class="btn btn-destructive btn-block mt-2" type="button" data-delete>Delete account</button>
        </div>`,
      mount: (c) => {
        c.body.querySelectorAll("[data-contact]").forEach((b) =>
          b.addEventListener("click", () => S.contactSheet(b.dataset.contact))
        );
        btn("[data-dob]", () => S.ageInfo(), c.body);
        btn("[data-edit]", () => { c.close(); S.editProfile(); }, c.body);
        btn("[data-password]", () => S.changePassword(), c.body);
        btn("[data-export]", () => {
          f.downloadJSON("anonimosxd-my-data.json", {
            exportedAt: new Date().toISOString(),
            account: { username: me().username, phone: me().phone, email: me().email, birthdate: me().birthdate, joined: me().joined, age: me().age },
            aura: me().aura,
            points: me().points,
            auraLedger: s.auraLedger,
            wallet: s.walletTx,
            posts: s.posts.filter((p) => p.kind === "post" && p.user === me().username),
            stories: s.stories.filter((x) => x.user === me().username),
            hires: s.hires.filter((h) => h.username === me().username),
            settings: s.settings,
          });
          ui.toast("Export downloaded");
        }, c.body);
        btn("[data-deactivate]", () => S.deactivate(), c.body);
        btn("[data-delete]", () => S.deleteAccount(), c.body);
      },
    });
    if (!ctrl) return;
  };

  S.contactSheet = function (kind) {
    const isPhone = kind === "phone";
    const current = isPhone ? me().phone || "+880 1712-345678" : me().email || "nadia.rahman@example.com";
    sheet({
      title: isPhone ? "Phone number" : "Email address",
      sub: "Private · never shown to other users or Admins",
      body: `<div class="field">
          <label for="contact-val">${isPhone ? "Mobile" : "Email"}</label>
          <input id="contact-val" class="input" value="${esc(current)}" data-autofocus>
          <div class="field-hint">${isPhone ? "Bangladeshi numbers, with country code." : "Used for receipts, recovery and login alerts."}</div>
          <div class="err" data-contact-err></div>
        </div>
        <div class="notice">${ui.icon("lock", 16)}<div><strong>Who can read this.</strong> You, and the auth service for OTP delivery. The Admin data role has no column access to phone or email.</div></div>`,
      foot: `<button class="btn btn-outline" type="button" data-x-close>Cancel</button><button class="btn btn-primary" type="button" data-save>Save</button>`,
      mount: (c) => {
        btn("[data-save]", () => {
          const val = c.body.querySelector("#contact-val").value.trim();
          const err = c.body.querySelector("[data-contact-err]");
          if (isPhone && !/^\+?[0-9][0-9\s-]{8,}$/.test(val)) { err.textContent = "Enter a valid phone number."; return; }
          if (!isPhone && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) { err.textContent = "Enter a valid email address."; return; }
          if (isPhone) me().phone = val; else me().email = val;
          d.save();
          c.close();
          ui.toast(isPhone ? "Phone updated. Verify via OTP at next login." : "Email updated.");
        }, c.foot);
      },
    });
  };

  S.ageInfo = function () {
    sheet({
      title: "Age gate",
      sub: "Your date of birth: " + me().birthdate,
      body: `<div class="detail-list">
          <div class="detail-row"><dt>Minimum age</dt><dd>13 for an account</dd></div>
          <div class="detail-row"><dt>Under 18</dt><dd>No paid calls with strangers, no ads, Homies-only stories by default, stricter discovery. Therapy requires guardian consent.</dd></div>
          <div class="detail-row"><dt>Listener applications</dt><dd>18+ only</dd></div>
          <div class="detail-row"><dt>Enforcement</dt><dd>Computed server-side from your DOB on every request, never from the client.</dd></div>
        </div>
        <div class="notice mt-3">${ui.icon("shield", 16)}<div>To correct a birthdate, contact support with verification. Self-serve changes are disabled to prevent age-gate circumvention.</div></div>`,
    });
  };

  S.deactivate = async function () {
    const yes = await ui.confirm({
      title: "Deactivate account?",
      body: "Your profile and posts will be hidden. You can reactivate by logging in again. This demo does not lock you out.",
      confirmLabel: "Deactivate",
      danger: true,
    });
    if (!yes) return;
    st().deactivated = true;
    paint();
    ui.toast("Account deactivated (demo). Your content is hidden.");
  };

  S.deleteAccount = async function () {
    const yes = await ui.confirm({
      title: "Delete account permanently?",
      body: "This removes your posts, stories, highlights and chat history. Content under moderation review is retained until the case closes. This demo performs the deletion locally.",
      confirmLabel: "Delete everything",
      danger: true,
    });
    if (!yes) return;
    const s = st();
    const name = me().username;
    s.posts = s.posts.filter((p) => p.kind === "ad" || p.user !== name);
    s.stories = s.stories.filter((x) => x.user !== name);
    s.highlights = [];
    Object.keys(s.chats || {}).forEach((k) => delete s.chats[k]);
    s.homieRequests = [];
    s.relationshipRequests = [];
    s.homies = [];
    d.save();
    ui.closeSheet();
    location.hash = "#/stories";
    paint(false);
    ui.toast("Account deleted (demo). Local content removed.");
  };

  S.editProfile = function () {
    const s = st();
    sheet({
      title: "Edit profile",
      sub: "No photos. No real identity. Just you.",
      body: `<form data-profile novalidate>
          <div class="field"><label for="pf-fav">Favorite date</label><input id="pf-fav" class="input" maxlength="40" value="${esc(s.me.favDate)}" placeholder="9 June"></div>
          <div class="field"><label for="pf-hobbies">Hobbies</label><input id="pf-hobbies" class="input" maxlength="80" value="${esc(s.me.hobbies)}"></div>
          <div class="field-row">
            <div class="field"><label for="pf-movie">Favorite movie</label><input id="pf-movie" class="input" maxlength="60" value="${esc(s.me.movie)}"></div>
            <div class="field"><label for="pf-game">Favorite game</label><input id="pf-game" class="input" maxlength="60" value="${esc(s.me.game)}"></div>
          </div>
          <div class="field"><label for="pf-actor">Favorite actor</label><input id="pf-actor" class="input" maxlength="60" value="${esc(s.me.actor)}"></div>
          <div class="notice">${ui.icon("lock", 16)}<div><strong>About you is visible on your profile.</strong> Birthdate and contact details stay private. Under-18 accounts show these details to Homies only.</div></div>
        </form>`,
      foot: `<button class="btn btn-outline" type="button" data-x-close>Cancel</button><button class="btn btn-primary" type="button" data-save>Save profile</button>`,
      mount: (c) => {
        btn("[data-save]", () => {
          s.me.favDate = c.body.querySelector("#pf-fav").value.trim() || s.me.favDate;
          s.me.hobbies = c.body.querySelector("#pf-hobbies").value.trim();
          s.me.movie = c.body.querySelector("#pf-movie").value.trim();
          s.me.game = c.body.querySelector("#pf-game").value.trim();
          s.me.actor = c.body.querySelector("#pf-actor").value.trim();
          d.save();
          c.close();
          paint();
          ui.toast("Profile updated");
        }, c.foot);
      },
    });
  };

  S.changePassword = function () {
    sheet({
      title: "Change password",
      sub: "Argon2id · other sessions can be signed out",
      body: `<form data-pw novalidate>
        <div class="field"><label for="pw-current">Current password</label><input id="pw-current" class="input" type="password" autocomplete="current-password"></div>
        <div class="field"><label for="pw-new">New password</label><input id="pw-new" class="input" type="password" autocomplete="new-password"><div class="field-hint">At least 8 characters. A passphrase is stronger.</div></div>
        <div class="field"><label for="pw-again">Confirm new password</label><input id="pw-again" class="input" type="password" autocomplete="new-password"></div>
        <label class="check mt-1"><input type="checkbox" data-signout checked><span>Sign out other devices</span></label>
        <div class="err mt-2" data-pw-err></div>
        <div class="notice mt-3">${ui.icon("info", 16)}<div>Demo only — no password is stored or sent anywhere.</div></div>
      </form>`,
      foot: `<button class="btn btn-outline" type="button" data-x-close>Cancel</button><button class="btn btn-primary" type="button" data-save>Update password</button>`,
      mount: (c) => {
        btn("[data-save]", () => {
          const cur = c.body.querySelector("#pw-current").value;
          const next = c.body.querySelector("#pw-new").value;
          const again = c.body.querySelector("#pw-again").value;
          const err = c.body.querySelector("[data-pw-err]");
          if (!cur) { err.textContent = "Enter your current password."; return; }
          if (next.length < 8) { err.textContent = "Use at least 8 characters."; return; }
          if (next !== again) { err.textContent = "The new passwords don’t match."; return; }
          if (c.body.querySelector("[data-signout]").checked) S.revokeOthers(true);
          c.close();
          ui.toast("Password updated. Other sessions signed out.");
        }, c.foot);
      },
    });
  };

  /* =========================================================
     Security
     ========================================================= */
  S.security = function () {
    const s = st();
    s.sessions = s.sessions || [
      { id: "sd1", label: "Chrome · Windows", place: "Dhaka, BD", last: "Active now", current: true },
      { id: "sd2", label: "Safari · iPhone 15", place: "Dhaka, BD", last: "2h ago" },
      { id: "sd3", label: "Chrome · Android", place: "Chattogram, BD", last: "3d ago" },
    ];
    const ctrl = sheet({
      title: "Security & login",
      sub: "You are anonymous. Your account still needs to be safe.",
      body: `<div class="pref-block">
          <h3>Two-factor authentication</h3>
          <div class="pref-list">
            ${sw("Authenticator app", me().twoFA ? "On · codes every 30 seconds" : "Off · strongly recommended", "me.twoFA", me().twoFA)}
            ${sw("New-device alerts", "Email or SMS when a new device signs in", "settings.loginAlerts", s.settings.loginAlerts)}
          </div>
          <p class="field-hint mt-1">Mandatory for Listeners, Healers, Therapists and every admin role. Enforced at login, not in the UI.</p>
        </div>

        <div class="pref-block">
          <h3>Password</h3>
          <div class="pref-list">${rowBtn("Change password", "Argon2id hashing · rate-limited attempts", 'data-password="1"')}</div>
        </div>

        <div class="pref-block">
          <h3>Devices & sessions</h3>
          <div class="pref-list">
            ${s.sessions
              .map(
                (sess) => `<div class="pref-line">
                  <span class="p-main"><span class="p-title">${esc(sess.label)} ${sess.current ? ui.badge("This device", "badge-ok") : ""}</span>
                  <span class="p-sub">${esc(sess.place)} · ${esc(sess.last)}</span></span>
                  ${sess.current ? "" : `<button class="text-btn" type="button" data-revoke="${sess.id}">Revoke</button>`}
                </div>`
              )
              .join("")}
          </div>
          <button class="btn btn-outline btn-block mt-2" type="button" data-revoke-all>Log out all other devices</button>
        </div>

        <div class="pref-block">
          <h3>Recovery</h3>
          <div class="pref-list">
            ${rowBtn("Recovery email", "Used only if you lose access", 'data-contact="email"')}
            ${rowBtn("Account lockout", "5 failed attempts → 15-minute cooldown + CAPTCHA", 'data-lock="1"')}
          </div>
        </div>`,
      mount: (c) => {
        bindToggles(c, (inp) => {
          if (inp.dataset.toggle === "me.twoFA") {
            if (inp.checked) {
              inp.checked = false;
              me().twoFA = false;
              d.save();
              S.setup2FA(() => { paint(); });
              return;
            }
            if (me().isListener || me().isHealer) {
              inp.checked = true;
              me().twoFA = true;
              d.save();
              ui.toast("2FA is mandatory for your role and can’t be disabled.");
              return;
            }
            me().twoFA = false;
            d.save();
            ui.toast("Two-factor authentication turned off");
            paint();
            return;
          }
          ui.toast("Security preference saved");
        });
        btn("[data-password]", () => S.changePassword(), c.body);
        c.body.querySelectorAll("[data-revoke]").forEach((b) =>
          b.addEventListener("click", async () => {
            const yes = await ui.confirm({ title: "Revoke this session?", body: "That device will need to sign in again with your password and OTP.", confirmLabel: "Revoke", danger: true });
            if (!yes) return;
            s.sessions = s.sessions.filter((x) => x.id !== b.dataset.revoke);
            d.save();
            c.close();
            S.security();
            ui.toast("Session revoked");
          })
        );
        btn("[data-revoke-all]", async () => {
          const yes = await ui.confirm({ title: "Log out everywhere else?", body: "All other devices will be signed out immediately.", confirmLabel: "Log out others", danger: true });
          if (!yes) return;
          S.revokeOthers(false);
          c.close();
          S.security();
          ui.toast("All other sessions signed out");
        }, c.body);
        c.body.querySelectorAll("[data-contact]").forEach((b) => b.addEventListener("click", () => S.contactSheet(b.dataset.contact)));
        btn("[data-lock]", () => sheet({
          title: "Account lockout",
          body: `<p class="subtle" style="font-size:13.5px;line-height:1.6">After 5 failed attempts, sign-in is paused for 15 minutes and a CAPTCHA appears. Recovery uses your verified email or phone, plus a one-time code. Support can never bypass 2FA for role accounts.</p>`,
        }), c.body);
      },
    });
    if (!ctrl) return;
  };

  S.revokeOthers = function (quiet) {
    const s = st();
    s.sessions = (s.sessions || []).filter((x) => x.current);
    d.save();
    if (!quiet) ui.toast("Other sessions signed out");
  };

  S.setup2FA = function (after) {
    const ctrl = sheet({
      title: "Set up 2FA",
      sub: "Authenticator app · demo code 123456",
      body: `<div class="center-block"><div class="success-icon brand">${ui.icon("shield", 24)}</div>
          <h3>Scan, then enter a code</h3>
          <p>In production, scan a QR code with an authenticator app. For this demo, enter <strong>123456</strong>.</p></div>
        <div class="field mt-3"><label for="otp-code">6-digit code</label>
          <input id="otp-code" class="input" inputmode="numeric" maxlength="6" placeholder="000000" data-autofocus>
          <div class="err" data-otp-err></div>
        </div>
        <div class="notice">${ui.icon("key", 16)}<div>Recovery codes are shown once after setup. Store them somewhere offline.</div></div>`,
      foot: `<button class="btn btn-outline" type="button" data-x-close>Cancel</button><button class="btn btn-primary" type="button" data-verify>Verify & enable</button>`,
      onClose: () => {},
      mount: (c) => {
        btn("[data-verify]", () => {
          const val = c.body.querySelector("#otp-code").value.trim();
          if (val !== "123456") {
            c.body.querySelector("[data-otp-err]").textContent = "That code doesn’t match. Demo code: 123456.";
            return;
          }
          me().twoFA = true;
          d.save();
          c.close();
          ui.toast("Two-factor authentication enabled");
          if (A.updateChrome) A.updateChrome();
          if (after) after();
        }, c.foot);
      },
    });
    if (!ctrl) return;
  };

  /* =========================================================
     Notifications
     ========================================================= */
  S.notifications = function () {
    const n = st().settings.notifications;
    const ctrl = sheet({
      title: "Notifications",
      sub: "Fewer interruptions, more care",
      body: `<div class="pref-block">
        <h3>In-app</h3>
        <div class="pref-list">
          ${sw("Reactions and W’s", "Someone reacted to your post or story", "settings.notifications.reactions", n.reactions)}
          ${sw("Comments", "Kind replies on your posts", "settings.notifications.comments", n.comments)}
          ${sw("Homie requests", "New requests, Bench and relationship labels", "settings.notifications.homies", n.homies)}
          ${sw("Story views", "When someone views your story", "settings.notifications.storyViews", n.storyViews)}
        </div>
      </div>
      <div class="pref-block">
        <h3>Outside the app</h3>
        <div class="pref-list">
          ${sw("Email", "Receipts and account security only", "settings.notifications.email", n.email)}
          ${sw("SMS", "Login codes and safety alerts", "settings.notifications.sms", n.sms)}
          ${sw("Quiet hours", "10pm – 8am · no non-urgent notifications", "settings.quietHours", st().settings.quietHours)}
        </div>
      </div>
      <div class="notice">${ui.icon("info", 16)}<div>Crisis and account-security alerts are never silenced. Notifications never include message contents.</div></div>`,
      mount: (c) => bindToggles(c),
    });
    if (!ctrl) return;
  };

  /* =========================================================
     Privacy
     ========================================================= */
  S.privacy = function () {
    const p = st().settings.privacy;
    const sel = (label, sub, key, options) => `<div class="pref-line">
      <span class="p-main"><span class="p-title">${label}</span><span class="p-sub">${sub}</span></span>
      <select class="select" data-pref="${key}" aria-label="${label}">
        ${options.map((o) => `<option ${p[key] === o ? "selected" : ""}>${o}</option>`).join("")}
      </select>
    </div>`;
    const ctrl = sheet({
      title: "Privacy",
      sub: "Who can see, find, call and request you",
      body: `<div class="pref-block">
        <h3>Discovery</h3>
        <div class="pref-list">
          ${sel("Find me", "Search by anonymous username", "search", ["Everyone", "Homies only", "Nobody"])}
          ${sel("Homie requests", "Vibe Checks and requests", "requests", ["Everyone", "Homies of Homies", "Nobody"])}
          ${sel("Profile details", "Hobbies, favorite movie, favorite date", "profileDetails", ["Everyone", "Homies", "Nobody"])}
          ${sel("Aura", "Reputation score visibility", "auraVisible", ["Everyone", "Homies", "Nobody"])}
        </div>
      </div>
      <div class="pref-block">
        <h3>Content & contact</h3>
        <div class="pref-list">
          ${sel("Default post audience", "Can be changed per post", "posts", ["Public", "Homies only", "Only me"])}
          ${sel("Default story audience", "Can be changed per story", "storyAudience", ["Public", "Homies only", "Only me"])}
          ${sel("Calls", "Who can start a Homie call", "calls", ["Everyone", "Homies", "Nobody"])}
        </div>
      </div>
      <div class="notice">${ui.icon("lock", 16)}<div><strong>Contact details are never discoverable.</strong> Phone, email and date of birth are structurally excluded from every public API and the Admin data role.</div></div>`,
      mount: (c) => bindSelects(c),
    });
    if (!ctrl) return;
  };

  S.storyPrivacy = function () {
    const s = st();
    const ctrl = sheet({
      title: "Story privacy",
      sub: "24 hours, on your terms",
      body: `<div class="pref-block">
        <h3>Default audience</h3>
        <div class="pref-list">
          <div class="pref-line"><span class="p-main"><span class="p-title">New stories</span><span class="p-sub">${me().age < 18 ? "Under 18 · Homies only is enforced" : "You can still change it per story"}</span></span>
            <select class="select" data-story-aud aria-label="Default story audience" ${me().age < 18 ? "disabled" : ""}>
              ${["Public", "Homies only", "Only me"].map((v) => `<option ${((s.settings.privacy.storyAudience || "Public") === v) ? "selected" : ""}>${v}</option>`).join("")}
            </select></div>
        </div>
      </div>
      <div class="pref-block">
        <h3>Receipts</h3>
        <div class="pref-list">
          ${sw("View receipts", "See who viewed your stories. Turning this off means you can’t see viewers either.", "settings.storyReceipts", s.settings.storyReceipts)}
          ${sw("Private archive", "Keep expired stories visible only to you for 30 days", "settings.privateArchive", s.settings.privateArchive)}
        </div>
      </div>
      <div class="pref-block">
        <h3>Hidden people</h3>
        <div class="pref-list">
          ${s.mutes.length
            ? s.mutes.map((u) => `<div class="pref-line"><span class="p-main"><span class="p-title">${esc(u)}</span><span class="p-sub">Muted · stories hidden</span></span><button class="text-btn" type="button" data-unmute="${esc(u)}">Unmute</button></div>`).join("")
            : `<div class="pref-line"><span class="p-sub">No one is muted. You can mute from any story menu.</span></div>`}
        </div>
      </div>
      <div class="pref-block">
        <h3>Seeing stories</h3>
        <div class="pref-list">
          <div class="pref-line"><span class="p-main"><span class="p-title">Reset seen rings</span><span class="p-sub">Show every active story as unseen again</span></span><button class="btn btn-outline btn-sm" type="button" data-reset-seen>Reset</button></div>
        </div>
      </div>
      <div class="notice">${ui.icon("eye", 16)}<div>Screenshots and recordings can’t be fully prevented. We won’t claim otherwise — view receipts only show anonymous usernames.</div></div>`,
      mount: (c) => {
        bindToggles(c);
        const sel = c.body.querySelector("[data-story-aud]");
        if (sel) sel.addEventListener("change", () => {
          st().settings.privacy.storyAudience = sel.value;
          d.save();
          ui.toast("Default story audience updated");
        });
        c.body.querySelectorAll("[data-unmute]").forEach((b) => b.addEventListener("click", () => {
          st().mutes = st().mutes.filter((u) => u !== b.dataset.unmute);
          d.save();
          c.close();
          S.storyPrivacy();
          paint();
          ui.toast("Unmuted");
        }));
        btn("[data-reset-seen]", () => {
          st().stories.forEach((x) => { if (x.user !== me().username) x.seen = false; });
          d.save();
          c.close();
          paint();
          ui.toast("Seen rings reset");
        }, c.body);
      },
    });
    if (!ctrl) return;
  };

  S.therapyPrivacy = function () {
    const hires = d.myTherapists();
    const ctrl = sheet({
      title: "Therapy privacy",
      sub: "Who holds your hire details and intake",
      body: `<div class="notice mb-3">${ui.icon("lock", 16)}<div><strong>Admins cannot read this data.</strong> Contact name, phone and intake answers are encrypted with therapist keys. The Admin database role has no column privileges or decryption ability.</div></div>
        <div class="pref-block">
          <h3>Who can read what</h3>
          <div class="detail-list">
            <div class="detail-row"><dt>Session and fee</dt><dd>You · therapist · Admin finance (no identity)</dd></div>
            <div class="detail-row"><dt>Name & phone</dt><dd>You · the one therapist you hired · never Admin</dd></div>
            <div class="detail-row"><dt>Intake & notes</dt><dd>You (copy) · therapist (encrypted at rest) · never Admin</dd></div>
            <div class="detail-row"><dt>Therapy notes</dt><dd>Therapist only · not even platform support</dd></div>
          </div>
        </div>
        <div class="pref-block">
          <h3>Your therapy records</h3>
          <div class="pref-list">
            ${hires.length
              ? hires.map((h) => `<div class="pref-line"><span class="p-main"><span class="p-title">${esc(h.id)} · ${esc(h.therapistName)}</span><span class="p-sub">${esc(statusCopy(h))} · ${ui.money(h.fee)}</span></span><button class="text-btn" type="button" data-record="${esc(h.id)}">View</button></div>`).join("")
              : `<div class="pref-line"><span class="p-sub">You haven’t hired a therapist yet.</span></div>`}
          </div>
          <div class="flow-actions mt-2">
            <button class="btn btn-outline btn-sm" type="button" data-export-therapy>${ui.icon("download", 14)} Export records</button>
            <button class="btn btn-outline btn-sm" type="button" data-admin-test>Test Admin visibility</button>
          </div>
        </div>
        <div class="pref-block">
          <h3>Retention</h3>
          <div class="pref-list">
            <div class="pref-line"><span class="p-main"><span class="p-title">Intake retention</span><span class="p-sub">Kept while the care relationship is active, then deleted on request</span></span></div>
            <div class="pref-line"><span class="p-main"><span class="p-title">Delete intake data</span><span class="p-sub">Remove contact and intake from completed hires</span></span><button class="btn btn-outline btn-sm" type="button" data-wipe>Delete</button></div>
          </div>
        </div>`,
      mount: (c) => {
        c.body.querySelectorAll("[data-record]").forEach((b) => b.addEventListener("click", () => S.hireReceipt(b.dataset.record)));
        btn("[data-export-therapy]", () => {
          f.downloadJSON("anonimosxd-therapy-records.json", hires.map((h) => ({ id: h.id, therapist: h.therapistName, status: h.status, fee: h.fee, contact: h.contact, intake: h.intake, createdAt: h.createdAt })));
          ui.toast("Therapy records exported");
        }, c.body);
        btn("[data-admin-test]", () => S.adminVisibilityTest(), c.body);
        btn("[data-wipe]", async () => {
          const yes = await ui.confirm({ title: "Delete intake data?", body: "Contact details and intake answers for completed hires will be removed. Session receipts stay for finance.", confirmLabel: "Delete intake", danger: true });
          if (!yes) return;
          hires.filter((h) => h.status === "completed").forEach((h) => { h.contact = null; h.intake = null; });
          d.save();
          c.close();
          S.therapyPrivacy();
          paint();
          ui.toast("Intake data removed from completed hires");
        }, c.body);
      },
    });
    if (!ctrl) return;
  };

  S.adminVisibilityTest = function () {
    sheet({
      title: "Admin data access test",
      sub: "What the Admin role can read",
      body: `<div class="notice notice-ok">${ui.icon("shield", 16)}<div><strong>Blocked.</strong> The Admin service connects with a restricted role. Contact name, phone, DOB, intake and therapy notes are not granted at the column level.</div></div>
        <div class="preview-table" style="margin-top:12px;border:1px solid var(--line);border-radius:10px;overflow:hidden">
          <div class="pref-line"><span class="p-main"><span class="p-title">Hire ID, fee, escrow</span><span class="p-sub">Readable · needed for finance</span></span>${ui.badge("Granted", "badge-ok")}</div>
          <div class="pref-line"><span class="p-main"><span class="p-title">Therapist public profile</span><span class="p-sub">Readable · already public</span></span>${ui.badge("Granted", "badge-ok")}</div>
          <div class="pref-line"><span class="p-main"><span class="p-title">Hire contact name / phone</span><span class="p-sub">Column privilege withheld</span></span>${ui.badge("Blocked", "badge-danger")}</div>
          <div class="pref-line"><span class="p-main"><span class="p-title">Intake answers</span><span class="p-sub">Encrypted · Admin key cannot decrypt</span></span>${ui.badge("Blocked", "badge-danger")}</div>
          <div class="pref-line"><span class="p-main"><span class="p-title">Therapy notes</span><span class="p-sub">Therapist-only envelope</span></span>${ui.badge("Blocked", "badge-danger")}</div>
        </div>
        <p class="field-hint mt-3">This is enforced by the database and key custody, not by hiding columns in the UI.</p>`,
    });
  };

  /* =========================================================
     Blocking
     ========================================================= */
  S.blocking = function () {
    const s = st();
    const ctrl = sheet({
      title: "Blocking & mutes",
      sub: "Boundaries without drama",
      body: `<div class="pref-block">
        <h3>Blocked · ${s.blocks.length}</h3>
        <div class="pref-list">
          ${s.blocks.length
            ? s.blocks.map((u) => `<div class="pref-line"><span class="p-main"><span class="p-title">${esc(u)}</span><span class="p-sub">Can’t see or reach you</span></span><button class="text-btn" type="button" data-unblock="${esc(u)}">Unblock</button></div>`).join("")
            : `<div class="pref-line"><span class="p-sub">No one is blocked.</span></div>`}
        </div>
      </div>
      <div class="pref-block">
        <h3>Muted · ${s.mutes.length}</h3>
        <div class="pref-list">
          ${s.mutes.length
            ? s.mutes.map((u) => `<div class="pref-line"><span class="p-main"><span class="p-title">${esc(u)}</span><span class="p-sub">Stories hidden · posts still visible</span></span><button class="text-btn" type="button" data-unmute="${esc(u)}">Unmute</button></div>`).join("")
            : `<div class="pref-line"><span class="p-sub">No one is muted.</span></div>`}
        </div>
      </div>
      <div class="pref-block">
        <h3>Cut off · ${s.cutOffs.length}</h3>
        <div class="pref-list">
          ${s.cutOffs.length
            ? s.cutOffs.map((u) => `<div class="pref-line"><span class="p-main"><span class="p-title">${esc(u)}</span><span class="p-sub">Connection ended quietly</span></span><button class="text-btn" type="button" data-uncut="${esc(u)}">Restore</button></div>`).join("")
            : `<div class="pref-line"><span class="p-sub">No quiet cut-offs.</span></div>`}
        </div>
      </div>
      <div class="pref-block">
        <h3>Block by username</h3>
        <form data-block-form class="row" novalidate style="gap:7px">
          <input class="input" placeholder="Memos-XXXXXX" aria-label="Username to block" data-block-input style="flex:1">
          <button class="btn btn-destructive btn-sm" type="submit">Block</button>
        </form>
        <div class="err mt-1" data-block-err></div>
      </div>
      <div class="notice">${ui.icon("info", 16)}<div>Blocking is mutual invisibility. Cut off ends a connection without telling the other person. Reports stay private.</div></div>`,
      mount: (c) => {
        const refresh = () => { c.close(); S.blocking(); paint(); };
        c.body.querySelectorAll("[data-unblock]").forEach((b) => b.addEventListener("click", () => {
          st().blocks = st().blocks.filter((u) => u !== b.dataset.unblock);
          d.save(); refresh(); ui.toast("Unblocked");
        }));
        c.body.querySelectorAll("[data-unmute]").forEach((b) => b.addEventListener("click", () => {
          st().mutes = st().mutes.filter((u) => u !== b.dataset.unmute);
          d.save(); refresh(); ui.toast("Unmuted");
        }));
        c.body.querySelectorAll("[data-uncut]").forEach((b) => b.addEventListener("click", () => {
          st().cutOffs = st().cutOffs.filter((u) => u !== b.dataset.uncut);
          d.save(); refresh(); ui.toast("Connection restored");
        }));
        const form = c.body.querySelector("[data-block-form]");
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const val = form.querySelector("[data-block-input]").value.trim();
          const err = c.body.querySelector("[data-block-err]");
          if (!/^(Memos|Femos)-[A-Z0-9]{6}$/i.test(val)) { err.textContent = "Enter a full username, like Memos-48K2QX."; return; }
          if (val === me().username) { err.textContent = "You can’t block yourself."; return; }
          if (!st().blocks.includes(val)) st().blocks.push(val);
          st().homies = st().homies.filter((u) => u !== val);
          d.save();
          refresh();
          ui.toast(`Blocked ${val}`);
        });
      },
    });
    if (!ctrl) return;
  };

  /* =========================================================
     Content & safety
     ========================================================= */
  S.safety = function () {
    const s = st();
    const mine = s.reports.filter((r) => r.reporter === me().username);
    const ctrl = sheet({
      title: "Content & safety",
      sub: "Filters, hidden words and your reports",
      body: `<div class="pref-block">
        <h3>Filters</h3>
        <div class="pref-list">
          ${sw("Sensitive content filter", "Reduce graphic or distressing text in the feed", "settings.sensitiveFilter", s.settings.sensitiveFilter)}
          ${sw("Kind comments", "Toxicity check before a comment posts", "settings.kindComments", s.settings.kindComments !== false)}
        </div>
      </div>
      <div class="pref-block">
        <h3>Hidden words</h3>
        <div class="chips mb-2" data-word-chips>
          ${(s.settings.mutedWords || []).map((w) => `<button class="chip" type="button" data-word="${esc(w)}" aria-label="Remove hidden word ${esc(w)}">${esc(w)} ×</button>`).join("") || `<span class="field-hint">No hidden words yet.</span>`}
        </div>
        <form class="row" data-word-form style="gap:7px">
          <input class="input" maxlength="24" placeholder="Add a word or phrase" aria-label="Add a hidden word" style="flex:1">
          <button class="btn btn-outline btn-sm" type="submit">Add</button>
        </form>
        <p class="field-hint mt-1">Hidden words filter your feed and comments. They never notify the other person.</p>
      </div>
      <div class="pref-block">
        <h3>Your reports</h3>
        <div class="pref-list">
          ${mine.length
            ? mine.slice(0, 6).map((r) => `<div class="pref-line"><span class="p-main"><span class="p-title">${esc(r.id)} · ${esc(r.reason)}</span><span class="p-sub">${ui.timeAgo(r.at)} · ${esc(r.status)}</span></span>${ui.badge(r.status === "open" ? "In review" : "Closed", r.status === "open" ? "badge-warn" : "badge-ok")}</div>`).join("")
            : `<div class="pref-line"><span class="p-sub">You haven’t reported anything. That’s okay.</span></div>`}
        </div>
      </div>
      <div class="notice notice-warm">${ui.icon("heart", 16)}<div><strong>If you’re struggling right now,</strong> you don’t have to use a report form. <button class="inline-link" type="button" data-crisis style="font-size:inherit">Open crisis support</button></div></div>`,
      mount: (c) => {
        bindToggles(c);
        const renderWords = () => {
          c.body.querySelector("[data-word-chips]").innerHTML = (st().settings.mutedWords || []).map((w) => `<button class="chip" type="button" data-word="${esc(w)}" aria-label="Remove hidden word ${esc(w)}">${esc(w)} ×</button>`).join("") || `<span class="field-hint">No hidden words yet.</span>`;
          bindWords();
        };
        const bindWords = () => {
          c.body.querySelectorAll("[data-word]").forEach((b) => b.addEventListener("click", () => {
            st().settings.mutedWords = (st().settings.mutedWords || []).filter((w) => w !== b.dataset.word);
            d.save(); renderWords(); ui.toast("Hidden word removed");
          }));
        };
        bindWords();
        const form = c.body.querySelector("[data-word-form]");
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const inp = form.querySelector("input");
          const word = inp.value.trim();
          if (!word) return;
          st().settings.mutedWords = st().settings.mutedWords || [];
          if (!st().settings.mutedWords.includes(word)) st().settings.mutedWords.push(word);
          d.save(); inp.value = ""; renderWords(); ui.toast("Hidden word added");
        });
        btn("[data-crisis]", () => f.crisis(), c.body);
      },
    });
    if (!ctrl) return;
  };

  /* =========================================================
     Ads / campaigns
     ========================================================= */
  S.ads = function () {
    const s = st();
    const campaigns = s.campaigns || [];
    const ctrl = sheet({
      title: "Ads",
      sub: "Text-only, no health targeting",
      body: `<div class="panel-soft mb-3">
          <div class="spread"><div><div class="kicker">Ad rewards today</div><div class="strong" style="font-size:18px">${Math.max(0, s.daily.adsCap - s.daily.adsWatched)} of ${s.daily.adsCap} left</div></div>
          <button class="btn btn-outline btn-sm" type="button" data-ad ${s.daily.adsWatched >= s.daily.adsCap ? "disabled" : ""}>Watch · +${s.daily.adPoints}</button></div>
        </div>
        <div class="pref-block">
          <h3>Preferences</h3>
          <div class="pref-list">
            ${sw("Ad personalization", "Based on region and interests only. Never therapy, stories or crisis content.", "settings.adPersonalization", s.settings.adPersonalization)}
            ${sw("Hide all ads", "Paid accounts can turn off feed ads", "settings.hideAds", s.settings.hideAds)}
          </div>
          <p class="field-hint mt-1">Under-18 accounts see no ads. Therapy and story content are never used for targeting.</p>
        </div>
        <div class="pref-block">
          <h3>Your campaigns</h3>
          <div class="pref-list">
            ${campaigns.length
              ? campaigns.map((c) => `<div class="pref-line"><span class="p-main"><span class="p-title">${esc(c.headline)}</span><span class="p-sub">${ui.n(c.budget)} pts · ${esc(c.status)} · ${ui.timeAgo(c.at)}</span></span>${ui.badge(c.status === "in_review" ? "In review" : c.status, c.status === "in_review" ? "badge-warn" : "badge-ok")}</div>`).join("")
              : `<div class="pref-line"><span class="p-sub">No campaigns yet. Text-only and reviewed before they run.</span></div>`}
          </div>
          <button class="btn btn-primary btn-sm mt-2" type="button" data-new-campaign>Create a campaign</button>
        </div>
        <div class="notice">${ui.icon("info", 16)}<div>Ads are text-only — no images, no avatars. Campaigns spend Aura Points; prices are computed server-side.</div></div>`,
      mount: (c) => {
        bindToggles(c);
        btn("[data-ad]", () => { c.close(); f.rewardAd(); }, c.body);
        btn("[data-new-campaign]", () => { c.close(); S.createCampaign(); }, c.body);
      },
    });
    if (!ctrl) return;
  };

  S.createCampaign = function () {
    let budget = 100;
    const ctrl = sheet({
      title: "New campaign",
      sub: "Text-only · reviewed before it runs",
      body: `<form data-campaign novalidate>
        <div class="field"><label for="cmp-head">Headline</label><input id="cmp-head" class="input" maxlength="70" placeholder="A short, honest headline"><div class="field-hint"><span data-head-count>0</span>/70</div></div>
        <div class="field"><label for="cmp-body">Body</label><textarea id="cmp-body" class="textarea" maxlength="180" placeholder="What are you offering? Links and phone numbers aren’t allowed."></textarea><div class="field-hint"><span data-body-count>0</span>/180</div></div>
        <div class="field"><label>Budget</label>
          <div class="chips" role="group" aria-label="Campaign budget">
            ${[100, 300, 500].map((n) => `<button class="chip" type="button" data-budget="${n}" aria-pressed="${n === 100}">${n} pts · ${ui.money(n === 100 ? 90 : n === 300 ? 240 : 380)}</button>`).join("")}
          </div>
          <div class="field-hint">Your balance: ${ui.n(me().points)} points. Minimum 100.</div>
        </div>
        <label class="check"><input type="checkbox" data-policy><span>I confirm this ad has no medical claims, no images and no targeting of therapy or story content.</span></label>
        <div class="err mt-2" data-cmp-err></div>
        <div class="notice mt-3">${ui.icon("shield", 16)}<div>Campaigns are reviewed by moderators. Rejected campaigns refund the full budget to your wallet within minutes.</div></div>
      </form>`,
      foot: `<button class="btn btn-outline" type="button" data-x-close>Cancel</button><button class="btn btn-primary" type="button" data-submit>Pay & submit</button>`,
      mount: (c) => {
        const head = c.body.querySelector("#cmp-head");
        const body = c.body.querySelector("#cmp-body");
        head.addEventListener("input", () => { c.body.querySelector("[data-head-count]").textContent = head.value.length; });
        body.addEventListener("input", () => { c.body.querySelector("[data-body-count]").textContent = body.value.length; });
        c.body.querySelectorAll("[data-budget]").forEach((b) => b.addEventListener("click", () => {
          budget = Number(b.dataset.budget);
          c.body.querySelectorAll("[data-budget]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        }));
        btn("[data-submit]", () => {
          const err = c.body.querySelector("[data-cmp-err]");
          const h = head.value.trim();
          const b = body.value.trim();
          const policy = c.body.querySelector("[data-policy]").checked;
          if (h.length < 8) { err.textContent = "Write a headline of at least 8 characters."; head.focus(); return; }
          if (b.length < 20) { err.textContent = "Write a body of at least 20 characters."; body.focus(); return; }
          if (/(https?:\/\/|www\.|(?:\+?880|0)1[3-9]\d{8})/i.test((h + " " + b).replace(/[\s-]/g, ""))) { err.textContent = "Links and phone numbers aren’t allowed in ads."; return; }
          if (!policy) { err.textContent = "Please confirm the ad policy."; return; }
          if (me().points < budget) {
            c.close();
            f.notEnough({ needed: budget, message: "Campaigns spend Aura Points up front. Top up, then submit your campaign again.", continueLabel: "Continue campaign", onDone: () => S.createCampaign() });
            return;
          }
          d.addPoints(-budget, "Ad campaign · " + h.slice(0, 30), "Text-only · in review");
          st().campaigns = st().campaigns || [];
          st().campaigns.unshift({ id: "CP-" + Math.floor(100 + Math.random() * 899), headline: h, body: b, budget, status: "in_review", at: Date.now() });
          d.save();
          if (A.updateChrome) A.updateChrome();
          c.close();
          sheet({
            title: "Campaign submitted",
            body: `<div class="center-block"><div class="success-icon brand">${ui.icon("check", 26)}</div><h3>In review</h3><p>Your text-only campaign is queued for moderation. If it’s rejected, the ${ui.n(budget)} points return automatically.</p>
              <div class="receipt"><div class="rb-line"><span>Budget</span><b>−${ui.n(budget)} pts</b></div><div class="rb-line"><span>Status</span><b>In review</b></div><div class="rb-line"><span>Balance</span><b>${ui.n(me().points)} pts</b></div></div></div>`,
            foot: `<button class="btn btn-primary" type="button" data-x-close>Done</button>`,
          });
          ui.toast("Campaign submitted for review");
        }, c.foot);
      },
    });
    if (!ctrl) return;
  };

  /* =========================================================
     Help / About
     ========================================================= */
  S.help = function () {
    const faqs = [
      ["Is my identity ever shown?", "No. People see only your anonymous username. Real details are limited to narrow, consented cases: Listener applications to Admin review, a therapist you hire, and public professional therapist profiles."],
      ["Who can read my chats?", "Only you and the other person. Admins cannot open conversations. Reported content is snapshotted for review."],
      ["How does Listener billing work?", "Buy a 30-minute pool for 100 Aura Points. Only connected seconds are deducted, per second. Calls under 15 seconds are free."],
      ["How do therapist payments work?", "Fees are paid in BDT through the gateway and held in escrow. If the therapist doesn’t accept within 48 hours, you’re refunded automatically."],
      ["What happens after 24 hours?", "Today’s Stories expire server-side. Media is deleted on a short retention schedule. Aura you earned stays."],
    ];
    const ctrl = sheet({
      title: "Help & support",
      sub: "Plain answers, real humans",
      body: `<div class="pref-block">
          <h3>Common questions</h3>
          <div>${faqs.map(([q, a]) => `<details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
        </div>
        <div class="pref-block">
          <h3>Community guidelines</h3>
          <div class="pref-list">
            <div class="pref-line"><span class="p-main"><span class="p-title">No real names, numbers or links</span><span class="p-sub">Protect your anonymity and everyone else’s</span></span></div>
            <div class="pref-line"><span class="p-main"><span class="p-title">No diagnosis or medication advice</span><span class="p-sub">Listeners are peers, not clinicians</span></span></div>
            <div class="pref-line"><span class="p-main"><span class="p-title">Crisis content is never public</span><span class="p-sub">It becomes a private support prompt</span></span></div>
          </div>
        </div>
        <div class="pref-block">
          <h3>Contact</h3>
          <form data-support novalidate>
            <div class="field"><label for="sup-topic">Topic</label>
              <select id="sup-topic" class="select">
                <option>Account access</option><option>Payments & refunds</option><option>Safety report</option><option>Therapy issue</option><option>Something else</option>
              </select>
            </div>
            <div class="field"><label for="sup-msg">Message</label><textarea id="sup-msg" class="textarea" maxlength="600" placeholder="What do you need help with?"></textarea><div class="err" data-sup-err></div></div>
            <button class="btn btn-primary btn-block" type="submit">Send to support</button>
          </form>
          <p class="field-hint mt-2">Typical reply within 24 hours. For immediate danger, call 999.</p>
        </div>
        <div class="notice notice-warm">${ui.icon("heart", 16)}<div><strong>Crisis support is always free.</strong> <button class="inline-link" type="button" data-crisis style="font-size:inherit">Open resources</button></div></div>`,
      mount: (c) => {
        btn("[data-crisis]", () => f.crisis(), c.body);
        const form = c.body.querySelector("[data-support]");
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const msg = form.querySelector("#sup-msg").value.trim();
          const err = c.body.querySelector("[data-sup-err]");
          if (msg.length < 10) { err.textContent = "Add a little more detail so we can help."; return; }
          c.close();
          sheet({
            title: "Message received",
            body: `<div class="center-block"><div class="success-icon brand">${ui.icon("check", 26)}</div><h3>Ticket SUP-${Math.floor(1000 + Math.random() * 8999)}</h3><p>Support will reply within 24 hours. We never include your contact details in the reply body.</p><div class="notice mt-3" style="text-align:left">${ui.icon("lock", 16)}<div>Support can’t read your chats or therapy notes.</div></div></div>`,
            foot: `<button class="btn btn-primary" type="button" data-x-close>Done</button>`,
          });
        });
      },
    });
    if (!ctrl) return;
  };

  S.about = function () {
    const ctrl = sheet({
      title: "About AnonimosXD",
      sub: "You are not alone · Everyone is anonymous",
      body: `<div class="center-block" style="padding:6px 0 12px">
          <div class="success-icon brand">${ui.icon("spark", 26)}</div>
          <h3>AnonimosXD</h3>
          <p>An anonymous social and mental-wellness platform, made for Bangladesh. Text-first, photo-free and private by architecture.</p>
        </div>
        <div class="detail-list">
          <div class="detail-row"><dt>Version</dt><dd>Demo 1.0 · local prototype</dd></div>
          <div class="detail-row"><dt>Theme</dt><dd>Maroon, white and black · light and dark</dd></div>
          <div class="detail-row"><dt>Market</dt><dd>Bangladesh · BDT · Bangla + English</dd></div>
          <div class="detail-row"><dt>Surfaces</dt><dd>User App · Listener Mode · Therapist Portal · Admin Panel</dd></div>
          <div class="detail-row"><dt>Privacy</dt><dd>Admin DB role cannot read phone, email, DOB, hire contact, intake or therapy notes.</dd></div>
        </div>
        <div class="pref-block mt-3">
          <h3>Explore the surfaces</h3>
          <div class="pref-list">
            ${rowBtn("Listener Mode", "Availability, inbox, minutes and payouts", 'data-nav="#/listener-mode/overview"')}
            ${rowBtn("Therapist Portal", "Requests, intake, sessions and earnings", 'data-nav="#/therapist-portal/requests"')}
            ${rowBtn("Admin Panel", "Restricted data path · allowlisted demo", 'data-nav="#/admin/overview"')}
          </div>
        </div>
        <div class="pref-block">
          <h3>This demo</h3>
          <div class="pref-list">
            ${rowBtn("Design notes", "How the eight golden rules are applied", 'data-notes="1"')}
            ${rowBtn("Download demo data", "Everything held in this browser", 'data-export="1"')}
          </div>
          <button class="btn btn-destructive btn-block mt-2" type="button" data-reset>Reset local demo</button>
          <p class="field-hint mt-2">Simulated: payments, voice playback, calls and gateway webhooks. No data leaves your browser.</p>
        </div>`,
      mount: (c) => {
        c.body.querySelectorAll("[data-nav]").forEach((b) => b.addEventListener("click", () => { c.close(); location.hash = b.dataset.nav; }));
        btn("[data-notes]", () => f.designNotes(), c.body);
        btn("[data-export]", () => f.downloadJSON("anonimosxd-demo.json", st()), c.body);
        btn("[data-reset]", async () => {
          const yes = await ui.confirm({ title: "Reset the demo?", body: "All local posts, settings, wallet changes and applications return to the seeded state.", confirmLabel: "Reset demo", danger: true });
          if (!yes) return;
          d.reset();
          ui.closeSheet();
          location.hash = "#/stories";
          if (A.applyTheme) A.applyTheme();
          paint(false);
          ui.toast("Demo reset to seeded state");
        }, c.body);
      },
    });
    if (!ctrl) return;
  };

  /* =========================================================
     Listener application wizard
     ========================================================= */
  S.applyListener = function () {
    if (st().myApplication) { S.applicationStatus(); return; }
    if (me().age < 18) {
      ui.openSheet({
        title: "Listeners must be 18+",
        body: ui.notice("info", "You can still use every free support space. Listener applications open at 18, and the age gate is enforced server-side."),
        foot: closeFoot,
        onMount: (c) => c.foot.querySelector("[data-x-close]").addEventListener("click", c.close),
      });
      return;
    }
    let step = 0;
    const draft = {
      realName: "", phone: "", city: "", age18: false,
      langs: "English, বাংলা", experience: "", motivation: "", availability: "",
      kyc: false, consentAdmin: false, consentRules: false, consent2fa: false,
    };
    const labels = ["Identity", "Listening", "Review"];
    const ctrl = sheet({
      title: "Apply to listen",
      sub: "Private application · 18+",
      body: "",
      foot: "",
      dismissible: true,
    });
    if (!ctrl) return;

    const steps = () => `<div class="steps">${labels.map((l, i) => `<div class="step ${i < step ? "done" : i === step ? "on" : ""}"><span class="bar"></span><span class="lbl">${l}</span></div>`).join("")}</div>`;

    const render = () => {
      if (step === 0) {
        ctrl.setBody(`${steps()}
          <div class="notice mb-3">${ui.icon("lock", 16)}<div><strong>These details go only to Admin review.</strong> People on AnonimosXD will only ever see your anonymous username.</div></div>
          <form data-step-form novalidate>
            <div class="field"><label for="la-name">Legal name</label><input id="la-name" class="input" maxlength="80" value="${esc(draft.realName)}" placeholder="As on your ID"></div>
            <div class="field"><label for="la-phone">Phone</label><input id="la-phone" class="input" inputmode="tel" maxlength="24" value="${esc(draft.phone)}" placeholder="+880 1XXX-XXXXXX"></div>
            <div class="field"><label for="la-city">City</label><input id="la-city" class="input" maxlength="40" value="${esc(draft.city)}" placeholder="Dhaka"></div>
            <label class="check"><input type="checkbox" data-age ${draft.age18 ? "checked" : ""}><span>I’m 18 or older. I understand role accounts require mandatory 2FA.</span></label>
            <div class="err mt-2" data-err></div>
          </form>`);
        ctrl.setFoot(`<button class="btn btn-outline" type="button" data-cancel>Cancel</button><button class="btn btn-primary" type="button" data-next>Continue</button>`);
        btn("[data-cancel]", ctrl.close, ctrl.foot);
        btn("[data-next]", () => {
          const err = ctrl.body.querySelector("[data-err]");
          draft.realName = ctrl.body.querySelector("#la-name").value.trim();
          draft.phone = ctrl.body.querySelector("#la-phone").value.trim();
          draft.city = ctrl.body.querySelector("#la-city").value.trim();
          draft.age18 = ctrl.body.querySelector("[data-age]").checked;
          if (draft.realName.length < 3) { err.textContent = "Enter your full legal name."; return; }
          if (!/^\+?[0-9][0-9\s-]{8,}$/.test(draft.phone)) { err.textContent = "Enter a valid phone number."; return; }
          if (!draft.city) { err.textContent = "Enter your city."; return; }
          if (!draft.age18) { err.textContent = "You must confirm you’re 18 or older."; return; }
          step = 1; render();
        }, ctrl.foot);
      } else if (step === 1) {
        ctrl.setBody(`${steps()}
          <div class="field"><label for="la-langs">Languages</label><input id="la-langs" class="input" maxlength="80" value="${esc(draft.langs)}"></div>
          <div class="field"><label for="la-exp">Listening experience <span class="opt">optional</span></label><input id="la-exp" class="input" maxlength="120" value="${esc(draft.experience)}" placeholder="Peer support, volunteering, training"></div>
          <div class="field"><label for="la-why">Why do you want to listen?</label><textarea id="la-why" class="textarea" maxlength="320" placeholder="Be honest. There’s no perfect answer.">${esc(draft.motivation)}</textarea><div class="field-hint"><span data-why-count>${draft.motivation.length}</span>/320</div></div>
          <div class="field"><label for="la-when">Availability</label><input id="la-when" class="input" maxlength="80" value="${esc(draft.availability)}" placeholder="Weeknights, 8pm–1am"></div>
          <label class="switch"><input type="checkbox" data-kyc ${draft.kyc ? "checked" : ""}><span class="track"></span><span class="switch-label"><b>ID document ready</b><span>Demo only — no file leaves this browser</span></span></label>
          <div class="err mt-2" data-err></div>`);
        ctrl.setFoot(`<button class="btn btn-outline" type="button" data-back>Back</button><button class="btn btn-primary" type="button" data-next>Review</button>`);
        const why = ctrl.body.querySelector("#la-why");
        why.addEventListener("input", () => { ctrl.body.querySelector("[data-why-count]").textContent = why.value.length; });
        btn("[data-back]", () => { step = 0; render(); }, ctrl.foot);
        btn("[data-next]", () => {
          const err = ctrl.body.querySelector("[data-err]");
          draft.langs = ctrl.body.querySelector("#la-langs").value.trim();
          draft.experience = ctrl.body.querySelector("#la-exp").value.trim();
          draft.motivation = why.value.trim();
          draft.availability = ctrl.body.querySelector("#la-when").value.trim();
          draft.kyc = ctrl.body.querySelector("[data-kyc]").checked;
          if (draft.motivation.length < 20) { err.textContent = "Write at least a couple of sentences about why."; why.focus(); return; }
          if (!draft.availability) { err.textContent = "Add your usual availability."; return; }
          step = 2; render();
        }, ctrl.foot);
      } else {
        ctrl.setBody(`${steps()}
          <div class="review-box">
            <div class="rb-line"><span>Anonymous username</span><b>${esc(me().username)}</b></div>
            <div class="rb-line"><span>Legal name</span><b>${esc(draft.realName)}</b></div>
            <div class="rb-line"><span>Phone</span><b>${esc(draft.phone)}</b></div>
            <div class="rb-line"><span>City</span><b>${esc(draft.city)}</b></div>
            <div class="rb-line"><span>Languages</span><b>${esc(draft.langs)}</b></div>
            <div class="rb-line"><span>Availability</span><b>${esc(draft.availability)}</b></div>
            <div class="rb-line"><span>ID document</span><b>${draft.kyc ? "Ready" : "Missing"}</b></div>
          </div>
          <div class="panel-soft mb-3">
            <p class="small" style="color:var(--ink-2)">${esc(draft.motivation)}</p>
          </div>
          <div class="pref-list">
            <label class="pref-line" style="cursor:pointer"><span class="p-main"><span class="p-title">Identity goes to Admin only</span><span class="p-sub">Review team sees it; users never do.</span></span><input type="checkbox" data-c1 ${draft.consentAdmin ? "checked" : ""} style="width:20px;height:20px;accent-color:var(--brand)"></label>
            <label class="pref-line" style="cursor:pointer"><span class="p-main"><span class="p-title">I accept the Listener guidelines</span><span class="p-sub">Peer support only · crisis protocol · no diagnosis.</span></span><input type="checkbox" data-c2 ${draft.consentRules ? "checked" : ""} style="width:20px;height:20px;accent-color:var(--brand)"></label>
            <label class="pref-line" style="cursor:pointer"><span class="p-main"><span class="p-title">I’ll enable 2FA</span><span class="p-sub">Mandatory before approval is final.</span></span><input type="checkbox" data-c3 ${draft.consent2fa ? "checked" : ""} style="width:20px;height:20px;accent-color:var(--brand)"></label>
          </div>
          <div class="err mt-2" data-err></div>
          <div class="notice mt-3">${ui.icon("clock", 16)}<div>Reviews usually take 2–3 working days. You can withdraw at any time and your identity details are removed.</div></div>`);
        ctrl.setFoot(`<button class="btn btn-outline" type="button" data-back>Back</button><button class="btn btn-primary" type="button" data-submit>Submit application</button>`);
        btn("[data-back]", () => { step = 1; render(); }, ctrl.foot);
        btn("[data-submit]", () => {
          const err = ctrl.body.querySelector("[data-err]");
          draft.consentAdmin = ctrl.body.querySelector("[data-c1]").checked;
          draft.consentRules = ctrl.body.querySelector("[data-c2]").checked;
          draft.consent2fa = ctrl.body.querySelector("[data-c3]").checked;
          if (!draft.consentAdmin || !draft.consentRules || !draft.consent2fa) { err.textContent = "Please confirm all three items to submit."; return; }
          const app = {
            id: "LA-" + Math.floor(310 + Math.random() * 89),
            username: me().username,
            status: "submitted",
            at: Date.now(),
            realName: draft.realName,
            phone: draft.phone,
            city: draft.city,
            langs: draft.langs,
            experience: draft.experience || "None formally",
            motivation: draft.motivation,
            kyc: draft.kyc ? "kyc_demo.pdf" : null,
            availability: draft.availability,
            twoFAReady: me().twoFA,
          };
          st().myApplication = app;
          st().listenerApplications.unshift(app);
          d.save();
          ctrl.close();
          paint();
          ui.openSheet({
            title: "Application submitted",
            body: `<div class="center-block"><div class="success-icon brand">${ui.icon("check", 26)}</div>
              <h3>With Admin review</h3>
              <p>One reviewer sees your identity details. Everyone else — including every user — only sees <strong>${esc(me().username)}</strong>.</p>
              <div class="status-steps mt-3"><span class="on"></span><span></span><span></span></div>
              <p class="field-hint mt-2">Typical review: 2–3 working days. You’ll get a notification when the status changes.</p>
              ${me().twoFA ? "" : `<div class="notice notice-warn mt-3" style="text-align:left">${ui.icon("shield", 16)}<div>Approval is conditional on <strong>mandatory 2FA</strong>. You can turn it on now from Security.</div></div>`}
            </div>`,
            foot: `<button class="btn btn-outline" type="button" data-close>Done</button><button class="btn btn-primary" type="button" data-status>View application</button>`,
            onMount: (c2) => {
              c2.foot.querySelector("[data-close]").addEventListener("click", c2.close);
              c2.foot.querySelector("[data-status]").addEventListener("click", () => { c2.close(); S.applicationStatus(); });
            },
          });
        }, ctrl.foot);
      }
    };
    render();
  };

  /* =========================================================
     Therapy hiring wizard
     ========================================================= */
  S.hire = function (therapistId) {
    const t = d.therapist(therapistId);
    if (!t) { ui.toast("That therapist isn’t available."); return; }
    let step = 0;
    const draft = {
      mode: t.modes[0], slot: t.slots[0] || "", concern: "", duration: "1–3 months",
      impact: 3, sleep: "", previous: "", meds: "", safety: "no", preferred: "",
      lang: "English", notes: "", name: "", phone: "", guardianName: "",
      consentContact: false, consentTherapy: false, safetyAck: false,
    };
    const labels = ["Session", "Intake", "Contact", "Review"];
    const ctrl = sheet({
      title: "Hire " + t.name,
      sub: ui.money(t.fee) + " · " + t.duration + " min · paid in BDT",
      body: "",
      foot: "",
    });
    if (!ctrl) return;

    const steps = () => `<div class="steps">${labels.map((l, i) => `<div class="step ${i < step ? "done" : i === step ? "on" : ""}"><span class="bar"></span><span class="lbl">${l}</span></div>`).join("")}</div>`;

    const render = () => {
      if (step === 0) {
        ctrl.setBody(`${steps()}
          <div class="panel-soft mb-3">
            <div class="spread"><div><div class="panel-title">${esc(t.name)}</div><div class="panel-sub">${esc(t.degrees)}</div></div>${ui.badge("Verified", "badge-ok")}</div>
            <div class="therapist-meta mt-2"><span>${esc(t.specialty)}</span><span class="dot"></span><span>${esc(t.city)}</span></div>
          </div>
          <div class="field"><label>Session mode</label>
            <div class="chips" role="group" aria-label="Session mode">${t.modes.map((m) => `<button class="chip" type="button" data-mode="${esc(m)}" aria-pressed="${draft.mode === m}">${esc(m)}</button>`).join("")}</div>
          </div>
          <div class="field"><label>Preferred time</label>
            <div class="chips" role="group" aria-label="Preferred time">
              ${[...t.slots, "Therapist will suggest"].map((sl) => `<button class="chip" type="button" data-slot="${esc(sl)}" aria-pressed="${draft.slot === sl}">${ui.icon("clock", 12)} ${esc(sl)}</button>`).join("")}
            </div>
            <div class="field-hint">The therapist confirms the final slot after accepting.</div>
          </div>
          <div class="review-box">
            <div class="rb-line"><span>Session fee</span><b>${ui.money(t.fee)}</b></div>
            <div class="rb-line"><span>Duration</span><b>${t.duration} minutes</b></div>
            <div class="rb-line"><span>Held in escrow</span><b>Until the session is complete</b></div>
          </div>
          ${draft.mode === "In-person" ? `<div class="notice">${ui.icon("info", 16)}<div><strong>Chamber.</strong> ${esc(t.clinic)}</div></div>` : ""}`);
        ctrl.setFoot(`<button class="btn btn-outline" type="button" data-cancel>Cancel</button><button class="btn btn-primary" type="button" data-next>Continue</button>`);
        ctrl.body.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => { draft.mode = b.dataset.mode; render(); }));
        ctrl.body.querySelectorAll("[data-slot]").forEach((b) => b.addEventListener("click", () => { draft.slot = b.dataset.slot; render(); }));
        btn("[data-cancel]", ctrl.close, ctrl.foot);
        btn("[data-next]", () => { step = 1; render(); }, ctrl.foot);
      } else if (step === 1) {
        ctrl.setBody(`${steps()}
          <div class="notice mb-3">${ui.icon("lock", 16)}<div><strong>Encrypted intake.</strong> These answers are readable only by ${esc(t.name)} and you. Admins cannot read or decrypt them.</div></div>
          <div class="field"><label for="hw-concern">What would you like help with?</label><textarea id="hw-concern" class="textarea" maxlength="600" placeholder="A few honest sentences are enough.">${esc(draft.concern)}</textarea><div class="err" data-err></div></div>
          <div class="field-row">
            <div class="field"><label for="hw-duration">How long has it been going on?</label>
              <select id="hw-duration" class="select">${["Less than a month", "1–3 months", "3–6 months", "6–12 months", "More than a year"].map((v) => `<option ${draft.duration === v ? "selected" : ""}>${v}</option>`).join("")}</select>
            </div>
            <div class="field"><label for="hw-sleep">Sleep</label><input id="hw-sleep" class="input" maxlength="60" value="${esc(draft.sleep)}" placeholder="e.g. 4–5 hours, broken"></div>
          </div>
          <div class="field"><label for="hw-impact">Daily impact <span class="opt" data-impact-label>${draft.impact} / 5</span></label>
            <input id="hw-impact" class="range" type="range" min="1" max="5" step="1" value="${draft.impact}">
            <div class="field-hint">1 = mild, 5 = I’m barely functioning.</div>
          </div>
          <div class="field-row">
            <div class="field"><label for="hw-prev">Previous therapy</label><input id="hw-prev" class="input" maxlength="80" value="${esc(draft.previous)}" placeholder="None / 2023"></div>
            <div class="field"><label for="hw-meds">Medication</label><input id="hw-meds" class="input" maxlength="80" value="${esc(draft.meds)}" placeholder="None / names & doses"></div>
          </div>
          <div class="field"><label>Are you safe right now?</label>
            <div class="radio-group">
              ${[["no", "Yes, I’m safe"], ["prefer", "Prefer not to say"], ["yes", "No — I need help right now"]].map(([v, l]) => `<label class="radio"><input type="radio" name="safety" value="${v}" ${draft.safety === v ? "checked" : ""}><span>${l}</span></label>`).join("")}
            </div>
            <div data-safety-note>${draft.safety === "yes" ? `<div class="notice notice-danger mt-2">${ui.icon("alert", 16)}<div><strong>Please reach immediate support.</strong> Call 999 if you’re in danger, or Kaan Pete Roi at 09612-119911. <button class="inline-link" type="button" data-crisis style="font-size:inherit">More resources</button></div></div><label class="check mt-2"><input type="checkbox" data-safe-ack ${draft.safetyAck ? "checked" : ""}><span>I have support with me and still want to book.</span></label>` : ""}</div>
          </div>
          <div class="field"><label for="hw-preferred">Preferred times</label><input id="hw-preferred" class="input" maxlength="80" value="${esc(draft.preferred)}" placeholder="Weeknights, after 7pm"></div>`);
        ctrl.setFoot(`<button class="btn btn-outline" type="button" data-back>Back</button><button class="btn btn-primary" type="button" data-next>Continue</button>`);
        const impact = ctrl.body.querySelector("#hw-impact");
        impact.addEventListener("input", () => { draft.impact = Number(impact.value); ctrl.body.querySelector("[data-impact-label]").textContent = impact.value + " / 5"; });
        ctrl.body.querySelectorAll('input[name="safety"]').forEach((r) => r.addEventListener("change", () => { draft.safety = r.value; draft.safetyAck = false; render(); }));
        btn("[data-crisis]", () => f.crisis(), ctrl.body);
        btn("[data-back]", () => { step = 0; render(); }, ctrl.foot);
        btn("[data-next]", () => {
          const err = ctrl.body.querySelector("[data-err]");
          draft.concern = ctrl.body.querySelector("#hw-concern").value.trim();
          draft.duration = ctrl.body.querySelector("#hw-duration").value;
          draft.sleep = ctrl.body.querySelector("#hw-sleep").value.trim();
          draft.previous = ctrl.body.querySelector("#hw-prev").value.trim();
          draft.meds = ctrl.body.querySelector("#hw-meds").value.trim();
          draft.preferred = ctrl.body.querySelector("#hw-preferred").value.trim();
          const ack = ctrl.body.querySelector("[data-safe-ack]");
          draft.safetyAck = ack ? ack.checked : false;
          if (draft.concern.length < 15) { err.textContent = "Please share at least a couple of sentences."; return; }
          if (draft.safety === "yes" && !draft.safetyAck) { err.textContent = "Please confirm you have support, or open crisis resources first."; return; }
          step = 2; render();
        }, ctrl.foot);
      } else if (step === 2) {
        ctrl.setBody(`${steps()}
          <div class="notice mb-3">${ui.icon("shield", 16)}<div><strong>What gets shared.</strong> Your name and phone are shared only with ${esc(t.name)} after payment. Admins can never see them.</div></div>
          <div class="field"><label for="hw-name">Name for the therapist</label><input id="hw-name" class="input" maxlength="80" value="${esc(draft.name)}" placeholder="The name you want them to use"><div class="field-hint">A nickname is okay. It never becomes public.</div></div>
          <div class="field"><label for="hw-phone">Phone for the clinic</label><input id="hw-phone" class="input" maxlength="24" value="${esc(draft.phone)}" placeholder="+880 1XXX-XXXXXX"></div>
          ${me().age < 18 ? `<div class="field"><label for="hw-guardian">Parent / guardian name</label><input id="hw-guardian" class="input" maxlength="80" value="${esc(draft.guardianName)}"><div class="field-hint">Under-18 hiring requires guardian consent. The clinic will verify.</div></div>` : ""}
          <div class="field"><label for="hw-lang">Session language</label><select id="hw-lang" class="select">${t.langs.map((l) => `<option ${draft.lang === l ? "selected" : ""}>${l}</option>`).join("")}</select></div>
          <label class="check"><input type="checkbox" data-c1 ${draft.consentContact ? "checked" : ""}><span>I understand my name and phone are shared with this therapist after payment — not with Admins or other users.</span></label>
          <label class="check mt-2"><input type="checkbox" data-c2 ${draft.consentTherapy ? "checked" : ""}><span>I understand this is not an emergency service and that escrow refunds if the therapist doesn’t accept within 48 hours.</span></label>
          <div class="err mt-2" data-err></div>`);
        ctrl.setFoot(`<button class="btn btn-outline" type="button" data-back>Back</button><button class="btn btn-primary" type="button" data-next>Review & pay</button>`);
        btn("[data-back]", () => { step = 1; render(); }, ctrl.foot);
        btn("[data-next]", () => {
          const err = ctrl.body.querySelector("[data-err]");
          draft.name = ctrl.body.querySelector("#hw-name").value.trim();
          draft.phone = ctrl.body.querySelector("#hw-phone").value.trim();
          draft.lang = ctrl.body.querySelector("#hw-lang").value;
          const g = ctrl.body.querySelector("#hw-guardian");
          draft.guardianName = g ? g.value.trim() : "";
          draft.consentContact = ctrl.body.querySelector("[data-c1]").checked;
          draft.consentTherapy = ctrl.body.querySelector("[data-c2]").checked;
          if (draft.name.length < 2) { err.textContent = "Add a name for the therapist."; return; }
          if (!/^\+?[0-9][0-9\s-]{8,}$/.test(draft.phone)) { err.textContent = "Enter a valid phone number."; return; }
          if (me().age < 18 && draft.guardianName.length < 2) { err.textContent = "Guardian name is required for under-18 bookings."; return; }
          if (!draft.consentContact || !draft.consentTherapy) { err.textContent = "Please confirm both consent items."; return; }
          step = 3; render();
        }, ctrl.foot);
      } else {
        ctrl.setBody(`${steps()}
          <div class="review-box">
            <div class="rb-line"><span>Therapist</span><b>${esc(t.name)}</b></div>
            <div class="rb-line"><span>Session</span><b>${draft.mode} · ${t.duration} min</b></div>
            <div class="rb-line"><span>Preferred time</span><b>${esc(draft.slot || "Therapist will suggest")}</b></div>
            <div class="rb-line"><span>Contact for therapist</span><b>${esc(draft.name)} · ${esc(draft.phone)}</b></div>
            <div class="rb-line"><span>Intake</span><b>Encrypted · therapist-only</b></div>
            <div class="rb-line"><span>Escrow</span><b>Refunded if not accepted in 48h</b></div>
          </div>
          <div class="pref-block"><h3>Payment method</h3><div class="chips" role="group" aria-label="Payment method">${f.METHODS ? "" : ""}${["bKash", "Nagad", "Rocket", "Card"].map((m, i) => `<button class="chip" type="button" data-method="${m}" aria-pressed="${i === 0}">${m}</button>`).join("")}</div></div>
          <div class="total-line"><span class="t">Total to pay now</span><span class="v">${ui.money(t.fee)}</span></div>
          <p class="field-hint">Therapists are paid in BDT. Aura Points are never used for therapy.</p>
          <div class="notice mt-2">${ui.icon("info", 16)}<div>By paying you agree to share the contact details above with this therapist only. Session notes are never visible to Admins.</div></div>`);
        ctrl.setFoot(`<button class="btn btn-outline" type="button" data-back>Back</button><button class="btn btn-primary" type="button" data-pay>Pay ${ui.money(t.fee)}</button>`);
        let method = "bKash";
        ctrl.body.querySelectorAll("[data-method]").forEach((b) => b.addEventListener("click", () => {
          method = b.dataset.method;
          ctrl.body.querySelectorAll("[data-method]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        }));
        btn("[data-back]", () => { step = 2; render(); }, ctrl.foot);
        btn("[data-pay]", () => {
          ctrl.setBody(`<div class="center-block" style="padding:34px 8px">
            <div class="success-icon brand"><span class="spin"></span></div>
            <h3>Confirming with ${esc(method)}</h3>
            <p>Verifying the gateway signature. The fee is held in escrow — not released to the therapist yet.</p>
          </div>`);
          ctrl.setFoot(`<button class="btn btn-outline" type="button" disabled>Please wait…</button>`);
          setTimeout(() => {
            if (!ctrl.root.isConnected) return;
            const s = st();
            const hire = {
              id: "HR-" + Math.floor(2050 + Math.random() * 899),
              username: me().username,
              therapistId: t.id,
              therapistName: t.name,
              fee: t.fee,
              platformFeePct: s.admin.platformFeePct,
              platformFee: Math.round((t.fee * s.admin.platformFeePct) / 100),
              status: "paid_pending_acceptance",
              escrow: "held",
              createdAt: Date.now(),
              timeoutAt: Date.now() + 48 * 3600 * 1000,
              slot: draft.slot === "Therapist will suggest" ? null : draft.slot,
              risk: draft.safety === "yes",
              source: "user",
              method,
              contact: { name: draft.name, phone: draft.phone, guardian: draft.guardianName || null },
              intake: {
                concern: draft.concern, duration: draft.duration, impact: draft.impact,
                sleep: draft.sleep, previous: draft.previous, meds: draft.meds,
                safety: draft.safety, mode: draft.mode, preferred: draft.preferred,
                lang: draft.lang, notes: draft.notes,
              },
            };
            s.hires.unshift(hire);
            s.walletTx.unshift({ id: ui.id("wt"), label: "Therapy session · " + t.name, amount: 0, at: Date.now(), meta: `${method} · ${ui.money(t.fee)} · escrow held` });
            const earning = s.admin.therapistEarnings.find((e) => e.therapistId === t.id);
            if (earning) { earning.gross += t.fee; earning.fee += hire.platformFee; earning.net += t.fee - hire.platformFee; }
            else s.admin.therapistEarnings.push({ therapistId: t.id, name: t.name, gross: t.fee, fee: hire.platformFee, net: t.fee - hire.platformFee, mode: "session_fee", status: "unpaid" });
            d.save();
            ctrl.setBody(`<div class="center-block">
              <div class="success-icon brand">${ui.icon("check", 26)}</div>
              <h3>Request sent</h3>
              <p>Your payment is held in escrow. ${esc(t.name)} has 48 hours to accept; if they don’t, you’re refunded automatically.</p>
              <div class="receipt">
                <div class="rb-line"><span>Hire</span><b>${esc(hire.id)}</b></div>
                <div class="rb-line"><span>Paid</span><b>${ui.money(t.fee)} · ${esc(method)}</b></div>
                <div class="rb-line"><span>Status</span><b>Awaiting acceptance</b></div>
                <div class="rb-line"><span>Contact shared with</span><b>${esc(t.name)} only</b></div>
              </div>
              <div class="notice" style="text-align:left">${ui.icon("lock", 16)}<div>Admins can see the receipt and escrow state, but not your name, phone or intake answers.</div></div>
            </div>`);
            ctrl.setFoot(`<button class="btn btn-outline" type="button" data-done>Done</button><button class="btn btn-primary" type="button" data-receipt>View session details</button>`);
            ctrl.foot.querySelector("[data-done]").addEventListener("click", () => { ctrl.close(); if (A.updateChrome) A.updateChrome(); A.render({ keepScroll: true }); });
            ctrl.foot.querySelector("[data-receipt]").addEventListener("click", () => { ctrl.close(); S.hireReceipt(hire.id); });
            if (A.updateChrome) A.updateChrome();
            A.render({ keepScroll: true });
            ui.toast("Therapy request sent · escrow held");
          }, 1500);
        }, ctrl.foot);
      }
    };
    render();
  };

  S.hireReceipt = function (id) {
    const hire = st().hires.find((h) => h.id === id && h.username === me().username);
    if (!hire) { ui.toast("That hire isn’t on your account."); return; }
    const ctrl = sheet({
      title: "Hire " + hire.id,
      sub: hire.therapistName + " · " + statusCopy(hire),
      body: `<div class="review-box">
          <div class="rb-line"><span>Therapist</span><b>${esc(hire.therapistName)}</b></div>
          <div class="rb-line"><span>Status</span><b>${esc(statusCopy(hire))}</b></div>
          <div class="rb-line"><span>Fee paid</span><b>${ui.money(hire.fee)}</b></div>
          <div class="rb-line"><span>Platform fee (10%)</span><b>${ui.money(hire.platformFee)}</b></div>
          <div class="rb-line"><span>Escrow</span><b>${hire.escrow === "held" ? "Held until session completion" : esc(hire.escrow)}</b></div>
          <div class="rb-line"><span>Requested slot</span><b>${esc(hire.slot || "Therapist will suggest")}</b></div>
          <div class="rb-line"><span>Contact shared</span><b>${hire.contact ? esc(hire.contact.name) + " · " + esc(hire.contact.phone) : "Deleted"}</b></div>
        </div>
        ${hire.intake ? `<div class="pref-block"><h3>Intake on file</h3><div class="pref-list">
          <div class="pref-line"><span class="p-main"><span class="p-title">Concern</span><span class="p-sub">${esc(hire.intake.concern)}</span></span></div>
          <div class="pref-line"><span class="p-main"><span class="p-title">Impact</span><span class="p-sub">${hire.intake.impact}/5 · ${esc(hire.intake.duration)} · sleep: ${esc(hire.intake.sleep || "—")}</span></span></div>
          <div class="pref-line"><span class="p-main"><span class="p-title">Mode</span><span class="p-sub">${esc(hire.intake.mode)} · ${esc(hire.intake.lang)} · ${esc(hire.intake.preferred || "no preference")}</span></span></div>
        </div></div>` : ""}
        <div class="notice">${ui.icon("lock", 16)}<div>Admins see the hire and escrow state only. Contact details, intake and notes are unreadable to the Admin role.</div></div>
        ${hire.status === "paid_pending_acceptance" ? `<p class="field-hint mt-2">If the therapist doesn’t respond by ${new Date(hire.timeoutAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}, the full fee returns automatically.</p>` : ""}`,
      foot: `<button class="btn btn-outline" type="button" data-x-close>Close</button><button class="btn btn-outline" type="button" data-support>Get help</button><button class="btn btn-primary" type="button" data-receipt>Download receipt</button>`,
      mount: (c) => {
        btn("[data-support]", () => { c.close(); S.hireSupport(hire.id); }, c.foot);
        btn("[data-receipt]", () => f.downloadJSON("anonimosxd-" + hire.id + ".json", {
          id: hire.id, therapist: hire.therapistName, fee: hire.fee, platformFee: hire.platformFee,
          status: hire.status, slot: hire.slot, createdAt: hire.createdAt, escrow: hire.escrow,
        }), c.foot);
      },
    });
    if (!ctrl) return;
  };

  S.hireSupport = function (id) {
    const hire = st().hires.find((h) => h.id === id);
    if (!hire) { ui.toast("Hire not found."); return; }
    const ctrl = sheet({
      title: "Get help",
      sub: hire.id + " · " + hire.therapistName,
      body: `<form data-support-hire novalidate>
        <div class="field"><label for="hs-topic">What do you need?</label>
          <select id="hs-topic" class="select">
            <option>Reschedule or cancel</option>
            <option>Request a refund</option>
            <option>Report a safety concern</option>
            <option>Something else</option>
          </select>
        </div>
        <div class="field"><label for="hs-msg">Message</label><textarea id="hs-msg" class="textarea" maxlength="500" placeholder="Tell us what happened."></textarea><div class="err" data-err></div></div>
        <div class="notice">${ui.icon("lock", 16)}<div>Support can see the hire and escrow state. They cannot read your intake or therapy notes; the therapist handles clinical questions.</div></div>
      </form>`,
      foot: `<button class="btn btn-outline" type="button" data-x-close>Cancel</button><button class="btn btn-primary" type="button" data-send>Send</button>`,
      mount: (c) => {
        btn("[data-send]", () => {
          const msg = c.body.querySelector("#hs-msg").value.trim();
          const topic = c.body.querySelector("#hs-topic").value;
          const err = c.body.querySelector("[data-err]");
          if (msg.length < 10) { err.textContent = "Add a bit more detail."; return; }
          st().reports.push({
            id: "RP-" + Math.floor(900 + Math.random() * 99),
            kind: "therapy", priority: topic.includes("safety") ? "high" : "normal",
            status: "open", at: Date.now(), reporter: me().username,
            targetUser: hire.therapistName, reason: topic, detail: msg + " · " + hire.id,
            targetId: hire.id,
          });
          d.save();
          c.close();
          if (A.updateChrome) A.updateChrome();
          ui.openSheet({
            title: "Support request sent",
            body: `<div class="center-block"><div class="success-icon brand">${ui.icon("check", 24)}</div><h3>Case opened</h3><p>Support will respond within 24 hours. Escrow stays untouched while a refund or safety case is reviewed.</p></div>`,
            foot: closeFoot,
            onMount: (cc) => cc.foot.querySelector("[data-x-close]").addEventListener("click", cc.close),
          });
        }, c.foot);
      },
    });
    if (!ctrl) return;
  };

  S.therapyMap = function (id) {
    const t = d.therapist(id);
    if (!t) return;
    sheet({
      title: "Chamber details",
      sub: t.name,
      body: `<div class="panel-soft">
          <div class="kicker">Address</div>
          <p style="font-size:14px;margin-top:4px;line-height:1.5">${esc(t.clinic)}</p>
          <div class="flow-actions mt-3"><button class="btn btn-outline btn-sm" type="button" data-copy-address>Copy address</button></div>
        </div>
        <div class="detail-list mt-3">
          <div class="detail-row"><dt>Area</dt><dd>${esc(t.city)}</dd></div>
          <div class="detail-row"><dt>Getting there</dt><dd>Rickshaw or rideshare to the road entrance. Ask for the clinic by name at reception.</dd></div>
          <div class="detail-row"><dt>Accessibility</dt><dd>Lift access. Tell the clinic in advance if you need a quiet waiting area.</dd></div>
        </div>
        <div class="notice mt-3">${ui.icon("info", 16)}<div>No map images in v1. Address details are text-only; in production a map link would open in your maps app.</div></div>`,
      mount: (c) => btn("[data-copy-address]", () => ui.copy(t.clinic), c.body),
    });
  };

  /* =========================================================
     Highlights
     ========================================================= */
  S.highlightInfo = function () {
    const active = d.myStory();
    const ctrl = sheet({
      title: "Highlights",
      sub: "Keep a story before it disappears",
      body: `<p class="subtle" style="font-size:13px;line-height:1.55">Stories vanish after 24 hours unless you explicitly keep them. Highlights are visible on your profile; they are never public beyond your profile’s audience.</p>
        <div class="pref-block mt-3">
          <h3>Your active stories</h3>
          <div class="pref-list">
            ${active.length
              ? active.map((s) => `<div class="pref-line"><span class="p-main"><span class="p-title">${s.type === "voice" ? "Voice story" : "Text story"}</span><span class="p-sub">${esc((s.text || s.caption || "Untitled").slice(0, 70))} · ${esc(ui.expiryLabel(s.expiresAt))}</span></span><button class="btn btn-outline btn-sm" type="button" data-keep="${esc(s.id)}">Keep</button></div>`).join("")
              : `<div class="pref-line"><span class="p-sub">No active stories. Post one from the Stories tab first.</span></div>`}
          </div>
        </div>
        <div class="notice">${ui.icon("lock", 16)}<div>Keeping a story is a deliberate action. Without it, the story and its media are deleted after 24 hours.</div></div>`,
      foot: active.length ? `<button class="btn btn-outline" type="button" data-x-close>Close</button><button class="btn btn-primary" type="button" data-compose>Create a story</button>` : `<button class="btn btn-outline" type="button" data-x-close>Close</button><button class="btn btn-primary" type="button" data-compose>Create a story</button>`,
      mount: (c) => {
        c.body.querySelectorAll("[data-keep]").forEach((b) => b.addEventListener("click", () => {
          const story = st().stories.find((x) => x.id === b.dataset.keep);
          if (!story) return;
          st().highlights.unshift({
            id: ui.id("hl"),
            kind: story.type,
            label: story.type === "voice" ? "Voice · kept story" : "Story · kept",
            body: (story.text || story.caption || "A kept story").slice(0, 140),
            storyId: story.id,
          });
          d.save();
          c.close();
          paint();
          ui.toast("Kept in Highlights", { action: { label: "Undo", fn: () => { st().highlights = st().highlights.filter((h) => h.storyId !== story.id); paint(); } } });
        }));
        btn("[data-compose]", () => { c.close(); f.storyAdd(); }, c.foot);
      },
    });
    if (!ctrl) return;
  };

  S.highlightOpen = function (id) {
    const h = st().highlights.find((x) => x.id === id);
    if (!h) return;
    const ctrl = sheet({
      title: h.label,
      sub: "Profile highlight",
      body: `<div class="panel-soft"><p style="font-size:15px;line-height:1.55;white-space:pre-wrap">${esc(h.body)}</p></div>
        ${h.kind === "voice" ? `<div class="mt-3">${ui.voicePlayer("hlv-" + h.id, 22, h.id, "Kept voice highlight")}</div>` : ""}
        <div class="notice mt-3">${ui.icon("lock", 16)}<div>Highlights survive story expiry because you chose to keep them. They can be removed at any time.</div></div>`,
      foot: `<button class="btn btn-outline" type="button" data-x-close>Close</button><button class="btn btn-destructive" type="button" data-remove>Remove highlight</button>`,
      mount: (c) => {
        btn("[data-remove]", async () => {
          const yes = await ui.confirm({ title: "Remove highlight?", body: "It disappears from your profile. The original story is unaffected.", confirmLabel: "Remove", danger: true });
          if (!yes) return;
          st().highlights = st().highlights.filter((x) => x.id !== h.id);
          d.save();
          c.close();
          paint();
          ui.toast("Highlight removed", { action: { label: "Undo", fn: () => { st().highlights.unshift(h); paint(); } } });
        }, c.foot);
      },
    });
    if (!ctrl) return;
  };

  /* =========================================================
     Ads details
     ========================================================= */
  S.adDetails = function (id) {
    const ad = st().posts.find((p) => p.id === id);
    if (!ad) return;
    ad.clicks = (ad.clicks || 0) + 1;
    d.save();
    const ctrl = sheet({
      title: ad.headline,
      sub: "Sponsored · " + ad.brand,
      body: `<p class="subtle" style="font-size:13.5px;line-height:1.6">${esc(ad.body)}</p>
        <div class="review-box mt-3">
          <div class="rb-line"><span>Why you see this</span><b>Region · not health data</b></div>
          <div class="rb-line"><span>Targeting</span><b>None on therapy or stories</b></div>
          <div class="rb-line"><span>Format</span><b>Text-only · no images</b></div>
        </div>
        <div class="notice">${ui.icon("info", 16)}<div>Under-18 accounts see no ads. Ad preferences live in Settings → Ads.</div></div>`,
      foot: `<button class="btn btn-outline" type="button" data-x-close>Close</button><button class="btn btn-primary" type="button" data-go>Therapy directory</button>`,
      mount: (c) => btn("[data-go]", () => { c.close(); location.hash = "#/therapy"; }, c.foot),
    });
    if (!ctrl) return;
  };

  S.adWhy = function () {
    sheet({
      title: "Why this ad?",
      sub: "Text-only, and not about your mental health",
      body: `<div class="detail-list">
        <div class="detail-row"><dt>No health targeting</dt><dd>Therapy use, stories, crisis signals and chats are never used for ads.</dd></div>
        <div class="detail-row"><dt>What we use</dt><dd>Region and broad interests, only if you allow personalization.</dd></div>
        <div class="detail-row"><dt>Images</dt><dd>No images or thumbnails in ads. Text-only.</dd></div>
        <div class="detail-row"><dt>Control</dt><dd>Turn off personalization or hide ads in Settings → Ads.</dd></div>
      </div>
      <div class="notice mt-3">${ui.icon("shield", 16)}<div>Ads are reviewed before they run. Campaigns spend Aura Points, not BDT.</div></div>`,
      foot: `<button class="btn btn-outline" type="button" data-x-close>Close</button><button class="btn btn-primary" type="button" data-prefs>Ad preferences</button>`,
      mount: (c) => btn("[data-prefs]", () => { c.close(); S.ads(); }, c.foot),
    });
  };
})();
