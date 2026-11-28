/* AnonimosXD — user app views */
(function () {
  const A = (window.A = window.A || {});
  const ui = A.ui;
  const d = A.data;
  const views = (A.views = {});
  const me = () => d.state.me;
  const st = () => d.state;

  const icon = ui.icon;
  const esc = ui.esc;

  /* =========================================================
     Shared chrome pieces
     ========================================================= */

  views.statChips = function () {
    const m = me();
    return `<div class="stats" aria-label="Account stats">
      <button class="stat stat-aura" type="button" data-action="aura-info"
        aria-label="Aura ${ui.n(m.aura)}. Show how Aura works and recent history.">
        <span class="k">Aura</span><b>${ui.n(m.aura)}</b>
      </button>
      <div class="stat stat-points" role="group" aria-label="Aura Points ${ui.n(m.points)}">
        <span class="k">Aura Points</span><b data-header-points>${ui.n(m.points)}</b>
        <span class="dot-sep" aria-hidden="true"></span>
        <button class="plus-btn" type="button" data-action="buy-points"
          aria-label="Buy Aura Points">${icon("plus", 15)}</button>
      </div>
    </div>`;
  };

  views.tabs = function (active) {
    const tabs = [
      ["stories", "Stories", "#/stories"],
      ["voices", "Voices", "#/voices"],
      ["homies", "Homies", "#/homies"],
      ["listeners", "Listeners", "#/listeners/owned"],
      ["therapy", "Therapy", "#/therapy"],
    ];
    return `<nav class="tabs" aria-label="Main">
      ${tabs
        .map(
          ([key, label, href]) =>
            `<a class="tab" href="${href}" ${key === active ? 'aria-current="page"' : ""}>${label}</a>`
        )
        .join("")}
    </nav>`;
  };

  views.safety = function () {
    return `<div class="safety-strip">
      <span>You are not alone.
        <button type="button" data-action="crisis">Crisis support</button>
      </span>
      <span class="tiny" style="letter-spacing:.02em">Demo build · data stays in this browser</span>
    </div>`;
  };

  /* =========================================================
     Stories tab
     ========================================================= */

  views.stories = function () {
    const s = st();
    const posts = d.visiblePosts(s.ui.feedTab || "global");
    const count = posts.filter((p) => p.kind === "post").length;
    let items = posts.map(views.post).join("");
    if ((s.ui.feedTab || "global") === "global") {
      const ad = posts.find((p) => p.kind === "ad");
      if (ad) {
        const parts = posts.filter((p) => p.kind === "post");
        const first = parts.slice(0, 3).map(views.post).join("");
        const rest = parts.slice(3).map(views.post).join("");
        items = first + views.ad(ad) + rest;
      }
    }
    return `<div class="page-fade">
      ${views.storyRow()}
      ${views.composer()}
      <div class="feedbar">
        <span class="kicker">Feed <span class="feed-count">${count}</span></span>
        <div class="seg" role="group" aria-label="Feed filter">
          <button type="button" data-action="feed-tab" data-tab="global" aria-pressed="${(s.ui.feedTab || "global") === "global"}">Global</button>
          <button type="button" data-action="feed-tab" data-tab="homies" aria-pressed="${(s.ui.feedTab || "global") === "homies"}">Homies</button>
        </div>
      </div>
      <section aria-label="${(s.ui.feedTab || "global") === "global" ? "Global feed" : "Homies feed"}">
        ${items || ui.empty("Quiet in here", "Your Homies haven’t posted yet. Be the first.")}
      </section>
      <div class="load-more">
        <div class="demo-strip" style="margin:0">
          <span class="badge">All caught up</span>
          <span>Ranked by Homies, language and region. No images, no ads inside stories.</span>
        </div>
      </div>
      ${views.safety()}
    </div>`;
  };

  views.voices = function (id) {
    return A.voices.view(id);
  };

  views.storyRow = function () {
    const active = d.activeStories();
    const m = me();
    const my = active.filter((x) => x.user === m.username);
    const grouped = new Map();
    active.forEach((s) => {
      if (s.user === m.username) return;
      if (!grouped.has(s.user)) grouped.set(s.user, []);
      grouped.get(s.user).push(s);
    });
    const homies = st().homies;
    const groups = [...grouped.entries()].sort((a, b) => {
      const aUnseen = a[1].some((x) => !x.seen);
      const bUnseen = b[1].some((x) => !x.seen);
      if (aUnseen !== bUnseen) return aUnseen ? -1 : 1;
      const aHomie = homies.includes(a[0]);
      const bHomie = homies.includes(b[0]);
      if (aHomie !== bHomie) return aHomie ? -1 : 1;
      return Math.max(...b[1].map((x) => x.createdAt)) - Math.max(...a[1].map((x) => x.createdAt));
    });

    const chips = groups.map(([user, list]) => {
      const unseen = list.some((x) => !x.seen);
      const latest = list[list.length - 1];
      const glyph = latest.type === "voice" ? icon("mic", 11) : `<span class="glyph" aria-hidden="true" style="font-size:9.5px;font-weight:700;letter-spacing:.02em">Aa</span>`;
      const homie = homies.includes(user);
      return `<button class="story-chip ${unseen ? "unseen" : "seen"}" type="button"
        data-action="story-open" data-user="${esc(user)}"
        aria-label="View ${esc(user)}'s story${unseen ? ", unseen" : ", seen"}${homie ? ", Homie" : ""}">
        ${glyph}<span>${esc(user)}</span>
      </button>`;
    });

    const own = my.length
      ? `<button class="story-chip own unseen" type="button" data-action="story-own-open"
           aria-label="View your Today's Story">${my[0].type === "voice" ? icon("mic", 11) : `<span class="glyph" aria-hidden="true" style="font-size:9.5px;font-weight:700">Aa</span>`}<span>Your Story</span>
         </button>
         <button class="story-chip own" type="button" data-action="story-add"
           aria-label="Add another Today's Story" style="padding:0 11px">${icon("plus", 13)}</button>`
      : `<button class="story-chip own" type="button" data-action="story-add">
           ${icon("plus", 13)}<span>Your Story</span>
         </button>`;

    return `<section class="stories" aria-labelledby="stories-title">
      <div class="stories-head">
        <h2 id="stories-title">Today’s Stories</h2>
        <button class="text-btn" type="button" data-action="story-see-all">See all</button>
      </div>
      <div class="story-scroll" role="list" aria-label="Today’s Stories">
        <span role="listitem" style="display:contents">${own}</span>
        ${chips.map((c) => `<span role="listitem" style="display:contents">${c}</span>`).join("")}
        ${groups.length === 0 ? `<span class="story-empty">No stories yet today.</span>` : ""}
      </div>
    </section>`;
  };

  views.composer = function () {
    const mode = st().ui.composerMode === "story" ? "story" : "post";
    const bg = st().ui.composerBg || "maroon";
    const swatch = (key) =>
      `<button class="swatch ${key}" type="button" data-action="swatch" data-bg="${key}"
        aria-label="${key[0].toUpperCase() + key.slice(1)} background"
        aria-pressed="${bg === key}"></button>`;
    return `<div class="composer" data-composer>
      <label class="sr-only" for="composer-text">Spit your story</label>
      <textarea id="composer-text" class="composer-text" rows="2" maxlength="280"
        placeholder="Spit your story..." data-composer-text></textarea>
      <div class="composer-bar">
        <div class="composer-tools">
          <div class="seg" role="group" aria-label="Post or story">
            <button type="button" data-action="compose-mode" data-mode="post" aria-pressed="${mode === "post"}">Post</button>
            <button type="button" data-action="compose-mode" data-mode="story" aria-pressed="${mode === "story"}">Today’s Story</button>
          </div>
          <button class="tool-btn" type="button" data-action="compose-voice" title="Record a voice note">${icon("mic", 14)}<span>Voice</span></button>
        </div>
        <button class="btn btn-primary btn-sm post-btn" type="button" data-action="submit-compose">Post</button>
      </div>
      <div class="style-row" data-story-only ${mode === "story" ? "" : "hidden"}>
        <span class="kicker" style="font-size:9px">Style</span>
        ${swatch("maroon")}${swatch("black")}${swatch("cream")}${swatch("white")}
        <span class="compose-note" data-story-note hidden>${icon("clock", 11)} Disappears in 24h</span>
      </div>
      <div class="compose-audience">
        <div class="row" style="gap:6px">
          <label class="sr-only" for="composer-audience">Audience</label>
          <select id="composer-audience" class="select" data-composer-audience
            style="min-height:32px;width:auto;font-size:11.5px;padding:5px 30px 5px 10px;border-radius:8px">
            <option value="public">Public</option>
            <option value="homies">Homies only</option>
            <option value="homies_benched">Homies + Benched</option>
            <option value="only_me">Only me</option>
          </select>
          <span class="compose-note" data-audience-note>Everyone can see a post</span>
        </div>
        <span class="compose-count" data-compose-count></span>
      </div>
    </div>`;
  };

  views.post = function (p) {
    const s = st();
    if (!p || p.kind === "ad") return "";
    const mine = p.user === s.me.username;
    const homie = s.homies.includes(p.user);
    const role = s.listeners.some((l) => l.user === p.user)
      ? "Listener"
      : s.healers.some((h) => h.user === p.user)
      ? "Healer"
      : null;
    const reacted = p.reacted;
    return `<article class="post" data-post-id="${esc(p.id)}">
      <div class="post-head">
        <button class="post-uname" type="button" data-action="open-user" data-user="${esc(p.user)}">${esc(p.user)}</button>
        ${role ? ui.badge(role, "badge-brand") : ""}
        ${mine ? ui.badge("You") : homie ? ui.badge("Homie") : ""}
        <span class="dot" aria-hidden="true"></span>
        <time class="post-time" datetime="${new Date(p.at).toISOString()}">${ui.timeAgo(p.at)}</time>
        ${ui.privacyIcon(p.audience)}
        <button class="post-more" type="button" data-action="post-menu" data-id="${esc(p.id)}"
          aria-label="More options for ${esc(p.user)}’s post">${icon("more", 18)}</button>
      </div>
      ${p.text ? `<p class="post-body">${esc(p.text)}</p>` : ""}
      ${p.type === "voice" ? ui.voicePlayer("v-" + p.id, p.duration, p.id, p.caption) : ""}
      <div class="post-actions" aria-label="Post actions">
        <button class="act w ${reacted === "w" ? "on" : ""}" type="button" data-action="react" data-id="${esc(p.id)}" data-kind="w"
          aria-pressed="${reacted === "w"}" aria-label="W, ${p.reactions.w} reactions">
          W <span class="count">${ui.n(p.reactions.w)}</span>
        </button>
        <button class="act love ${reacted === "love" ? "on" : ""}" type="button" data-action="react" data-id="${esc(p.id)}" data-kind="love"
          aria-pressed="${reacted === "love"}" aria-label="Love, ${p.reactions.love} reactions">
          Love <span class="count">${ui.n(p.reactions.love)}</span>
        </button>
        <button class="act" type="button" data-action="comments" data-id="${esc(p.id)}"
          aria-label="Comment, ${p.comments} comments">${icon("comment", 14)}<span class="count">${p.comments}</span></button>
        <button class="act" type="button" data-action="share" data-id="${esc(p.id)}"
          aria-label="Share, ${p.shares} shares">${icon("share", 14)}<span class="count">${p.shares}</span></button>
      </div>
    </article>`;
  };

  views.ad = function (ad) {
    return `<aside class="ad" aria-label="Sponsored">
      <div class="ad-top">
        <span class="ad-label">Sponsored · ${esc(ad.brand)}</span>
        <button class="text-btn quiet" type="button" data-action="ad-why" style="font-size:10.5px">Why this ad?</button>
      </div>
      <h3>${esc(ad.headline)}</h3>
      <p>${esc(ad.body)}</p>
      <div class="ad-foot">
        <span class="meta">Text-only ad · no targeting on therapy or story content</span>
        <button class="btn btn-outline btn-sm" type="button" data-action="ad-click" data-id="${esc(ad.id)}">${esc(ad.cta)}</button>
      </div>
    </aside>`;
  };

  /* =========================================================
     Homies
     ========================================================= */

  views.homies = function () {
    const s = st();
    const q = s.ui.homieQuery || "";
    return `<div class="page-fade">
      <div class="page-head">
        <div>
          <h1>Homies</h1>
          <p>Mutual, consensual, and quiet. No free texting until it’s mutual.</p>
        </div>
        <span class="badge">${s.homies.length} homies</span>
      </div>
      <div class="search-bar">
        <div class="search-wrap">
          <span class="search-ico">${icon("search", 16)}</span>
          <input class="input search-input" type="search" placeholder="Search by username" value="${esc(q)}"
            aria-label="Search for people by username" data-input="homie-search" autocomplete="off" />
        </div>
      </div>
      <div id="homie-search-results" aria-live="polite">${q ? views.homieSearchResults(q) : ""}</div>
      <div id="homie-main" ${q ? "hidden" : ""}>
        ${views.homieRequests()}
        ${views.relationships()}
        ${views.homieCircle()}
        ${views.homieList()}
        ${views.homieSuggestions()}
        <div class="load-more">
          <div class="notice">${icon("shield", 16)}<div><strong>Keep it mutual.</strong> Vibe Checks are one message only. Nobody can message you repeatedly unless you accept.</div></div>
        </div>
      </div>
      ${views.safety()}
    </div>`;
  };

  views.homieRequests = function () {
    const s = st();
    const r = s.homieRequests;
    if (!r.length) return "";
    return `<section aria-labelledby="homie-req-title">
      <div class="list-head"><h2 id="homie-req-title">Requests</h2><span class="count">${r.length}</span></div>
      <div class="pad">
        ${r
          .map(
            (req) => `<div class="homie-request">
              <div class="person-line">
                <button class="person-name" type="button" data-action="open-user" data-user="${esc(req.from)}">${esc(req.from)}</button>
                ${ui.badge("Vibe check", "badge-brand")}
                <span class="dot"></span><span class="meta">${ui.timeAgo(req.at)}</span>
              </div>
              <p class="quote">${esc(req.note)}</p>
              <div class="actions">
                <button class="btn btn-primary btn-sm" type="button" data-action="homie-accept" data-id="${esc(req.id)}">Cool!</button>
                <button class="btn btn-outline btn-sm" type="button" data-action="homie-bench" data-id="${esc(req.id)}">Bench</button>
                <button class="btn btn-outline btn-sm" type="button" data-action="homie-reject" data-id="${esc(req.id)}">Sorry!</button>
              </div>
            </div>`
          )
          .join("")}
      </div>
    </section>`;
  };

  views.relationships = function () {
    const rr = st().relationshipRequests;
    if (!rr || !rr.length) return "";
    return `<section>
      <div class="list-head"><h2>Relationship requests</h2><span class="count">needs your yes</span></div>
      <div class="pad">
        ${rr
          .map(
            (r) => `<div class="homie-request">
              <div class="person-line">
                <button class="person-name" type="button" data-action="open-user" data-user="${esc(r.from)}">${esc(r.from)}</button>
                ${ui.badge(r.type, "badge-warn")}
                <span class="dot"></span><span class="meta">${ui.timeAgo(r.at)}</span>
              </div>
              <p class="quote">“Can we call this a ${esc(r.type.toLowerCase())}?”</p>
              <div class="actions">
                <button class="btn btn-primary btn-sm" type="button" data-action="rel-accept" data-id="${esc(r.id)}">Accept</button>
                <button class="btn btn-outline btn-sm" type="button" data-action="rel-decline" data-id="${esc(r.id)}">Not now</button>
              </div>
            </div>`
          )
          .join("")}
      </div>
    </section>`;
  };

  views.homieCircle = function () {
    const s = st();
    const list = s.homies.slice(0, 7);
    const cx = 160;
    const cy = 104;
    const r = 76;
    const nodes = list.map((u, i) => {
      const angle = (i / list.length) * Math.PI * 2 - Math.PI / 2;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r * 0.78;
      return { u, x, y };
    });
    return `<section aria-labelledby="circle-title">
      <div class="list-head">
        <h2 id="circle-title">Your circle</h2>
        <span class="count">only you can see this</span>
      </div>
      <div class="graph-wrap">
        <svg class="graph" viewBox="0 0 320 208" role="img"
          aria-label="Your Homies circle: ${esc(list.join(", "))}">
          ${nodes.map((n) => `<line x1="${cx}" y1="${cy}" x2="${n.x.toFixed(1)}" y2="${n.y.toFixed(1)}"/>`).join("")}
          ${nodes
            .map(
              (n) => `<circle class="node" cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="3.5"/>
                <text x="${n.x.toFixed(1)}" y="${(n.y - 10).toFixed(1)}" text-anchor="middle">${esc(
                n.u.length > 13 ? n.u.slice(0, 11) + "…" : n.u
              )}</text>`
            )
            .join("")}
          <circle class="center-node" cx="${cx}" cy="${cy}" r="17"/>
          <text x="${cx}" y="${cy + 3.5}" text-anchor="middle" fill="#fff" style="font-size:10px;font-weight:700">You</text>
        </svg>
        <div class="graph-caption">${ui.icon("lock", 10)} Private graph · usernames only · never shared with admins</div>
      </div>
    </section>`;
  };

  views.homieList = function () {
    const s = st();
    if (!s.homies.length) {
      return `<div class="empty"><b>No Homies yet</b><p>Send a Vibe Check to someone from the suggestions below.</p></div>`;
    }
    return `<section>
      <div class="list-head"><h2>Your Homies</h2><span class="count">${s.homies.length}</span></div>
      <div class="pad">
        ${s.homies
          .map((u) => {
            const label = (s.relLabels || {})[u];
            return `<div class="person">
              <div class="person-main">
                <div class="person-line">
                  <button class="person-name" type="button" data-action="open-user" data-user="${esc(u)}">${esc(u)}</button>
                  ${ui.badge("Homie", "badge-brand")}
                  ${label ? ui.badge(label, "badge-warn") : ""}
                </div>
                <div class="person-meta">Texting is free · Calls ৳1/min</div>
              </div>
              <div class="aside-actions">
                <button class="btn btn-outline btn-sm" type="button" data-action="open-chat" data-user="${esc(u)}">Chat</button>
                <button class="btn btn-ghost btn-sm" type="button" data-action="homie-call" data-user="${esc(u)}">Call</button>
              </div>
            </div>`;
          })
          .join("")}
      </div>
    </section>`;
  };

  views.homieSuggestions = function () {
    const list = st().suggestions;
    return `<section>
      <div class="list-head"><h2>People you might vibe with</h2><span class="count">never by real identity</span></div>
      <div class="pad">
        ${list
          .map(
            (x) => `<div class="person">
              <div class="person-main">
                <button class="person-name" type="button" data-action="open-user" data-user="${esc(x.user)}">${esc(x.user)}</button>
                <div class="person-meta">${esc(x.context)}</div>
              </div>
              <div class="aside-actions">
                <button class="btn btn-outline btn-sm" type="button" data-action="homie-request" data-user="${esc(x.user)}">Request Homie</button>
                <button class="btn btn-ghost btn-sm" type="button" data-action="vibe-check" data-user="${esc(x.user)}">Vibe Check</button>
              </div>
            </div>`
          )
          .join("")}
      </div>
    </section>`;
  };

  views.directoryUsers = function () {
    const s = st();
    const set = new Set([
      ...s.homies,
      ...s.suggestions.map((x) => x.user),
      ...s.homieRequests.map((x) => x.from),
      ...s.relationshipRequests.map((x) => x.from),
      ...s.listeners.map((x) => x.user),
      ...s.healers.map((x) => x.user),
      ...s.posts.filter((p) => p.kind === "post").map((p) => p.user),
    ]);
    set.delete(s.me.username);
    return [...set];
  };

  views.homieSearchResults = function (q) {
    const s = st();
    const needle = String(q || "").trim().toLowerCase();
    const results = views.directoryUsers().filter((u) => u.toLowerCase().includes(needle));
    if (!needle) return "";
    if (!results.length) {
      return `<div class="pad"><div class="empty"><b>No one matches “${esc(q)}”</b><p>Usernames are anonymous and fixed. Try a shorter search.</p></div></div>`;
    }
    return `<section aria-labelledby="search-results-title">
      <div class="list-head"><h2 id="search-results-title">Results</h2><span class="count">${results.length}</span></div>
      <div class="pad">
        ${results
          .map((u) => {
            const homie = s.homies.includes(u);
            return `<div class="person">
              <div class="person-main">
                <div class="person-line">
                  <button class="person-name" type="button" data-action="open-user" data-user="${esc(u)}">${esc(u)}</button>
                  ${homie ? ui.badge("Homie", "badge-brand") : ""}
                </div>
                <div class="person-meta">${homie ? "Already in your circle" : "Anonymous user"}</div>
              </div>
              <div class="aside-actions">
                ${homie
                  ? `<button class="btn btn-outline btn-sm" type="button" data-action="open-chat" data-user="${esc(u)}">Chat</button>`
                  : `<button class="btn btn-outline btn-sm" type="button" data-action="homie-request" data-user="${esc(u)}">Request Homie</button>
                     <button class="btn btn-ghost btn-sm" type="button" data-action="vibe-check" data-user="${esc(u)}">Vibe Check</button>`}
              </div>
            </div>`;
          })
          .join("")}
      </div>
    </section>`;
  };

  /* =========================================================
     Listeners
     ========================================================= */

  views.listeners = function (sub) {
    const tab = sub || st().ui.listenerTab || "owned";
    return `<div class="page-fade">
      <div class="page-head">
        <div>
          <h1>Listeners</h1>
          <p>Peer support in 30-minute pools. Chat is always free.</p>
        </div>
      </div>
      <nav class="subtabs" aria-label="Listener sections">
        ${[["owned", "Owned"], ["listeners", "Listeners"], ["healers", "Healers"]]
          .map(
            ([key, label]) =>
              `<a class="subtab" href="#/listeners/${key}" ${tab === key ? 'aria-current="page"' : ""}>${label}</a>`
          )
          .join("")}
      </nav>
      <div class="segmented-panels">
        ${tab === "owned" ? views.ownedListeners() : tab === "healers" ? views.healersList() : views.listenersList()}
      </div>
      ${views.safety()}
    </div>`;
  };

  views.ownedListeners = function () {
    const s = st();
    const bal = s.listenerBalance || 0;
    const packs = s.packs.filter((p) => p.tier === "listener" && p.expiresAt > Date.now());
    const expiry = packs.length ? new Date(Math.min(...packs.map((p) => p.expiresAt))).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "—";
    const owned = [...new Set([...s.savedListeners, ...s.callHistory.map((c) => c.who)])];
    const minsLeft = Math.round(bal / 60);
    const ringMax = Math.max(30, Math.ceil(minsLeft / 30) * 30);
    return `<div>
      <div class="balance-card">
        ${ui.ring(minsLeft, ringMax, String(minsLeft), "min left")}
        <div class="balance-main">
          <h3>Listener time</h3>
          <p>30-minute pool · expires ${expiry}</p>
          <div class="balance-actions">
            <button class="btn btn-primary btn-sm" type="button" data-action="buy-listener-pack">Buy 30 min · 100 pts</button>
            <button class="btn btn-ghost btn-sm" type="button" data-action="buy-points">${ui.n(me().points)} pts ${icon("plus", 13)}</button>
          </div>
        </div>
      </div>

      <div class="panel" style="margin:12px var(--gutter) 0">
        <div class="spread">
          <div>
            <div class="panel-title">Healer minutes</div>
            <div class="panel-sub">A separate pool. ৳300 per 30 minutes.</div>
          </div>
          <div style="text-align:right">
            <div class="strong tnum" style="font-size:17px">${Math.round((s.healerBalance || 0) / 60)} min</div>
            <button class="text-btn" type="button" data-action="buy-healer-pack">Buy 30 min</button>
          </div>
        </div>
      </div>

      <div class="list-head"><h2>My Listeners</h2><span class="count">${owned.length}</span></div>
      <div class="pad">
        ${owned
          .map((u) => {
            const l = d.listener(u) || d.healer(u);
            if (!l) return "";
            const hist = s.callHistory.filter((c) => c.who === u);
            const last = hist.length ? ui.timeAgo(hist[0].at) : "never";
            return `<div class="person">
              <div class="person-main">
                <div class="person-line">
                  <button class="person-name" type="button" data-action="open-user" data-user="${esc(u)}">${esc(u)}</button>
                  ${ui.badge(l.tier === "healer" ? "Healer" : "Listener", "badge-brand")}
                  ${ui.statusDot(l.status)}
                  <span class="meta">${esc(l.status[0].toUpperCase() + l.status.slice(1))}</span>
                </div>
                <div class="person-meta">Last talked ${last} · ${esc(l.tags)}</div>
              </div>
              <div class="aside-actions">
                <button class="btn btn-outline btn-sm" type="button" data-action="listener-chat" data-user="${esc(u)}">Chat</button>
                <button class="btn btn-ghost btn-sm" type="button" data-action="listener-call" data-user="${esc(u)}" data-tier="${l.tier}">Call</button>
              </div>
            </div>`;
          })
          .join("") || `<div class="empty"><b>No Listeners saved yet</b><p>Browse the directory and start with a free chat.</p></div>`}
      </div>

      <div class="list-head"><h2>Session history</h2><span class="count">recent</span></div>
      <div class="pad">
        ${s.callHistory
          .slice(0, 4)
          .map(
            (c) => `<div class="rowline">
              <div class="l"><b>${esc(c.who)}</b><span>${new Date(c.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })} · ${Math.round(c.seconds / 60)} min${c.rating ? " · ★ " + c.rating : ""}</span></div>
              <div class="r">${Math.round(c.seconds / 60)}m</div>
            </div>`
          )
          .join("")}
      </div>

      <div class="list-head"><h2>Packs & receipts</h2><span class="count">${packs.length}</span></div>
      <div class="pad">
        ${packs
          .map(
            (p) => `<div class="rowline">
              <div class="l"><b>${esc(p.label)}</b><span>Bought ${new Date(p.purchasedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })} · expires ${new Date(p.expiresAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span></div>
              <div class="r">−${p.pricePoints} pts</div>
            </div>`
          )
          .join("") || `<div class="empty" style="padding:18px 0"><p>No active packs.</p></div>`}
        <button class="btn btn-outline btn-sm mt-3" type="button" data-action="setting-section" data-section="wallet">Wallet & receipts</button>
      </div>
    </div>`;
  };

  views.listenersList = function () {
    const s = st();
    const filter = s.ui.listenerFilter || "all";
    let list = s.listeners;
    if (filter === "online") list = list.filter((l) => l.status === "online");
    if (filter === "crisis") list = list.filter((l) => /crisis/i.test(l.tags));
    return `<div>
      <div class="pad" style="padding-bottom:6px">
        <div class="chips" role="group" aria-label="Filter listeners">
          <button class="chip" type="button" data-action="listener-filter" data-filter="all" aria-pressed="${filter === "all"}">All</button>
          <button class="chip" type="button" data-action="listener-filter" data-filter="online" aria-pressed="${filter === "online"}">Online now</button>
          <button class="chip" type="button" data-action="listener-filter" data-filter="crisis" aria-pressed="${filter === "crisis"}">Crisis-trained</button>
        </div>
      </div>
      <div class="pad">
        ${list
          .map(
            (l) => `<div class="person">
              <div class="person-main">
                <div class="person-line">
                  <button class="person-name" type="button" data-action="open-user" data-user="${esc(l.user)}">${esc(l.user)}</button>
                  ${ui.badge("Listener", "badge-brand")}
                  ${ui.statusDot(l.status)}
                  <span class="meta">${esc(l.status)}</span>
                </div>
                <div class="person-meta"><span class="rating">${l.rating}</span><span class="dot"></span>${ui.n(l.hours)}h listened<span class="dot"></span>${esc(l.langs.join(" · "))}</div>
                <p class="person-bio">${esc(l.bio)}</p>
                <div class="person-meta">${esc(l.tags)}</div>
                <div class="person-actions">
                  <button class="btn btn-outline btn-sm" type="button" data-action="listener-chat" data-user="${esc(l.user)}">Chat · free</button>
                  <button class="btn btn-primary btn-sm" type="button" data-action="listener-call" data-user="${esc(l.user)}" data-tier="listener" ${l.status === "offline" ? 'aria-disabled="true"' : ""}>Call</button>
                  <button class="btn btn-ghost btn-sm" type="button" data-action="save-listener" data-user="${esc(l.user)}">Save</button>
                </div>
              </div>
            </div>`
          )
          .join("") || ui.empty("No one online", "Try All or check back in a few minutes.")}
        <div class="notice mt-3">${icon("clock", 16)}<div><strong>How calls are billed.</strong> Only connected seconds come out of your pool. Rejected or failed calls cost nothing.</div></div>
      </div>
    </div>`;
  };

  views.healersList = function () {
    const s = st();
    return `<div>
      <div class="pad">
        <div class="notice">${icon("shield", 16)}<div><strong>Healers are vetted and unlimited.</strong> Higher verification, priority booking, and no daily session cap. ৳300 per 30 minutes; minutes stack and stay until expiry.</div></div>
        <div class="panel mt-3" style="display:flex;align-items:center;justify-content:space-between;gap:12px">
          <div><div class="panel-title">Healer time</div><div class="panel-sub">${Math.round((s.healerBalance || 0) / 60)} of 30 min remaining</div></div>
          <button class="btn btn-primary btn-sm" type="button" data-action="buy-healer-pack">Buy 30 min · ৳300</button>
        </div>
        ${s.healers
          .map(
            (h) => `<div class="person">
              <div class="person-main">
                <div class="person-line">
                  <button class="person-name" type="button" data-action="open-user" data-user="${esc(h.user)}">${esc(h.user)}</button>
                  ${ui.badge("Healer", "badge-brand")}
                  ${ui.statusDot(h.status)}
                  <span class="meta">${esc(h.status)}</span>
                </div>
                <div class="person-meta"><span class="rating">${h.rating}</span><span class="dot"></span>${ui.n(h.hours)}h<span class="dot"></span>${esc(h.langs.join(" · "))}</div>
                <p class="person-bio">${esc(h.bio)}</p>
                <div class="person-actions">
                  <button class="btn btn-outline btn-sm" type="button" data-action="listener-chat" data-user="${esc(h.user)}">Chat · free</button>
                  <button class="btn btn-primary btn-sm" type="button" data-action="listener-call" data-user="${esc(h.user)}" data-tier="healer">Call</button>
                </div>
              </div>
            </div>`
          )
          .join("")}
        <div class="notice mt-3">${icon("lock", 16)}<div>Healers only ever see your anonymous username — never your phone, email or date of birth.</div></div>
      </div>
    </div>`;
  };

  /* =========================================================
     Therapy
     ========================================================= */

  views.therapy = function () {
    const hires = d.myTherapists();
    return `<div class="page-fade">
      <div class="page-head">
        <div><h1>Therapy</h1><p>Public professional profiles. Text only — credentials, not photos.</p></div>
        <span class="badge">${st().therapists.length} therapists</span>
      </div>
      <div class="pad" style="padding-bottom:4px">
        <div class="notice">${icon("info", 16)}<div><strong>Not an emergency service.</strong> If you are in immediate danger, call 999. <button class="inline-link" type="button" data-action="crisis" style="font-size:inherit">Crisis support</button></div></div>
      </div>
      ${hires.length ? views.myTherapistsBlock(hires) : ""}
      <div class="filters">
        <div class="search-wrap">
          <span class="search-ico">${icon("search", 16)}</span>
          <input class="input search-input" type="search" placeholder="Search specialty, city or name"
            value="${esc(st().ui.therapyQuery || "")}" aria-label="Search therapists" data-input="therapy-search" />
        </div>
        <div class="filters-row" role="group" aria-label="Session mode">
          ${[["all", "All modes"], ["Online", "Online"], ["In-person", "In-person"]]
            .map(
              ([k, label]) =>
                `<button class="chip" type="button" data-action="therapy-mode" data-mode="${k}" aria-pressed="${(st().ui.therapyMode || "all") === k}">${label}</button>`
            )
            .join("")}
        </div>
        <div class="spread">
          <span class="meta">Fees are set by each therapist</span>
          <label class="row" style="gap:6px">
            <span class="sr-only">Sort therapists</span>
            <select class="select" data-input="therapy-sort" style="min-height:34px;width:auto;font-size:11.5px;padding:6px 30px 6px 10px">
              <option value="recommended" ${(st().ui.therapySort || "recommended") === "recommended" ? "selected" : ""}>Recommended</option>
              <option value="fee" ${st().ui.therapySort === "fee" ? "selected" : ""}>Fee: low to high</option>
              <option value="rating" ${st().ui.therapySort === "rating" ? "selected" : ""}>Rating</option>
            </select>
          </label>
        </div>
      </div>
      <div id="therapy-list">${views.therapyList()}</div>
      ${views.safety()}
    </div>`;
  };

  views.therapyList = function () {
    const s = st();
    const q = (s.ui.therapyQuery || "").trim().toLowerCase();
    const mode = s.ui.therapyMode || "all";
    let list = [...s.therapists];
    if (q) {
      list = list.filter((t) =>
        [t.name, t.specialty, t.city, t.conditions, t.degrees].join(" ").toLowerCase().includes(q)
      );
    }
    if (mode !== "all") list = list.filter((t) => t.modes.includes(mode));
    if (s.ui.therapySort === "fee") list.sort((a, b) => a.fee - b.fee);
    else if (s.ui.therapySort === "rating") list.sort((a, b) => b.rating - a.rating);
    else list.sort((a, b) => b.rating - a.rating || a.fee - b.fee);
    if (!list.length) {
      return `<div class="empty"><b>No therapists match</b><p>Try another specialty or clear the mode filter.</p><button class="btn btn-outline btn-sm" type="button" data-action="therapy-reset">Clear filters</button></div>`;
    }
    return list.map((t) => views.therapistRow(t)).join("");
  };

  views.therapistRow = function (t) {
    return `<article class="therapist">
      <div class="therapist-main">
        <div class="therapist-name">${esc(t.name)} ${t.verified ? ui.badge("Verified", "badge-ok") : ""}</div>
        <div class="degrees">${esc(t.degrees)}</div>
        <div class="therapist-meta">
          <span>${esc(t.specialty)}</span><span class="dot"></span><span>${esc(t.city)}</span>
        </div>
        <div class="therapist-meta">
          <span class="rating">${t.rating}</span><span class="dot"></span><span>${esc(t.available)}</span>
          <span class="dot"></span><span>${esc(t.modes.join(" · "))}</span><span class="dot"></span><span>${esc(t.langs.join(" · "))}</span>
        </div>
        <div class="therapist-actions">
          <button class="btn btn-outline btn-sm" type="button" data-action="nav" data-to="#/therapy/${esc(t.id)}">View profile</button>
          <button class="btn btn-primary btn-sm" type="button" data-action="hire" data-id="${esc(t.id)}">Hire</button>
        </div>
      </div>
      <div class="fee-box" aria-label="Fee ${ui.money(t.fee)} per ${t.duration} minutes">
        <b>${ui.money(t.fee)}</b>
        <span>per session · ${t.duration} min</span>
      </div>
    </article>`;
  };

  views.myTherapistsBlock = function (hires) {
    return `<section aria-labelledby="my-therapists-title">
      <div class="list-head"><h2 id="my-therapists-title">My Therapists</h2><span class="count">${hires.length}</span></div>
      <div class="pad">
        ${hires
          .map((h) => {
            const statusLabel =
              h.status === "paid_pending_acceptance"
                ? "Awaiting therapist acceptance · full refund after 48h"
                : h.status === "accepted"
                ? `Confirmed${h.slot ? " · " + h.slot : ""}`
                : h.status === "completed"
                ? "Session completed"
                : h.status === "refunded" || h.status === "expired"
                ? "Refunded"
                : h.status;
            return `<div class="appt-card mb-2">
              <div class="when">${esc(statusLabel)}</div>
              <h3>${esc(h.therapistName)}</h3>
              <p>${ui.money(h.fee)} paid · held in escrow · hire ${esc(h.id)}</p>
              <div class="row mt-2" style="gap:7px;flex-wrap:wrap">
                ${h.status === "accepted" ? `<button class="btn btn-outline btn-sm" type="button" data-action="hire-receipt" data-id="${esc(h.id)}">Session details</button>` : `<button class="btn btn-outline btn-sm" type="button" data-action="hire-receipt" data-id="${esc(h.id)}">Receipt</button>`}
                <button class="btn btn-ghost btn-sm" type="button" data-action="hire-support" data-id="${esc(h.id)}">Get help</button>
              </div>
            </div>`;
          })
          .join("")}
      </div>
    </section>`;
  };

  views.therapyProfile = function (id) {
    const t = d.therapist(id);
    if (!t) {
      return `<div class="empty"><b>Therapist not found</b><p>They may have hidden their profile.</p><a class="btn btn-outline btn-sm" href="#/therapy">Back to therapy</a></div>`;
    }
    return `<div class="page-fade">
      <div class="profile-hero-therapy">
        <div class="profile-name-line">
          <h1>${esc(t.name)}</h1>
          ${t.verified ? ui.badge("Verified", "badge-ok") : ""}
        </div>
        <p class="degrees">${esc(t.degrees)}</p>
        <div class="therapist-meta mt-2">
          <span>${esc(t.specialty)}</span><span class="dot"></span><span>${esc(t.city)}</span><span class="dot"></span>
          <span class="rating">${t.rating}</span><span class="meta">(${t.reviewsCount} reviews)</span>
        </div>
        <div class="fee-banner">
          <div>
            <div class="amount">${ui.money(t.fee)}</div>
            <div class="per">per session · ${t.duration} min · fee set by therapist</div>
          </div>
          <button class="btn btn-primary" type="button" data-action="hire" data-id="${esc(t.id)}">Hire</button>
        </div>
      </div>

      <div class="pad" style="padding-top:16px">
        <div class="notice mb-3">${icon("info", 16)}<div><strong>Not an emergency service.</strong> For immediate danger call 999. <button class="inline-link" type="button" data-action="crisis" style="font-size:inherit">Crisis support</button></div></div>
        <dl class="detail-list">
          <div class="detail-row"><dt>Registration</dt><dd>${esc(t.reg)} ${t.verified ? ui.badge("Verified", "badge-ok") : ""}</dd></div>
          <div class="detail-row"><dt>Experience</dt><dd>${t.experience} years</dd></div>
          <div class="detail-row"><dt>Session mode</dt><dd>${esc(t.modes.join(" · "))}</dd></div>
          <div class="detail-row"><dt>Languages</dt><dd>${esc(t.langs.join(" · "))}</dd></div>
          <div class="detail-row"><dt>Chamber</dt><dd>${esc(t.clinic)}<div class="mt-1"><button class="text-btn" type="button" data-action="map" data-id="${esc(t.id)}">View map details</button></div></dd></div>
          <div class="detail-row"><dt>Professional email</dt><dd><a href="mailto:${esc(t.email)}">${esc(t.email)}</a></dd></div>
        </dl>

        <div class="mt-4">
          <h2 style="font-size:14px;margin-bottom:6px">About</h2>
          <p class="subtle" style="font-size:13.5px;line-height:1.6">${esc(t.bio)}</p>
        </div>

        <div class="mt-4">
          <h2 style="font-size:14px;margin-bottom:7px">Works with</h2>
          <div class="chips">${t.conditions.split(", ").map((c) => `<span class="chip">${esc(c)}</span>`).join("")}</div>
        </div>

        <div class="mt-4">
          <h2 style="font-size:14px;margin-bottom:7px">Next available</h2>
          <div class="chips">${t.slots.map((sl) => `<span class="chip">${icon("clock", 12)} ${esc(sl)}</span>`).join("")}</div>
          <p class="field-hint mt-1">Slots are confirmed by the therapist after you hire.</p>
        </div>

        <div class="mt-4">
          <h2 style="font-size:14px;margin-bottom:2px">Reviews</h2>
          <p class="field-hint mb-2">Only people with a completed paid session can review.</p>
          ${t.reviews.length
            ? t.reviews
                .map(
                  (r) => `<div class="review">
                    <div class="person-line">
                      <span class="person-name" style="font-size:13px">${esc(r.user)}</span>
                      <span class="rating">${r.rating}</span><span class="dot"></span><span class="meta">${esc(r.at)}</span>
                    </div>
                    <p>${esc(r.text)}</p>
                  </div>`
                )
                .join("")
            : `<p class="small muted">No reviews yet.</p>`}
        </div>
        <div style="height:88px"></div>
      </div>

      <div class="hirebar">
        <button class="btn btn-primary btn-lg grow" type="button" data-action="hire" data-id="${esc(t.id)}">Hire ${esc(t.name)} · ${ui.money(t.fee)}</button>
        <button class="btn btn-outline btn-lg" type="button" data-action="report" data-type="therapist" data-target="${esc(t.name)}">Report</button>
      </div>
    </div>`;
  };

  /* =========================================================
     Profile
     ========================================================= */

  views.profile = function (username) {
    const s = st();
    const mine = !username || username === s.me.username;
    if (!mine) return views.otherProfile(username);
    const my = d.myStory();
    const myPosts = s.posts.filter((p) => p.kind === "post" && p.user === s.me.username);
    const app = s.myApplication;
    return `<div class="page-fade">
      <div class="profile-hero">
        <div class="profile-name-line">
          <h1 class="profile-name ${my.length ? "has-story" : ""}">${esc(s.me.username)}</h1>
          ${my.length ? `<button class="text-btn" type="button" data-action="story-own-open">Watch story</button>` : ""}
        </div>
        <div class="profile-sub">${views.statChipsInline()}</div>
        <div class="counts">
          <span><b>${s.homies.length}</b> Homies</span><span class="sep">/</span>
          <span><b>${s.benched || 2}</b> Benched</span>
          <span class="sep">/</span><span>Joined ${esc(s.me.joined)}</span>
        </div>
        <div class="spread mt-3">
          <span class="kicker">About you</span>
          <button class="text-btn" type="button" data-action="edit-profile">${icon("edit", 13)} Edit</button>
        </div>
        <div class="favorites">
          <div class="fav"><span>Birthdate</span><b>${esc(s.me.birthdate)}</b></div>
          <div class="fav"><span>Favorite date</span><b>${esc(s.me.favDate)}</b></div>
          <div class="fav"><span>Hobbies</span><b>${esc(s.me.hobbies)}</b></div>
          <div class="fav"><span>Favorite movie</span><b>${esc(s.me.movie)}</b></div>
          <div class="fav"><span>Favorite game</span><b>${esc(s.me.game)}</b></div>
          <div class="fav"><span>Favorite actor</span><b>${esc(s.me.actor)}</b></div>
        </div>
      </div>

      <section class="pad" style="padding-top:16px">
        <div class="spread" style="margin-bottom:9px">
          <h2 style="font-size:14px">Highlights</h2>
          <span class="meta">${ui.icon("lock", 11)} kept by you</span>
        </div>
        <div class="highlights">
          ${s.highlights
            .map(
              (h) => `<button class="highlight-chip" type="button" data-action="highlight-open" data-id="${esc(h.id)}">
                <span class="h-top">${icon(h.kind === "voice" ? "mic" : "sticker", 10)} ${esc(h.label)}</span>
                <span class="h-body">${esc(h.body)}</span>
              </button>`
            )
            .join("")}
          <button class="highlight-chip" type="button" data-action="highlight-info">
            <span class="h-top">${icon("plus", 10)} Add</span>
            <span class="h-body">Keep a story before it disappears.</span>
          </button>
        </div>
      </section>

      <section class="pad" style="padding-top:14px">
        <div class="become-card">
          <div class="spread">
            <div>
              <div class="panel-title">${s.me.isListener ? "You’re a Listener" : "Become a Listener"}</div>
              <div class="panel-sub">${s.me.isListener ? "Listener Mode is available from the header menu or Settings." : "18+ only. Real details stay with Admins; users only ever see your username."}</div>
            </div>
            ${s.me.isListener ? ui.badge("Approved", "badge-ok") : app ? ui.badge(views.appStatusLabel(app.status), app.status === "rejected" ? "badge-danger" : "badge-warn") : ""}
          </div>
          ${app ? views.applicationStatus(app) : ""}
          <div class="flow-actions mt-3">
            ${s.me.isListener
              ? `<button class="btn btn-primary btn-sm" type="button" data-action="nav" data-to="#/listener-mode">Open Listener Mode</button>`
              : app
              ? `<button class="btn btn-outline btn-sm" type="button" data-action="listener-app-status">View application</button>`
              : `<button class="btn btn-primary btn-sm" type="button" data-action="apply-listener">Apply to listen</button>`}
          </div>
        </div>
      </section>

      <div class="pad" style="padding-top:16px">
        ${views.composer()}
      </div>

      <div class="list-head"><h2>Your posts</h2><span class="count">${myPosts.length}</span></div>
      <section aria-label="Your posts">
        ${myPosts.length ? myPosts.map(views.post).join("") : ui.empty("Nothing posted yet", "Your permanent posts live here. Stories disappear after 24 hours.")}
      </section>
      ${views.safety()}
    </div>`;
  };

  views.statChipsInline = function () {
    const m = me();
    return `<button class="stat stat-aura" type="button" data-action="aura-info" aria-label="Aura ${ui.n(m.aura)}">
        <span class="k">Aura</span><b>${ui.n(m.aura)}</b>
      </button>
      <div class="stat stat-points" role="group" aria-label="Aura Points ${ui.n(m.points)}">
        <span class="k">Aura Points</span><b>${ui.n(m.points)}</b>
        <span class="dot-sep"></span>
        <button class="plus-btn" type="button" data-action="buy-points" aria-label="Buy Aura Points">${icon("plus", 15)}</button>
      </div>`;
  };

  views.applicationStatus = function (app) {
    const steps = ["submitted", "under_review", "approved"];
    const idx = app.status === "approved" ? 2 : app.status === "under_review" ? 1 : 0;
    return `<div class="mt-3">
      <div class="status-steps" aria-hidden="true">
        ${steps.map((_, i) => `<span class="${i < idx ? "done" : i === idx ? "on" : ""}"></span>`).join("")}
      </div>
      <p class="field-hint mt-2">${esc(views.appStatusCopy(app.status))}</p>
    </div>`;
  };

  views.appStatusLabel = function (status) {
    return {
      submitted: "Submitted",
      under_review: "Under review",
      more_info: "More info needed",
      approved: "Approved",
      rejected: "Rejected",
    }[status] || String(status);
  };

  views.appStatusCopy = function (status) {
    return {
      submitted: "Submitted. An Admin will review it privately.",
      under_review: "Under review. You’ll get a notification when the status changes.",
      more_info: "Admin asked for more information.",
      approved: "Approved. Listener Mode is now available.",
      rejected: "Not approved this time. You can reply for feedback or reapply after the cooldown.",
    }[status] || "";
  };

  views.otherProfile = function (username) {
    const s = st();
    const homie = s.homies.includes(username);
    const blocked = s.blocks.includes(username);
    const u = s.listeners.find((l) => l.user === username) || s.healers.find((l) => l.user === username);
    const theirStories = d.activeStories().filter((x) => x.user === username);
    const posts = s.posts.filter((p) => p.kind === "post" && p.user === username && d.canSee(p, username));
    return `<div class="page-fade">
      <div class="profile-hero">
        <div class="profile-name-line">
          <h1 class="profile-name ${theirStories.length ? "has-story" : ""}">${esc(username)}</h1>
          ${u ? ui.badge(u.tier === "healer" ? "Healer" : "Listener", "badge-brand") : ""}
          ${homie ? ui.badge("Homie", "badge-brand") : ""}
        </div>
        <p class="panel-sub mt-2">${homie ? "Anonymous friend · in your circle" : u ? esc(u.bio) : "Anonymous user"}</p>
        <div class="counts">
          ${s.settings.privacy.auraVisible !== "Nobody" ? `<span><b>${ui.n(300 + (ui.hash(username) % 1600))}</b> Aura</span>` : `<span class="muted">Aura hidden</span>`}
          ${homie ? `<span class="sep">/</span><span><b>${s.homies.length}</b> Homies</span>` : ""}
        </div>
        ${blocked ? ui.notice("danger", "You blocked this account. <strong>Unblock</strong> to see their profile and posts.") : ""}
        <div class="flow-actions mt-3">
          ${blocked
            ? `<button class="btn btn-outline btn-sm" type="button" data-action="unblock" data-user="${esc(username)}">Unblock</button>`
            : homie
            ? `<button class="btn btn-primary btn-sm" type="button" data-action="open-chat" data-user="${esc(username)}">Message</button>
               <button class="btn btn-outline btn-sm" type="button" data-action="homie-call" data-user="${esc(username)}">Call</button>
               <button class="btn btn-ghost btn-sm" type="button" data-action="user-menu" data-user="${esc(username)}">More</button>`
            : `<button class="btn btn-primary btn-sm" type="button" data-action="homie-request" data-user="${esc(username)}">Request Homie</button>
               <button class="btn btn-outline btn-sm" type="button" data-action="vibe-check" data-user="${esc(username)}">Vibe Check</button>
               <button class="btn btn-ghost btn-sm" type="button" data-action="user-menu" data-user="${esc(username)}">More</button>`}
          ${theirStories.length ? `<button class="btn btn-ghost btn-sm" type="button" data-action="story-open" data-user="${esc(username)}">Watch story</button>` : ""}
        </div>
      </div>
      <div class="list-head"><h2>Posts</h2><span class="count">${posts.length}</span></div>
      <section>${posts.length ? posts.map(views.post).join("") : ui.empty("Nothing public", "This person hasn’t shared permanent posts with you.")}</section>
      ${views.safety()}
    </div>`;
  };

  /* =========================================================
     Settings
     ========================================================= */

  views.settings = function () {
    const s = st();
    const m = s.me;
    const row = (section, title, sub, value) => `<button class="settings-row" type="button" data-action="setting-section" data-section="${section}">
      <span class="s-main"><span class="s-title">${title}</span>${sub ? `<span class="s-sub">${sub}</span>` : ""}</span>
      ${value ? `<span class="s-value">${value}</span>` : ""}
      <span class="chev">${icon("right", 15)}</span>
    </button>`;
    return `<div class="page-fade">
      <div class="page-head"><div><h1>Settings</h1><p>Quiet controls. Nothing here is shared without you.</p></div></div>
      <div class="acct-mini">
        <div class="grow">
          <div class="uname">${esc(m.username)}</div>
          <p>Anonymous account · Aura ${ui.n(m.aura)} · ${ui.n(m.points)} Aura Points</p>
        </div>
        <button class="btn btn-outline btn-sm" type="button" data-action="edit-profile">Edit</button>
      </div>

      <div class="settings-groups">
        <div class="settings-group">
          <div class="group-label">Wallet & workspaces</div>
          ${row("wallet", "Wallet", "Aura Points, receipts and ad rewards", ui.n(m.points) + " pts")}
          ${row("listener-mode", m.isListener ? "Listener Mode" : "Listener Mode", m.isListener ? "You’re approved. Open your workspace" : "Preview the workspace demo", m.isListener ? "Open" : "Preview")}
        </div>

        <div class="settings-group">
          <div class="group-label">Account & security</div>
          ${row("account", "Account", "Password, contact details, export & deletion", "")}
          ${row("security", "Security & login", "2FA, devices, login alerts", m.twoFA ? "2FA on" : "2FA off")}
          ${row("notifications", "Notifications", "Push, email and quiet hours", "")}
        </div>

        <div class="settings-group">
          <div class="group-label">Privacy</div>
          ${row("privacy", "Privacy", "Who can see, find, call and request you", "")}
          ${row("story-privacy", "Story privacy", "Audience, receipts, archive, mutes", "")}
          ${row("therapy-privacy", "Therapy privacy", "Who holds your hire details and intake", "")}
          ${row("blocking", "Blocking & mutes", "Blocked, cut off, restricted, muted", `${s.blocks.length} · ${s.mutes.length}`)}
          ${row("safety", "Content & safety", "Sensitive content, hidden words, comments", "")}
        </div>

        <div class="settings-group">
          <div class="group-label">Preferences</div>
          ${row("ads", "Ads", "Campaigns, preferences, ad rewards", "")}
          ${row("shortcuts", "Keyboard shortcuts", "Move faster without the mouse", "?")}
          ${row("help", "Help & support", "FAQ, guidelines, crisis resources", "")}
          ${row("about", "About & demo", "Version, surfaces, reset local demo", "Demo")}
        </div>

        <div class="settings-group">
          <div class="group-label">Appearance</div>
          <div class="settings-row">
            <span class="s-main"><span class="s-title">Theme</span><span class="s-sub">Light and dark both meet AA contrast</span></span>
            <div class="seg" role="group" aria-label="Theme">
              <button type="button" data-action="theme" data-theme-value="light" aria-pressed="${s.theme === "light"}">Light</button>
              <button type="button" data-action="theme" data-theme-value="dark" aria-pressed="${s.theme === "dark"}">Dark</button>
            </div>
          </div>
        </div>

        <div class="settings-group">
          <div class="group-label">Workspace demos</div>
          <button class="settings-row" type="button" data-action="nav" data-to="#/listener-mode">
            <span class="s-main"><span class="s-title">Listener Mode</span><span class="s-sub">Availability, inbox, minutes and payouts</span></span>
            <span class="s-value">Preview</span><span class="chev">${icon("right", 15)}</span>
          </button>
          <button class="settings-row" type="button" data-action="nav" data-to="#/therapist-portal">
            <span class="s-main"><span class="s-title">Therapist Portal</span><span class="s-sub">Hire requests, intake, earnings</span></span>
            <span class="s-value">Demo</span><span class="chev">${icon("right", 15)}</span>
          </button>
          <button class="settings-row" type="button" data-action="nav" data-to="#/admin">
            <span class="s-main"><span class="s-title">Admin Panel</span><span class="s-sub">Restricted data path · PII hidden by design</span></span>
            <span class="s-value">Demo</span><span class="chev">${icon("right", 15)}</span>
          </button>
        </div>
      </div>
      ${views.safety()}
    </div>`;
  };

  views.renderHomieSearch = function (q) {
    const results = document.getElementById("homie-search-results");
    const main = document.getElementById("homie-main");
    if (results) results.innerHTML = views.homieSearchResults(q);
    if (main) main.hidden = !!q;
  };

  views.updateTherapyList = function () {
    const el = document.getElementById("therapy-list");
    if (el) el.innerHTML = views.therapyList();
  };

  views.refresh = function () {
    if (A.render) A.render({ keepScroll: true });
  };
})();
