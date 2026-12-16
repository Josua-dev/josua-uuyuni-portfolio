/* =========================================================================
   Layout, components, pages, intro and motion.
   Runs as a multi-page site, or as a single-file preview (window.__SPA).
   ========================================================================= */
(function () {
  "use strict";
  const S = window.SITE, P = window.PROJECTS, C = window.CATEGORIES, A = window.ARCHIVE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const featured = P.filter((p) => p.featured).sort((a, b) => a.order - b.order);
  const ordered = [...featured, ...P.filter((p) => !p.featured)];
  const catLabel = (id) => (C.find((c) => c.id === id) || {}).label || id;
  /* Case-study URLs: built pages are server-prerendered to <slug>.html at the
     root (window.__PRERENDERED set by build.py), so links go straight there.
     The SPA preview and any non-prerendered serving keep the ?p= route. */
  const projectUrl = (p) => window.__PRERENDERED ? `${p.slug}.html` : `project.html?p=${encodeURIComponent(p.slug)}`;
  /* Privacy-friendly conversion hooks: clicks carrying data-track dispatch a
     ju:track CustomEvent, and beacon to window.__ANALYTICS_ENDPOINT only if
     the owner configures one (no third-party script, no default endpoint). */
  const track = (ev, extra) => { try { document.dispatchEvent(new CustomEvent("ju:track", { detail: { event: ev, ...(extra || {}) } })); if (window.__ANALYTICS_ENDPOINT) navigator.sendBeacon(window.__ANALYTICS_ENDPOINT, JSON.stringify({ event: ev, path: location.pathname, ...(extra || {}) })); } catch (e) {} };
  document.addEventListener("click", (e) => { const a = e.target.closest("a[data-track]"); if (a) track(a.dataset.track, a.dataset.project ? { project: a.dataset.project } : null); });
  const ext = ' <span aria-hidden="true">↗</span>';
  const query = () => (window.__SPA ? window.__Q || "" : location.search);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const root = document.documentElement;
  const store = { get: (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} } };
  /* Decorative-motion preference (NAVBAR spec): persisted in localStorage,
     defaults to the OS reduced-motion setting. Starters and the intro read
     juMotionOn; the navbar toggle flips it and fires ju:motionchange. */
  const MOTION_KEY = "ju-motion";
  const storedMotion = () => { try { return localStorage.getItem(MOTION_KEY); } catch (e) { return null; } };
  let juMotionOn = storedMotion() ? storedMotion() === "on" : !reduce;
  function applyJuMotion() {
    const val = juMotionOn ? "on" : "off", prev = root.dataset.juMotion;
    root.dataset.juMotion = val;
    $$("[data-motion-toggle]").forEach((b) => b.setAttribute("aria-pressed", String(juMotionOn)));
    if (prev !== undefined && prev !== val) document.dispatchEvent(new CustomEvent("ju:motionchange", { detail: { enabled: juMotionOn } }));
  }

  /* ------------------------------------------------------------ chrome */
  const NAV = [["stack", "Stack & skills", "stack.html"], ["projects", "Work", "projects.html"], ["about", "About", "about.html"], ["now", "Now", "now.html"], ["contact", "Contact", "contact.html"]];
  function header(page) {
    const cur = page === "project" ? "projects" : page;
    const act = (id) => (id === cur ? ' aria-current="page"' : "");
    const chev = ' <span class="ju-chev" aria-hidden="true">▾</span>';
    const quickLinks = [
      `<a href="${esc(S.github)}" target="_blank" rel="noopener" data-track="github">GitHub</a>`,
      S.email ? `<a href="mailto:${esc(S.email)}" data-track="email">Email</a>` : "",
      S.linkedin ? `<a href="${esc(S.linkedin)}" target="_blank" rel="noopener" data-track="linkedin">LinkedIn</a>` : "",
      S.cv ? `<a href="${esc(S.cv)}" download data-track="cv_download">Résumé</a>` : "",
    ].filter(Boolean);
    const quickHtml = quickLinks.join("");
    return `<a class="skip" href="#main">Skip to content</a>
    <header class="ju-header site-header" id="ju-header" data-page="${esc(page)}">
      <nav class="ju-nav" aria-label="Portfolio navigation">
        <button class="ju-utility ju-glass ju-motion" type="button" data-motion-toggle aria-label="Decorative motion" aria-pressed="${juMotionOn}" title="Decorative motion"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h4l3-6 4 12 3-9 2 3h4"/></svg></button>
        <div class="ju-wing ju-left">
          <div class="ju-group ju-item" data-menu="stack" data-hover="1"><a href="stack.html"${act("stack")} aria-haspopup="true" aria-expanded="false" aria-controls="ju-stack-panel">Stack &amp; skills${chev}</a><div class="ju-panel ju-glass" id="ju-stack-panel" hidden><a href="stack.html#favourite-tools">Favourite tools</a><a href="stack.html#technical-skills">Technical skills</a></div></div>
          <a href="projects.html"${act("projects")}>Work</a>
        </div>
        <a class="ju-brand" href="index.html" aria-label="${esc(S.name)} — home"><strong>${esc(S.name.toUpperCase())}</strong><small>SOFTWARE DEVELOPER</small></a>
        <div class="ju-wing ju-right"><a href="about.html"${act("about")}>About</a><a href="now.html"${act("now")}>Now</a><a href="contact.html"${act("contact")}>Contact</a></div>
        <div class="ju-quick ju-item" data-menu="quick"><button class="ju-utility ju-glass" type="button" data-quick-toggle aria-label="Quick links" title="Quick links" aria-controls="ju-quick-panel" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 13a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-2 2m3 5a4 4 0 0 0 6 6l2-2"/></svg></button><div class="ju-panel ju-glass" id="ju-quick-panel" hidden>${quickHtml}</div></div>
        <button class="ju-mobile-toggle ju-glass" type="button" aria-controls="ju-mobile-panel" aria-expanded="false">Menu</button>
        <div class="ju-mobile ju-panel ju-glass" id="ju-mobile-panel" hidden>
          <a href="index.html">Home</a>
          <a href="stack.html"${act("stack")}>Stack &amp; skills</a><a class="ju-sub" href="stack.html#favourite-tools">Favourite tools</a><a class="ju-sub" href="stack.html#technical-skills">Technical skills</a>
          <a href="projects.html"${act("projects")}>Work</a>
          <a href="about.html"${act("about")}>About</a><a href="now.html"${act("now")}>Now</a><a href="contact.html"${act("contact")}>Contact</a>${quickHtml}
        </div>
      </nav>
    </header>`;
  }
  function footer() {
    const social = [["GitHub", S.github], S.linkedin && ["LinkedIn", S.linkedin], S.email && ["Email", "mailto:" + S.email]].filter(Boolean);
    const cta = [..."Let’s build something"].map((ch, i) => `<span class="ch" style="transition-delay:${i * 14}ms">${ch === " " ? "&nbsp;" : esc(ch)}</span>`).join("");
    return `<footer class="site-footer"><div class="wrap">
      <div class="foot-cta reveal">
        <a class="h1" href="contact.html" aria-label="Let’s build something — contact">${cta}<span class="ch" style="color:var(--cobalt)">.</span></a>
        <a class="btn" href="contact.html">Get in touch <span class="arr">↗</span></a>
      </div>
      <div class="foot-grid">
        <div><strong style="font-weight:500">${esc(S.name)}</strong><br><span class="muted">${esc(S.role)} — ${esc(S.location)}</span></div>
        <div><h4>Pages</h4><ul><li><a href="index.html">Home</a></li><li><a href="projects.html">Work</a></li><li><a href="about.html">About</a></li><li><a href="now.html">Now</a></li><li><a href="contact.html">Contact</a></li></ul></div>
        <div><h4>Case studies</h4><ul>${featured.slice(0, 6).map((p) => `<li><a href="${projectUrl(p)}">${esc(p.title)}</a></li>`).join("")}</ul></div>
        <div><h4>Elsewhere</h4><ul>${social.map(([l, h]) => `<li><a href="${h}" ${h.startsWith("http") ? 'target="_blank" rel="noopener"' : ""} data-track="${l.toLowerCase()}">${l}</a></li>`).join("")}</ul></div>${S.cv ? `<div><h4>Documents</h4><ul><li><a href="${esc(S.cv)}" download data-track="cv_download">Download CV (PDF)</a></li></ul></div>` : ""}
      </div>
      <div class="foot-base"><span>© ${new Date().getFullYear()} ${esc(S.name)}</span><span>✳︎ Last updated: ${esc(S.updated)}</span><span>Projects sourced from <a class="link" href="${S.github}" target="_blank" rel="noopener">github.com/${esc(S.githubHandle)}</a></span></div>
    </div></footer>`;
  }

  /* award can be a string or { short, title, detail, link, event } */
  const AW = (p) => !p.award ? null : typeof p.award === "string" ? { short: p.award, title: p.award } : p.award;
  const awardPill = (p, cls = "") => { const a = AW(p); if (!a) return ""; const inner = `<span aria-hidden="true">✳︎</span> ${esc(a.short)}`;
    return a.link ? `<a class="award ${cls}" href="${a.link}" target="_blank" rel="noopener">${inner} ↗</a>` : `<p class="award ${cls}">${inner}</p>`; };

  /* ------------------------------------------------------------ components */
  const DARK = { archive: 1, phone: 1, dashboard: 1, iso: 1, terminal: 1, net: 1, particles: 1 };
  /* Responsive screenshot: build.py generates WebP variants next to the
     original (<name>-1024.webp / <name>-640.webp). If a variant is missing
     the browser falls through to the original <img>. */
  function pic(p, alt) {
    const base = p.image.replace(/\.(png|jpe?g)$/i, "");
    return `<picture><source type="image/webp" srcset="${esc(base)}-640.webp 640w, ${esc(base)}-1024.webp 1024w" sizes="(max-width: 860px) 100vw, 1200px"><img src="${esc(p.image)}" alt="${esc(alt === undefined ? "Screenshot of " + p.title : alt)}" loading="lazy" decoding="async" width="1280" height="800"></picture>`;
  }
  function cover(p) {
    if (p.image) return `<div class="cover"><div class="c-par">${pic(p)}</div><div class="c-top mono"><span>${esc(p.repo)}</span>${p.language && p.language !== "—" ? `<span>${esc(p.language)}</span>` : ""}</div></div>`;
    return `<div class="cover${DARK[p.art] ? " dark" : ""}" role="img" aria-label="Illustration for ${esc(p.title)}">
      <div class="c-par">${window.coverArt ? window.coverArt(p) : ""}</div>
      <div class="c-top mono"><span>${esc(p.repo)}</span>${p.language && p.language !== "—" ? `<span>${esc(p.language)}</span>` : ""}</div>
    </div>`;
  }
  function card(p, i, opts = {}) {
    const links = [`<a class="link" href="${p.links.repo}" target="_blank" rel="noopener" data-track="github" data-project="${esc(p.slug)}">GitHub${ext}</a>`];
    if (p.links.live) links.push(`<a class="link" href="${p.links.live}" target="_blank" rel="noopener" data-track="live_demo" data-project="${esc(p.slug)}">Live site${ext}</a>`);
    return `<article class="card reveal" data-cats="${p.categories.join(" ")}">
      <a href="${projectUrl(p)}" class="card-media" aria-label="${esc(p.title)} case study">${cover(p)}</a>
      <div class="card-body">
        <span class="card-num">${pad(i + 1)}</span>
        <h3 class="card-title"><a href="${projectUrl(p)}">${esc(p.title)} <span class="arr">→</span></a></h3>
        ${awardPill(p)}<p class="card-desc">${esc(p.summary)}</p>
        <div class="card-tags">${p.tags.slice(0, opts.tags || 6).map((t) => `<span>${esc(t)}</span>`).join("")}</div>
        <div class="card-links">${links.join("")}</div>
      </div>
    </article>`;
  }


  /* ------------------------------------------------------------ Joonas-style showcase panels */
  const ACCENT = { "ask-the-archive": "#8a5cff", "owafind-2026": "#0039e6", roadfundnamibia: "#e2531d", "moj-case-tracking-system": "#c9a227", movierec: "#6d4bff", "omkumoh-website": "#4f6fe0", "josua-portfolio": "#0b0b0c" };
  let uid = 0;
  function eyeBadge(color, href, label) {
    const id = "rp" + uid++;
    return `<a class="eye-badge" href="${href}" aria-label="${esc(label)}">
      <span class="eye-ring"><svg viewBox="0 0 200 200" aria-hidden="true"><defs><path id="${id}" d="M100 100 m-80 0 a80 80 0 1 1 160 0 a80 80 0 1 1 -160 0"/></defs>
        <circle cx="100" cy="100" r="97" fill="none" stroke="currentColor" stroke-width="1"/>
        <text font-size="15.5" letter-spacing="3.2"><textPath href="#${id}" textLength="498" lengthAdjust="spacing">VIEW PROJECT · VIEW PROJECT · VIEW PROJECT · </textPath></text></svg></span>
      <svg class="eye" viewBox="0 0 120 120" aria-hidden="true"><g transform="rotate(-38 60 60)"><path d="M6 60 Q60 2 114 60 Q60 118 6 60Z" fill="var(--paper)" stroke="currentColor" stroke-width="1.2"/></g>
        <g class="eye-iris"><circle cx="60" cy="60" r="23" fill="${color}"/><circle cx="60" cy="60" r="13" fill="#0b0b0c"/><circle cx="64" cy="56" r="3" fill="#fff"/></g></svg>
    </a>`;
  }
  const arrowBox = (href, label) => `<a class="show-arrow" href="${href}" aria-label="${esc(label)}"><svg viewBox="0 0 84 112" aria-hidden="true"><path d="M22 46v28h36m-9-9 9 9-9 9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`;
  function objCard(p) {
    const inner = p.image ? pic(p, "") : window.coverArt ? window.coverArt(p) : "";
    return `<div class="obj-card${DARK[p.art] ? " dark" : ""}">${inner}</div>`;
  }
  function showPanel(p, i, total) {
    const href = p.more ? "projects.html" : projectUrl(p);
    const disc = p.more ? p.tags : [catLabel(p.categories[0]), ...p.tags.slice(0, 2)];
    const obj = p.more
      ? `<div class="obj-pair">${ordered.filter((x) => !x.featured).slice(0, 2).map((x) => objCard(x)).join("")}</div>`
      : objCard(p);
    return `<article class="ata ata--plain" aria-label="${esc(p.title)}">
      <div class="ata-copy">
        <div class="ata-top"><span>${pad(i + 1)} / ${pad(total)}</span></div>
        <h2 class="show-title ata-plain-title"><a href="${href}">${esc(p.title)}</a></h2>
        ${awardPill(p)}<ul class="show-disc ata-plain-disc">${disc.map((d) => `<li>${esc(d)}</li>`).join("")}</ul>
        <a class="ata-btn" href="${href}" aria-label="${esc(p.more ? "See all projects: " + p.title : "Open case study: " + p.title)}">${p.more ? "See all projects →" : "View project →"}</a>
      </div>
      <div class="ata-stage">${obj}</div>
    </article>`;
  }
  function ataCard(p, i, total) {
    const href = projectUrl(p);
    const stackItems = (Array.isArray(p.stack) ? p.stack : [])
      .flatMap((row) => (Array.isArray(row) ? String(row[1] ?? "") : String(row ?? "")).split(","))
      .map((t) => t.trim())
      .filter(Boolean);
    const techLine = stackItems.length ? `<ul aria-label="Built with">${stackItems.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : "";
    return `<article class="ata" aria-labelledby="ata-title">
      <div class="ata-copy">
        <div class="ata-top"><span>${esc(catLabel(p.categories[0]))} · ${esc(p.year)}</span><span>${pad(i + 1)} / ${pad(total)}</span></div>
        <h2 id="ata-title">Ask the<br>Archive</h2>
        <p class="ata-tag">Your organisation has answers. Find them.</p>
        <p class="ata-desc">Ask a question in plain language. It answers from your organisation's documents, cites the source page and respects who is allowed to see what.</p>
        <span class="ata-award">Top 5 · Document House Hackathon</span>
        ${techLine}
        <a class="ata-btn" href="${href}">View project →</a>
      </div>
      <div class="ata-stage"><div data-archive-3d></div></div>
    </article>`;
  }
  function roadCard(p, i, total) {
    const href = projectUrl(p);
    return `<article class="ata ata--road" aria-labelledby="rs-title">
      <div class="ata-copy">
        <div class="ata-top"><span>${esc(catLabel(p.categories[0]))} · ${esc(p.year)}</span><span>${pad(i + 1)} / ${pad(total)}</span></div>
        <h2 id="rs-title">RoadSafe<br>Namibia</h2>
        <p class="ata-tag">Report a road defect. Follow the repair.</p>
        <p class="ata-desc">A road maintenance reporting system. Citizens report problems, staff handle them, and each report keeps a status history.</p>
        <ul aria-label="Built with"><li>React 18</li><li>TypeScript</li><li>Express</li><li>PostgreSQL</li><li>Leaflet</li></ul>
        <a class="ata-btn" href="${href}">View project →</a>
      </div>
      <div class="ata-stage"><div data-road-3d></div></div>
    </article>`;
  }
  function findCard(p, i, total) {
    const href = projectUrl(p);
    return `<article class="ata ata--find" aria-labelledby="of-title">
      <div class="ata-copy">
        <div class="ata-top"><span>${esc(catLabel(p.categories[0]))} · ${esc(p.year)}</span><span>${pad(i + 1)} / ${pad(total)}</span></div>
        <h2 id="of-title">OwaFIND</h2>
        <p class="ata-tag">Top 5 at NAMFISA FinTech Square 2026.</p>
        <p class="ata-desc">A full-stack platform, built with TypeScript and Vite.</p>
        <ul aria-label="Built with"><li>Full-stack</li><li>TypeScript</li><li>Vite</li></ul>
        <a class="ata-btn" href="${href}">View project →</a>
      </div>
      <div class="ata-stage"><div data-find-3d></div></div>
    </article>`;
  }
  function mojCard(p, i, total) {
    const href = projectUrl(p);
    return `<article class="ata ata--case" aria-labelledby="mj-title">
      <div class="ata-copy">
        <div class="ata-top"><span>${esc(catLabel(p.categories[0]))} · ${esc(p.year)}</span><span>${pad(i + 1)} / ${pad(total)}</span></div>
        <h2 id="mj-title">MOJ Case Tracking System</h2>
        <p class="ata-tag">Know where every case stands.</p>
        <p class="ata-desc">A web app for tracking magistrate court cases: register them, search and filter by type and status, and see the totals on a dashboard.</p>
        <ul aria-label="Built with"><li>React 18</li><li>Recharts</li><li>Node.js + Express</li><li>SQLite</li></ul>
        <a class="ata-btn" href="${href}">View project →</a>
      </div>
      <div class="ata-stage"><div data-case-3d></div></div>
    </article>`;
  }
  function owaCard(p, i, total) {
    const href = projectUrl(p);
    return `<article class="ata ata--owa" aria-labelledby="oa-title">
      <div class="ata-copy">
        <div class="ata-top"><span>${esc(catLabel(p.categories[0]))} · ${esc(p.year)}</span><span>${pad(i + 1)} / ${pad(total)}</span></div>
        <h2 id="oa-title">OwaGuard</h2>
        <p class="ata-tag">Detect risk. Investigate fraud. Build trust.</p>
        <p class="ata-desc">A fraud monitoring platform. It tracks transactions, raises alerts and helps analysts investigate suspicious activity.</p>
        <ul aria-label="Built with"><li>Full-stack</li><li>TypeScript</li><li>Next.js</li></ul>
        <a class="ata-btn" href="${href}">View project →</a>
      </div>
      <div class="ata-stage"><div data-owa-3d></div></div>
    </article>`;
  }
  const HOME_CARDS = { "ask-the-archive": ataCard, roadfundnamibia: roadCard, "owafind-2026": findCard, "moj-case-tracking-system": mojCard, owaguard: owaCard };
  function updateShow() {
    const vh = innerHeight, vw = innerWidth;
    $$(".show").forEach((sec) => {
      const r = sec.getBoundingClientRect();
      if (r.top > vh || r.bottom < -vh) return;
      const t = Math.max(0, Math.min(1, r.height ? (vh - r.top) / r.height : 0));
      const pin = sec.firstElementChild;
      if (!pin) return;
      pin.style.setProperty("--t", t.toFixed(4));
      pin.style.setProperty("--in", Math.max(0, Math.min(1, (t - 0.12) / 0.22)).toFixed(3));
      const big = pin.querySelector(".show-big span");
      if (big) {
        if (big._w == null || big._vw !== vw) { big._w = big.scrollWidth; big._vw = vw; }
        const travel = Math.max(0, big._w - vw * 0.92);
        big.style.transform = `translate3d(${(vw * 0.08 - t * (travel + vw * 0.16)).toFixed(1)}px,0,0)`;
      }
    });
  }
  window.__updateShow = updateShow;

  /* Hero background — particle-sphere dome ("particlesphere" hero-33 style):
     Fibonacci sphere of cyan/blue points, slow Y rotation with a fixed X
     tilt, depth-shaded, soft blue glow waiting under the hero heading. */
  function startHeroBg() {
    const canvas = $(".hero-bg");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Lifecycle leak fix: call previous stop function first
    if (window.__heroBgStop) {
      window.__heroBgStop();
      window.__heroBgStop = null;
    }
    clearTimeout(window.__heroBgKick);
    cancelAnimationFrame(window.__heroBgRaf);
    window.__heroBgKick = null;
    window.__heroBgRaf = null;

    const hero = canvas.closest(".hero");
    if (!hero) return;
    const CY = [[34, 200, 229], [6, 182, 212]];   // #22c8e5 / #06b6d4
    const BL = [[37, 99, 235], [29, 78, 216]];    // #2563eb / #1d4ed8
    const TILT = 0.2, SPIN = 0.06, clamp01 = (v) => Math.max(0, Math.min(1, v));
    let W = 1, H = 1, angle = 0, last = 0;
    let glowGrad = null, glowR = 0, glowCX = 0, glowCY = 0;
    let raf = 0, inView = true, points = [], view = [];
    let tX = 0, tY = 0, pX = 0, pY = 0;
    let io = null;
    let stopped = false;

    const stop = () => {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(raf);
      clearTimeout(window.__heroBgKick);
      window.__heroBgKick = null;
      window.__heroBgRaf = null;
      removeEventListener("resize", sizeCanvas);
      removeEventListener("pointermove", onMove, true);
      document.removeEventListener("visibilitychange", onVis);
      if (io) { io.disconnect(); io = null; }
    };
    window.__heroBgStop = stop;

    const sizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, canvas.clientWidth), h = Math.max(1, canvas.clientHeight);
      const nw = Math.round(w * dpr), nh = Math.round(h * dpr);
      if (canvas.width !== nw || canvas.height !== nh) {
        canvas.width = nw; canvas.height = nh;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      W = w; H = h;
      build();
    };

    const build = () => {
      // n = clamp(round(W*H/300), 1600, 4600); smaller budget on narrow screens
      const cap = W < 720 ? 1400 : W < 1100 ? 2400 : 4600;
      const n = Math.min(cap, Math.max(900, Math.round((W * H) / 300)));
      const ga = Math.PI * (3 - Math.sqrt(5));
      points = new Array(n);
      view = new Array(n);
      for (let i = 0; i < n; i++) {
        const y = 1 - (i / (n - 1)) * 2, rr = Math.sqrt(Math.max(0, 1 - y * y)), th = ga * i;
        points[i] = {
          X: Math.cos(th) * rr, Y: y, Z: Math.sin(th) * rr,
          v: (Math.random() - 0.5) * 0.22,
          c: CY[(Math.random() * 2) | 0], b: BL[(Math.random() * 2) | 0],
        };
        view[i] = points[i];
      }
    };

    const draw = (now) => {
      const dt = last ? Math.min(Math.max((now - last) / 1000, 0), 0.05) : 0;
      last = now;
      if (juMotionOn) angle += SPIN * dt;
      pX += (tX - pX) * 0.06; pY += (tY - pY) * 0.06;

      // Geometry: dome-top anchored placement
      // R = clamp(Math.min(W * 0.62, 780), 300, 780), and R = Math.min(R, Math.max(300, H * 0.95))
      let R = Math.min(W * 0.62, 780);
      R = Math.max(300, Math.min(R, 780));
      R = Math.min(R, Math.max(300, H * 0.95));

      // centerX = W < 900 ? W * 0.5 : W * 0.34
      const CX = (W < 900 ? 0.5 * W : 0.34 * W) + pX * R * 0.04;
      // domeTop = W < 900 ? 240 : Math.min(340, H * 0.36); centerY = domeTop + R
      const domeTop = W < 900 ? 240 : Math.min(340, H * 0.36);
      const CYc = domeTop + R + pY * R * 0.02;

      ctx.clearRect(0, 0, W, H);
      // Glow: cached per size so the gradient isn't rebuilt every frame
      if (!glowGrad || glowR !== R || glowCX !== CX || glowCY !== CYc) {
        glowGrad = ctx.createRadialGradient(CX, CYc, 0, CX, CYc, R * 1.6);
        glowGrad.addColorStop(0, "rgba(59,130,246,0.22)");
        glowGrad.addColorStop(1, "rgba(59,130,246,0)");
        glowR = R; glowCX = CX; glowCY = CYc;
      }
      ctx.fillStyle = glowGrad;
      ctx.fillRect(CX - R * 1.6, CYc - R * 1.6, R * 3.2, R * 3.2);

      const ca = Math.cos(angle), sa = Math.sin(angle);
      const ct = Math.cos(TILT), st = Math.sin(TILT);
      let m = 0;
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        const y1 = p.Y * ct - p.Z * st, z1 = p.Y * st + p.Z * ct;
        const x1 = p.X * ca + z1 * sa, z2 = z1 * ca - p.X * sa;
        const sx = CX + x1 * R, sy = CYc - y1 * R;
        // Skip points projected outside canvas bounds
        if (sy < -4 || sy > H + 4 || sx < -4 || sx > W + 4) continue;
        p.sx = sx; p.sy = sy; p.z2 = z2;
        view[m++] = p;
      }
      // Paint back-to-front in color buckets: 2 height bands x 6 depth
      // buckets = 12 beginPath+fillStyle sets instead of one per point —
      // the main mobile GPU win. Band color = CY->BL mix at band centre.
      view.length = m;
      view.sort((a, z) => a.z2 - z.z2);
      for (let hb = 0; hb < 2; hb++) {
        const hMix = hb === 0 ? 0.25 : 0.75;
        const cr = Math.round(31 + (33 - 31) * hMix);
        const cg = Math.round(191 + (88 - 191) * hMix);
        const cb2 = Math.round(221 + (226 - 221) * hMix);
        for (let b = 0; b < 6; b++) {
          const f0 = b / 6, f1 = (b + 1) / 6;
          ctx.beginPath();
          for (let i = 0; i < m; i++) {
            const p = view[i];
            const f = clamp01((p.z2 + 1) / 2);
            if (f < f0 || f >= f1) continue;
            const mix = clamp01((p.Y - 0.4) / 0.6 + p.v);
            if (hb === 0 ? mix >= 0.5 : mix < 0.5) continue;
            const s = (1.4 + 2.6 * f) * 2 * 0.62;
            const x = p.sx - s * 0.5, y = p.sy - s * 0.5;
            ctx.moveTo(x, y);
            ctx.lineTo(x + s, y);
            ctx.lineTo(x + s, y + s);
            ctx.lineTo(x, y + s);
            ctx.closePath();
          }
          const mid = (b + 0.5) / 6;
          ctx.fillStyle = `rgba(${cr},${cg},${cb2},${(0.35 + 0.6 * mid).toFixed(2)})`;
          ctx.fill();
        }
      }
    };

    const loop = (now) => {
      if (!canvas.isConnected || stopped) {
        stop();
        return;
      }
      if (!document.hidden && inView) draw(now);
      else last = 0;
      raf = requestAnimationFrame(loop);
      window.__heroBgRaf = raf;
    };

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      tX = clamp01((e.clientX - r.left) / r.width) * 2 - 1;
      tY = clamp01((e.clientY - r.top) / r.height) * 2 - 1;
    };
    const onVis = () => { last = 0; };

    const kick = () => {
      if (document.documentElement.classList.contains("intro-active")) {
        window.__heroBgKick = setTimeout(kick, 250);
        return;
      }
      if (!canvas.isConnected || stopped) return;
      sizeCanvas();
      if (!juMotionOn) {
        // Motion off: one static frame, NO listeners/RAF
        draw(performance.now());
        return;
      }
      addEventListener("resize", sizeCanvas, { passive: true });
      addEventListener("pointermove", onMove, true);
      document.addEventListener("visibilitychange", onVis);
      if ("IntersectionObserver" in window) {
        io = new IntersectionObserver((es) => { inView = es[0] && es[0].isIntersecting; }, { rootMargin: "0px 0px -6% 0px" });
        io.observe(hero);
      }
      raf = requestAnimationFrame(loop);
      window.__heroBgRaf = raf;
    };
    kick();
  }

  /* Hero heading — scramble text (Originkit GlitchCharReveal port):
     chars of each .line-mask > span line scramble through random glyphs,
     locking to their original character one by one left-to-right over ~2s,
     then hover-diffuses nearby chars. All vanilla DOM, no React. */
  function startScramble() {
    const h1 = $("h1.display");
    if (!h1) return;
    if (!juMotionOn) return;
    /* The pressure hero owns this heading's letters; scramble would wipe them via innerHTML="". */
    if (h1.classList.contains("pressure-title")) return;

    // cleanup previous run
    if (window.__scrambleStop) {
      window.__scrambleStop();
      window.__scrambleStop = null;
    }
    clearTimeout(window.__scrambleKick);
    clearInterval(window.__scrambleTimer);
    window.__scrambleKick = null;
    window.__scrambleTimer = null;

    let stopped = false;
    let enterDone = false;

    const stop = () => {
      if (stopped) return;
      stopped = true;
      clearInterval(window.__scrambleTimer);
      clearTimeout(window.__scrambleKick);
      window.__scrambleTimer = null;
      window.__scrambleKick = null;
      clearTimeout(resizeTimer);
      removeEventListener("resize", debouncedResize);
      removeEventListener("scroll", invalidateRects);
      h1.removeEventListener("pointermove", onHoverMove);
      h1.removeEventListener("pointerleave", onHoverLeave);
      h1.removeEventListener("pointerenter", invalidateRects);
    };

    const lines = $$(".line-mask > span", h1);
    if (!lines.length) return;

    // per-line char span structures:
    // { el: <span scr-char>, orig: originalChar, lineIdx, wordIdx }
    let charData = []; // flat list of all char spans (non-space chars that can scramble)

    const measureCtx = document.createElement("canvas").getContext("2d");
    const fontOf = (el) => {
      const cs = getComputedStyle(el);
      return `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    };
    const measureCharWidth = (font, ch) => {
      measureCtx.font = font;
      return (measureCtx.measureText(ch).width || 0) + 1; // epsilon 1px
    };

    let totalSteps = 0;
    const build = () => {
      charData = [];
      lines.forEach((lineEl, lineIdx) => {
        // capture original text once (survives restarts that find scrambled glyphs)
        const text = lineEl.dataset.origText || (lineEl.dataset.origText = lineEl.textContent);
        lineEl.innerHTML = "";
        lineEl.setAttribute("aria-hidden", "true");
        const font = fontOf(lineEl);
        // split on single spaces, keep words
        const words = text.split(" ");
        words.forEach((word, wi) => {
          const wordWrap = document.createElement("span");
          wordWrap.className = "scr-word";
          for (let ci = 0; ci < word.length; ci++) {
            const ch = word[ci];
            const charSpan = document.createElement("span");
            charSpan.className = "scr-char";
            charSpan.textContent = ch;
            charSpan.style.width = measureCharWidth(font, ch) + "px";
            charSpan.dataset.orig = ch;
            wordWrap.appendChild(charSpan);
            charData.push({ el: charSpan, orig: ch, lineIdx, wordIdx: wi, charIdx: ci });
          }
          lineEl.appendChild(wordWrap);
          if (wi < words.length - 1) lineEl.appendChild(document.createTextNode(" "));
        });
      });

      // reading order: line by line, char by char
      charData.sort((a, b) => (a.lineIdx - b.lineIdx) || (a.wordIdx - b.wordIdx) || (a.charIdx - b.charIdx));
      // lock times: linear over ~2s; non-letters get -1 (never scramble)
      totalSteps = charData.filter((d) => isScrambleChar(d.orig)).length;
      let step = 0;
      charData.forEach((d) => { d.lockAt = isScrambleChar(d.orig) ? (2000 * (++step)) / totalSteps : -1; });
    };

    // non-letter chars (period etc.) never scramble: shown as-is, locked immediately
    const isScrambleChar = (ch) => /[a-zA-Z]/.test(ch);

    const pools = {
      upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
      lower: "abcdefghijklmnopqrstuvwxyz",
    };
    const randomGlyph = (ch) => {
      const pool = /[A-Z]/.test(ch) ? pools.upper : pools.lower;
      return pool[(Math.random() * pool.length) | 0];
    };

    // lock times are assigned per char in build() (after charData is populated)

    let hoverActive = new Set(); // spans currently hover-scrambled
    let rectCache = null; // per-line cached char rects (refreshed on scroll/resize/pointerenter)
    const invalidateRects = () => { rectCache = null; };
    const getRects = () => {
      if (!rectCache) {
        rectCache = lines.map((lineEl) =>
          $$(".scr-char", lineEl).map((s) => {
            const r = s.getBoundingClientRect();
            return { el: s, top: r.top, bottom: r.bottom, cx: (r.left + r.right) / 2 };
          })
        );
      }
      return rectCache;
    };

    const restoreHover = () => {
      hoverActive.forEach((span) => {
        span.textContent = span.dataset.orig;
        span.classList.remove("scr-glitch");
      });
      hoverActive = new Set();
    };

    const onHoverMove = (e) => {
      if (!enterDone || stopped) return;
      const byLine = getRects();
      // find the line whose rects vertically contain clientY
      let targetLine = null;
      for (const rects of byLine) {
        if (rects.length && e.clientY >= rects[0].top && e.clientY <= rects[rects.length - 1].bottom) { targetLine = rects; break; }
      }
      if (!targetLine) return;
      // nearest char idx by center-x distance
      let nearestIdx = 0, best = Math.abs(targetLine[0].cx - e.clientX);
      for (let i = 1; i < targetLine.length; i++) {
        const d = Math.abs(targetLine[i].cx - e.clientX);
        if (d < best) { best = d; nearestIdx = i; }
      }
      // scramble chars within radius 2 of nearest in that line (lowercase pool)
      const affected = new Set();
      const lo = Math.max(0, nearestIdx - 2), hi = Math.min(targetLine.length - 1, nearestIdx + 2);
      for (let k = lo; k <= hi; k++) {
        const el = targetLine[k].el;
        if (!isScrambleChar(el.dataset.orig)) continue;
        el.textContent = pools.lower[(Math.random() * pools.lower.length) | 0];
        el.classList.add("scr-glitch");
        affected.add(el);
      }
      // restore previously hover-scrambled chars not in affected set
      hoverActive.forEach((span) => { if (!affected.has(span)) { span.textContent = span.dataset.orig; span.classList.remove("scr-glitch"); } });
      hoverActive = affected;
    };

    const onHoverLeave = () => { restoreHover(); };

    const onResize = () => {
      // rebuild char widths by re-measuring (no text change), works mid- or post-animation
      lines.forEach((lineEl) => {
        const font = fontOf(lineEl);
        $$(".scr-char", lineEl).forEach((s) => {
          s.style.width = measureCharWidth(font, s.dataset.orig) + "px";
        });
      });
      rectCache = null;
    };

    const runEnter = () => {
      const t0 = performance.now();
      window.__scrambleTimer = setInterval(() => {
        if (stopped || !h1.isConnected) { stop(); return; }
        const t = performance.now() - t0;
        let allLocked = true;
        const lineBusy = lines.map(() => false);
        charData.forEach((d) => {
          if (d.lockAt < 0) return; // non-letter: never scrambles, always shows orig
          if (t < d.lockAt) {
            allLocked = false;
            lineBusy[d.lineIdx] = true;
            d.el.textContent = randomGlyph(d.orig);
            d.el.classList.add("scr-glitch");
          } else {
            d.el.textContent = d.orig;
            d.el.classList.remove("scr-glitch");
          }
        });
        // flicker: while later chars in the same line are still scrambling,
        // locked chars briefly flash scr-flicker with low probability per tick
        if (!allLocked) {
          charData.forEach((d) => {
            if (d.lockAt >= 0 && t >= d.lockAt && lineBusy[d.lineIdx] && Math.random() < 0.08) {
              d.el.classList.add("scr-flicker");
              setTimeout(() => d.el.classList.remove("scr-flicker"), 60);
            }
          });
        }
        if (allLocked) {
          clearInterval(window.__scrambleTimer);
          window.__scrambleTimer = null;
          charData.forEach((d) => {
            d.el.textContent = d.orig;
            d.el.classList.remove("scr-glitch", "scr-flicker");
          });
          enterDone = true;
          // hover diffusion now active
          h1.addEventListener("pointermove", onHoverMove, { passive: true });
          h1.addEventListener("pointerleave", onHoverLeave);
          h1.addEventListener("pointerenter", invalidateRects);
        }
      }, 60);
    };

    const kick = () => {
      if (document.documentElement.classList.contains("intro-active")) {
        window.__scrambleKick = setTimeout(kick, 250);
        return;
      }
      if (stopped || !h1.isConnected) return;
      const ready = document.fonts && document.fonts.ready;
      if (ready) {
        ready.then(() => {
          if (stopped || !h1.isConnected) return;
          build();
          runEnter();
        }).catch(() => { build(); runEnter(); });
      } else {
        build();
        runEnter();
      }
    };

    // debounced resize (250ms); scroll only invalidates the hover rect cache
    let resizeTimer = null;
    const debouncedResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(onResize, 250);
    };
    addEventListener("resize", debouncedResize, { passive: true });
    addEventListener("scroll", invalidateRects, { passive: true });

    window.__scrambleStop = stop;
    kick();
  }

  /* Hero photo slideshow — crossfades through all .hero-photo slides every 3s */
  function startHeroSlideshow() {
    if (!juMotionOn) return;
    if ($$(".hero-photo .slide").length < 2) return;
    clearInterval(window.__heroSlideTimer);
    clearTimeout(window.__heroSlideKick);
    const kick = () => {
      if (document.documentElement.classList.contains("intro-active")) {
        window.__heroSlideKick = setTimeout(kick, 250);
        return;
      }
      if (!$(".hero-photo .slide")) return;
      window.__heroSlideTimer = setInterval(() => {
        if (document.hidden) return;
        const slides = $$(".hero-photo .slide");
        if (!slides.length) { clearInterval(window.__heroSlideTimer); return; }
        const cur = slides.findIndex((s) => s.classList.contains("is-active")); const next = (cur + 1) % slides.length;
        slides.forEach((s, i) => {
          const on = i === next;
          s.classList.toggle("is-active", on);
          if (on) s.removeAttribute("aria-hidden");
          else s.setAttribute("aria-hidden", "true");
        });
      }, 3000);
    };
    kick();
  }

  /* ------------------------------------------------------------ logo orbit (Stack & skills) — port of logo-orbit.html */
  function startOrbit() {
    if (window.__orbitStop) { window.__orbitStop(); window.__orbitStop = null; }
    const section = $(".orbit-sec"), stage = $("#orbStage");
    if (!section || !stage || !window.STACK_ROWS) return;
    const D = window.DEMO_LOGOS || {};
    const DEMO_NAMES = { tailwind: "Tailwind CSS", next: "Next.js", motion: "Motion" };
    const items = [];
    window.STACK_ROWS.forEach((row) => row.items.forEach((it) => {
      if (it.demo) { if (D[it.demo]) items.push({ label: DEMO_NAMES[it.demo] || it.demo, svg: D[it.demo], wide: true }); }
      else items.push({ label: it.label, svg: it.svg });
    }));
    if (!items.length) return;

    /* radius px, card count, start angle, spin direction — from logo-orbit.html */
    const RINGS = [
      { radius: 275, count: 8, offset: -3, dir: 1 },
      { radius: 503, count: 16, offset: 7.5, dir: -1 },
      { radius: 731, count: 20, offset: 7, dir: 1 },
    ];
    const SPEED = 0.04; /* degrees of rotation per pixel scrolled */
    let n = 0;
    const rings = RINGS.map((cfg) => {
      const el = document.createElement("div");
      el.className = "orb-ring";
      for (let i = 0; i < cfg.count; i++, n++) {
        const it = items[n % items.length];
        const card = document.createElement("div");
        card.className = "orb-card" + (it.wide ? " orb-wide" : "");
        card.innerHTML = `<span class="orb-ico">${it.svg}</span>` + (it.wide ? "" : `<span class="orb-name">${esc(it.label)}</span>`);
        const angle = cfg.offset + (360 / cfg.count) * i;
        card.style.transform = `rotate(${angle + 90}deg) translateY(${-cfg.radius}px)`;
        el.appendChild(card);
      }
      stage.appendChild(el);
      return { el, dir: cfg.dir };
    });

    /* screen-reader list of the stack (the rings themselves are decorative) */
    const ul = document.createElement("ul");
    ul.className = "sr-only";
    ul.innerHTML = items.map((it) => `<li>${esc(it.label)}</li>`).join("");
    section.appendChild(ul);

    const resize = () => stage.style.setProperty("--orb-s", Math.min(1, Math.max(0.55, innerWidth / 1536)));
    addEventListener("resize", resize);
    resize();

    let raf = 0, current = 0, running = true, stopped = false, paused = false;
    const frame = () => {
      if (stopped || paused) return;
      raf = requestAnimationFrame(frame);
      if (!running || document.hidden) return;
      const rect = section.getBoundingClientRect();
      const fromCentre = innerHeight / 2 - (rect.top + rect.height / 2);
      const target = fromCentre * SPEED;
      current += (target - current) * 0.08; /* easing */
      for (const r of rings) r.el.style.transform = `rotate(${current * r.dir}deg)`;
    };
    if (juMotionOn) raf = requestAnimationFrame(frame);

    const io = "IntersectionObserver" in window
      ? new IntersectionObserver((es) => es.forEach((e) => { running = e.isIntersecting; }), { threshold: 0 })
      : null;
    if (io) io.observe(section);

    const stop = () => {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      if (io) io.disconnect();
      rings.forEach((r) => r.el.remove());
      ul.remove();
      if (window.__orbitStop === stop) window.__orbitStop = null;
      if (window.__orbitPause === pause) window.__orbitPause = null;
    };
    /* Motion toggle pauses the spin without removing the cards (content stays). */
    const pause = () => { paused = true; cancelAnimationFrame(raf); };
    window.__orbitPause = pause;
    window.__orbitStop = stop;
  }

  /* ------------------------------------------------------------ hero pressure type (vanilla port of pressure-type-hero) */
  function startPressure() {
    if (window.__pressureStop) { window.__pressureStop(); window.__pressureStop = null; }
    const sec = $(".pressure-sec");
    if (!sec) return;
    const title = $(".pressure-title", sec);
    if (!title) return;
    /* Split each line into word blocks of letter spans (words keep nowrap; spaces between blocks). */
    const letters = [];
    $$(".pressure-text", title).forEach((line) => {
      const text = line.dataset.pressure || line.textContent || "";
      /* The serif italic accent (.soft) stays still — only sans lines take pressure. */
      const isSoft = line.classList.contains("soft");
      line.textContent = "";
      text.split(" ").forEach((word, wi) => {
        if (wi > 0) line.appendChild(document.createTextNode(" "));
        const wordEl = document.createElement("span");
        wordEl.className = "pressure-word";
        Array.from(word).forEach((ch) => {
          const s = document.createElement("span");
          s.className = "pressure-letter";
          s.textContent = ch;
          wordEl.appendChild(s);
          if (!isSoft) letters.push(s);
        });
        line.appendChild(wordEl);
      });
    });
    if (!letters.length) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    function rest() {
      letters.forEach((s) => { s.style.fontVariationSettings = '"wght" 450'; s.style.opacity = "1"; });
    }
    /* Per-letter font-variation rewrites force re-shaping every frame — on
       touch/small screens (no pointer to steer anyway) render it static. */
    if (!juMotionOn || reduce || matchMedia("(pointer: coarse)").matches || innerWidth < 760) { rest(); return; }
    const REACH = 240, W_LIGHT = 200, W_HEAVY = 900, O_LIGHT = 0.35;
    let stopped = false, steering = false, raf = 0, last = 0, running = false;
    let tx = 0, ty = 0, px = 0, py = 0, pvx = 0, pvy = 0;
    px = tx = sec.clientWidth / 2; py = ty = sec.clientHeight / 2;
    const centers = new Map();
    function measure() {
      const box = sec.getBoundingClientRect();
      letters.forEach((s) => {
        const r = s.getBoundingClientRect();
        centers.set(s, { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 });
      });
    }
    function apply() {
      const t = performance.now();
      if (!steering) { tx = (0.5 + 0.38 * Math.sin(t / 1700)) * sec.clientWidth; ty = (0.5 + 0.28 * Math.sin(t / 850)) * sec.clientHeight; }
      /* Spring toward the target (stiffness 160, damping 22, mass 0.6, sub-stepped). */
      const dt = last ? Math.min((t - last) / 1000, 1 / 30) : 1 / 60;
      last = t;
      const steps = 2, h = dt / steps;
      for (let i = 0; i < steps; i++) {
        pvx += (-160 * (px - tx) - 22 * pvx) / 0.6 * h; px += pvx * h;
        pvy += (-160 * (py - ty) - 22 * pvy) / 0.6 * h; py += pvy * h;
      }
      letters.forEach((s) => {
        const c = centers.get(s); if (!c) return;
        const d = Math.hypot(px - c.x, py - c.y);
        const closeness = Math.max(0, 1 - d / REACH);
        const p = closeness * closeness;
        s.style.fontVariationSettings = '"wght" ' + Math.round(W_LIGHT + (W_HEAVY - W_LIGHT) * p);
        s.style.opacity = (O_LIGHT + (1 - O_LIGHT) * p).toFixed(3);
      });
    }
    let lastFrame = 0;
    function frame() {
      if (stopped) return;
      raf = requestAnimationFrame(frame);
      if (!running || document.hidden) { last = 0; return; }
      /* font-variation shaping is the budget item: cap at ~30fps */
      const now = performance.now();
      if (now - lastFrame < 33) return;
      lastFrame = now;
      apply();
    }
    function onMove(e) {
      const box = sec.getBoundingClientRect();
      tx = e.clientX - box.left; ty = e.clientY - box.top;
      steering = true;
    }
    function onLeave() { steering = false; }
    function onResize() { measure(); }
    function onFonts() { if (!stopped) measure(); }
    measure();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(onFonts);
    sec.addEventListener("pointermove", onMove, { passive: true });
    sec.addEventListener("pointerleave", onLeave);
    addEventListener("resize", onResize);
    const io = "IntersectionObserver" in window
      ? new IntersectionObserver((es) => es.forEach((e) => { running = e.isIntersecting; }), { threshold: 0 })
      : null;
    if (io) io.observe(sec); else running = true;
    raf = requestAnimationFrame(frame);
    const stop = () => {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(raf);
      if (io) io.disconnect();
      sec.removeEventListener("pointermove", onMove);
      sec.removeEventListener("pointerleave", onLeave);
      removeEventListener("resize", onResize);
      rest();
      if (window.__pressureStop === stop) window.__pressureStop = null;
    };
    window.__pressureStop = stop;
  }

  /* ------------------------------------------------------------ hero daylight backdrop
     Vanilla port of the daylight-reveal-hero reveal: the flowering photo shows
     through three lagging discs (--sx/--sy/--r*) that wander along the branch
     and steer with the pointer (touch holds for 2.6s, then wandering resumes). */
  function startDaylight() {
    if (window.__daylightStop) { window.__daylightStop(); window.__daylightStop = null; }
    const stage = $(".pressure-stage");
    const pic = $("#daylightPicture");
    const flowering = $("#daylightFlowering");
    if (!stage || !pic || !flowering) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const PLANTED = [[0.2, 0.5], [0.29, 0.55], [0.38, 0.55], [0.47, 0.46], [0.56, 0.36], [0.65, 0.26], [0.76, 0.17]];
    const REST = [0.6, 0.35];
    function plantedY(x) {
      if (x <= PLANTED[0][0]) return PLANTED[0][1];
      for (let i = 1; i < PLANTED.length; i++) {
        const x1 = PLANTED[i][0], y1 = PLANTED[i][1];
        if (x <= x1) {
          const x0 = PLANTED[i - 1][0], y0 = PLANTED[i - 1][1];
          return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
        }
      }
      return PLANTED[PLANTED.length - 1][1];
    }
    let view = { from: 0, to: 1, width: 0 };
    function measureView() {
      const w = pic.offsetWidth;
      if (!w) return;
      view = {
        from: Math.max(0, -pic.offsetLeft / w),
        to: Math.min(1, (stage.clientWidth - pic.offsetLeft) / w),
        width: stage.clientWidth,
      };
    }
    function setVars(m, a, b, r) {
      const s = flowering.style;
      s.setProperty("--sx", (m.x * 100).toFixed(2) + "%");
      s.setProperty("--sy", (m.y * 100).toFixed(2) + "%");
      s.setProperty("--ax", (a.x * 100).toFixed(2) + "%");
      s.setProperty("--ay", (a.y * 100).toFixed(2) + "%");
      s.setProperty("--bx", (b.x * 100).toFixed(2) + "%");
      s.setProperty("--by", (b.y * 100).toFixed(2) + "%");
      s.setProperty("--r", r.toFixed(1) + "px");
      s.setProperty("--r1", (r * 0.68).toFixed(1) + "px");
      s.setProperty("--r2", (r * 0.44).toFixed(1) + "px");
    }
    if (!juMotionOn || reduce) {
      const restP = { x: REST[0], y: REST[1] };
      setVars(restP, restP, restP, 300);
      return;
    }
    let stopped = false, running = false, raf = 0, startT = null;
    let steering = false, releaseAt = 0;
    const target = { x: REST[0], y: REST[1] };
    const main = { x: REST[0], y: REST[1] };
    const trailA = { x: REST[0], y: REST[1] };
    const trailB = { x: REST[0], y: REST[1] };
    let lastDl = 0;
    function frame(t) {
      if (stopped) return;
      raf = requestAnimationFrame(frame);
      if (!running || document.hidden || !view.width) return;
      /* 9 var writes/frame only need ~30fps to look smooth */
      if (t - lastDl < 33) return;
      lastDl = t;
      if (startT === null) {
        if (!(flowering.complete && flowering.naturalWidth > 0)) return;
        startT = t;
      }
      if (steering && releaseAt && performance.now() > releaseAt) { steering = false; releaseAt = 0; }
      const run = Math.max(0, Math.min(1, (t - startT - 300) / 1300));
      const e = 1 - Math.pow(1 - run, 3);
      const full = Math.max(120, Math.min(330, view.width * 0.2));
      if (!steering) {
        const margin = (view.to - view.from) * 0.1;
        const lo = Math.max(PLANTED[0][0], view.from + margin);
        const hi = Math.min(PLANTED[PLANTED.length - 1][0], view.to - margin);
        const xi = lo + (hi - lo) * (0.5 + 0.5 * Math.sin(t / 5600 + 1.1));
        const yi = plantedY(xi) + Math.sin(t / 2400) * 0.045;
        target.x = REST[0] + (xi - REST[0]) * e;
        target.y = REST[1] + (yi - REST[1]) * e;
      }
      main.x += (target.x - main.x) * 0.08; main.y += (target.y - main.y) * 0.08;
      trailA.x += (main.x - trailA.x) * 0.06; trailA.y += (main.y - trailA.y) * 0.06;
      trailB.x += (trailA.x - trailB.x) * 0.05; trailB.y += (trailA.y - trailB.y) * 0.05;
      setVars(main, trailA, trailB, full * e);
    }
    function steer(clientX, clientY, hold) {
      const r = pic.getBoundingClientRect();
      if (!r.width || !r.height) return;
      steering = true;
      releaseAt = hold ? performance.now() + hold : 0;
      target.x = (clientX - r.left) / r.width;
      target.y = (clientY - r.top) / r.height;
    }
    function onMove(e) {
      if (e.pointerType === "touch") return;
      steer(e.clientX, e.clientY, 0);
    }
    function onLeave(e) {
      if (e.pointerType === "touch") return;
      releaseAt = performance.now() + 1400;
    }
    function onTouch(e) {
      const p = e.touches[0];
      if (p) steer(p.clientX, p.clientY, 2600);
    }
    function onResize() { measureView(); }
    measureView();
    stage.addEventListener("pointermove", onMove, { passive: true });
    stage.addEventListener("pointerleave", onLeave);
    stage.addEventListener("touchstart", onTouch, { passive: true });
    stage.addEventListener("touchmove", onTouch, { passive: true });
    addEventListener("resize", onResize);
    const io = "IntersectionObserver" in window
      ? new IntersectionObserver((es) => es.forEach((e) => { running = e.isIntersecting; }), { threshold: 0 })
      : null;
    if (io) io.observe(stage); else running = true;
    raf = requestAnimationFrame(frame);
    const stop = () => {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(raf);
      if (io) io.disconnect();
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      stage.removeEventListener("touchstart", onTouch);
      stage.removeEventListener("touchmove", onTouch);
      removeEventListener("resize", onResize);
      if (window.__daylightStop === stop) window.__daylightStop = null;
    };
    window.__daylightStop = stop;
  }

  /* ------------------------------------------------------------ bell-curve section transition
     Gaussian hump on the top edge of the stack section, overlapping the hero.
     Amplitude follows scroll: flat at rest, peaks when the section top is
     mid-viewport, flattens again. Path updates via attribute, never layout. */
  function bellcurvePath(amp, sigma) {
    let d = "";
    for (let x = 0; x <= 1000; x += 5) {
      const y = 100 - 100 * amp * Math.exp(-((x - 500) ** 2) / (2 * sigma * sigma));
      d += (x === 0 ? "M" : "L") + x + "," + (Math.round(y * 10) / 10) + " ";
    }
    return d + "L1000,100 L0,100 Z";
  }
  function startBellcurve() {
    if (window.__bellcurveStop) { window.__bellcurveStop(); window.__bellcurveStop = null; }
    const sec = $(".orbit-sec");
    const path = $(".bellcurve-path", sec);
    if (!sec || !path) return;
    const sigma = () => window.innerWidth < 700 ? 180 : 118;
    const drawStatic = () => path.setAttribute("d", bellcurvePath(0.6, sigma()));
    const draw = () => {
      const p = Math.min(1, Math.max(0, 1 - sec.getBoundingClientRect().top / window.innerHeight));
      path.setAttribute("d", bellcurvePath(Math.sin(p * Math.PI), sigma()));
    };
    /* Reduced motion (or the navbar motion toggle off): static hump; redraw on
       resize only so the mobile sigma applies. No scroll animation. */
    if (reduce || !juMotionOn) {
      drawStatic();
      const onResize = () => drawStatic();
      addEventListener("resize", onResize);
      const stop = () => {
        removeEventListener("resize", onResize);
        if (window.__bellcurveStop === stop) window.__bellcurveStop = null;
      };
      window.__bellcurveStop = stop;
      return;
    }
    let ticking = false;
    const schedule = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { ticking = false; draw(); });
    };
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    draw();
    const stop = () => {
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
      if (window.__bellcurveStop === stop) window.__bellcurveStop = null;
    };
    window.__bellcurveStop = stop;
  }

  /* three.js stages load lazily: the module scripts used to be parsed on
     every home load. Now main.js dynamic-imports them only when a
     [data-*-3d] host nears the viewport (or after 4s as a fallback), so
     first paint ships no three.js. The single-file preview inlines the
     modules itself, so it is skipped here. build.py copies the modules
     into assets/js/min/ next to this script's minified copy. */
  let lazy3dStarted = false;
  function lazy3d() {
    if (lazy3dStarted || window.__SPA) return;
    lazy3dStarted = true;
    let loaded = false;
    const base = new URL("assets/js/min/", document.baseURI).href;
    const load = () => { if (loaded) return; loaded = true; ["archive3d", "road3d", "find3d", "case3d", "owa3d"].forEach((n) => { import(base + n + ".js").catch(() => {}); }); };
    const hosts = $$("[data-archive-3d],[data-road-3d],[data-find-3d],[data-case-3d],[data-owa-3d]");
    if (!hosts.length || !("IntersectionObserver" in window)) { setTimeout(load, 1500); return; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); load(); } }, { rootMargin: "200px" });
    hosts.forEach((h) => io.observe(h));
    setTimeout(() => { io.disconnect(); load(); }, 4000);
  }

  /* ------------------------------------------------------------ pages */
  const pages = {
    home() {
      startOrbit();
      startHeroBg();
      startScramble();
      startHeroSlideshow();
      startPressure();
      startDaylight();
      startBellcurve();
      const sc = $("#work"); if (!sc) return;
      // Home shows only the 4 main (first featured) projects; the full list lives on projects.html.
      const homePanels = featured.slice(0, 5);
      sc.innerHTML = homePanels.map((p, i) => (HOME_CARDS[p.slug] ? HOME_CARDS[p.slug](p, i, homePanels.length) : showPanel(p, i, homePanels.length))).join("");
      lazy3d();
      // Hero CTA: surface the email button as soon as SITE.email is set.
      const jhBtns = $(".jh-btns");
      if (jhBtns && S.email && !jhBtns.querySelector('[data-cta="email"]'))
        jhBtns.insertAdjacentHTML("afterbegin", `<a href="mailto:${esc(S.email)}" data-cta="email" data-track="email">Email me ↗</a>`);
    },
    stack() {
      /* Integrations grid — vanilla port of integrations-three.tsx (cards from STACK_ROWS) */
      const grid = $("#intGrid");
      if (!grid) return;
      const byLabel = {};
      (window.STACK_ROWS || []).forEach((row) => row.items.forEach((it) => { if (it.label) byLabel[it.label] = it; }));
      const picks = [
        ["Claude", "My everyday pair-programmer — planning, code review and writing tests."],
        ["ChatGPT", "A second opinion for brainstorming, documentation and quick prototypes."],
        ["Google Gemini", "Multimodal help for research, data wrangling and first drafts."],
        ["GitHub Copilot", "Inline completions while writing boilerplate and tests."],
        ["Cursor", "An AI-first editor for refactoring across the whole codebase."],
        ["TypeScript", "Typed JavaScript for safer, larger codebases — front end and back."],
        ["React", "Component-driven interfaces, from marketing sites to app dashboards."],
        ["Python", "Automation, scripts and machine-learning experiments."],
        ["Node.js", "The APIs and services behind the web apps."],
        ["PostgreSQL", "Relational data with pgvector powering AI document search."],
        ["Docker", "Reproducible dev environments locally and in production."],
        ["GitHub", "Version control and collaboration — where everything ships."],
        ["Power Automate", "Flows that move data and approvals between systems automatically."],
        ["Power Apps", "Low-code line-of-business apps on top of Microsoft data."],
      ];
      grid.innerHTML = picks.map(([label, desc]) => {
        const it = byLabel[label];
        if (!it || !it.svg) return "";
        return `<article class="int-card"><div class="int-ico">${it.svg}</div><div class="int-body"><h3>${esc(label)}</h3><p>${esc(desc)}</p></div></article>`;
      }).join("");

      /* CV skills cards — same soft-wash card style as the integrations grid,
         grouped under the eight numbered section headings. */
      const cvGroups = $("#cvGroups");
      if (cvGroups) {
        const groups = [
          ["Languages", [
            ["JavaScript", null, "The language of the web — interactive interfaces and app logic in the browser."],
            ["Python", null, "Automation, scripts, data work and machine-learning experiments."],
            ["Java", null, "Robust backends and Android apps with strong typing and tooling."],
            ["Kotlin", null, "Modern Android development — concise, safe and fully Java-compatible."],
            ["SQL", null, "Querying and modelling relational data across every backend I build."],
          ]],
          ["Frameworks", [
            ["React", null, "Component-driven interfaces, from marketing sites to app dashboards."],
            ["Node.js", null, "JavaScript on the server — APIs and services behind the web apps."],
            ["Express", null, "Lightweight Node APIs with routing, middleware and REST endpoints."],
            ["Android (Jetpack Compose)", "Jetpack Compose", "Declarative Android UI built with Kotlin and Compose."],
          ]],
          ["Databases and security", [
            ["PostgreSQL", null, "Relational data with JSON and pgvector for AI document search."],
            ["SQLite", null, "Embedded databases where a file is all the infrastructure needed."],
            ["MySQL", null, "A dependable relational store for web backends at any scale."],
            ["Database design", null, "Schemas that stay fast and consistent as the data grows."],
            ["Role-based access control", null, "Permissions by role, so users only see what their job needs."],
            ["Audit-trail logging", null, "Who did what, and when — a full trail for every sensitive action."],
          ]],
          ["Microsoft Power Platform and AI", [
            ["Power Apps", null, "Low-code line-of-business apps on top of Microsoft data."],
            ["Power Automate", null, "Flows that move data and approvals between systems automatically."],
            ["Copilot Studio", null, "Custom AI agents and copilots wired into business processes."],
            ["AI agents", null, "Autonomous assistants that complete multi-step tasks end to end."],
            ["Low-code development", null, "Delivering working business tools faster, with less hand-written code."],
            ["Automation workflows", null, "Removing repetitive manual steps from everyday processes."],
            ["OCR & document processing", null, "Turning scanned documents into searchable, structured data."],
          ]],
          ["APIs and delivery", [
            ["REST API design", null, "Predictable endpoints that other systems can rely on."],
            ["Git", null, "Version control for every project — history, branches and reviews."],
            ["GitHub", null, "Where the code lives — collaboration, issues and releases."],
            ["GitHub Actions (CI)", null, "Automated builds and tests on every push."],
            ["Docker", null, "Reproducible dev environments locally and in production."],
            ["Render", null, "Cloud hosting for web services, workers and databases."],
          ]],
          ["IT service management", [
            ["ManageEngine ServiceDesk Plus", null, "ITSM platform for tickets, assets and service requests."],
            ["Form rules", null, "Smart forms that validate and route requests as they are submitted."],
            ["Automated reports", null, "Scheduled summaries so stakeholders never chase data manually."],
          ]],
          ["Engineering practice", [
            ["Agile/Scrum", null, "Short iterations, daily standups and visible progress."],
            ["Waterfall", null, "Structured, phase-gated delivery when the scope is fixed upfront."],
            ["Incremental", null, "Building in working slices that grow into the full product."],
            ["TDD", null, "Tests first — the code follows, and regressions get caught early."],
            ["Software verification and validation", null, "Confirming the product is built right — and that it is the right product."],
            ["ISO/IEC/IEEE 29119-2", null, "The international standard for software testing processes."],
            ["Requirements", null, "Capturing what stakeholders actually need before building."],
            ["Technical documentation", null, "Guides and references that outlive the code."],
          ]],
          ["Tools", [
            ["Visual Studio Code", "VS Code", "My everyday editor — extensions, debugging and Git built in."],
            ["Android Studio", null, "The official IDE for building and testing Android apps."],
            ["Microsoft Excel", null, "Spreadsheets for analysis, planning and quick data clean-ups."],
          ]],
        ];
        const MONO = { "Low-code development": "Lc", "Form rules": "Fr", "Automated reports": "Ar", "Agile/Scrum": "As", "Waterfall": "Wa", "Incremental": "In", "TDD": "TD", "Software verification and validation": "Sv", "ISO/IEC/IEEE 29119-2": "IS", "Requirements": "Re", "Technical documentation": "Td", "Microsoft Excel": "Ex" };
        cvGroups.innerHTML = groups.map(([title, items], i) => {
          const num = String(i + 1).padStart(2, "0");
          const cards = items.map(([display, lookup, desc]) => {
            const key = lookup || display;
            const row = byLabel[key];
            const icon = row && row.svg ? row.svg : `<span class="cv-mono">${esc(MONO[display] || "?")}</span>`;
            return `<article class="int-card"><div class="int-ico">${icon}</div><div class="int-body"><h3>${esc(display)}</h3><p>${esc(desc)}</p></div></article>`;
          }).join("");
          return `<div class="cv-group"><h3><span class="cv-num">${num}</span>${esc(title)}</h3><div class="cv-cards">${cards}</div></div>`;
        }).join("");
      }
    },
    projects() {
      const grid = $("#grid"), filters = $("#filters"), count = $("#count");
      grid.innerHTML = featured.map((p, i) => card(p, i, { tags: 5 })).join("");
      const counts = (id) => (id === "all" ? featured.length : featured.filter((p) => p.categories.includes(id)).length);
      filters.innerHTML = C.filter((c) => counts(c.id) > 0)
        .map((c) => `<button type="button" class="chip" data-f="${c.id}" aria-pressed="${c.id === "all"}">${esc(c.label)}<sup>${counts(c.id)}</sup></button>`).join("");
      const apply = (f, animate) => {
        let n = 0;
        $$(".chip", filters).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.f === f)));
        $$("#grid > .card").forEach((el) => {
          const show = f === "all" || el.dataset.cats.split(" ").includes(f);
          el.classList.toggle("hide", !show);
          el.classList.remove("pop");
          if (show) {
            el.style.setProperty("--d", (n % 4) * 80 + "ms"); n++;
            if (animate) { void el.offsetWidth; el.classList.add("pop", "in"); $$(".cover", el).forEach((c) => c.classList.add("in")); }
          }
        });
        count.textContent = `${pad(n)} project${n === 1 ? "" : "s"}`;
        const q = f === "all" ? "" : "?f=" + f;
        if (window.__SPA) window.__setQ && window.__setQ(q);
        else history.replaceState(null, "", location.pathname + q);
      };
      filters.addEventListener("click", (e) => { const b = e.target.closest(".chip"); if (b) apply(b.dataset.f, true); });
      const initial = new URLSearchParams(query()).get("f");
      apply(initial && C.some((c) => c.id === initial) && counts(initial) > 0 ? initial : "all", false);
    },
    project() {
      if (window.__DETAIL) return; // server-rendered case study already in the DOM
      const slug = new URLSearchParams(query()).get("p");
      // Non-prerendered serving (direct project.html?p= deep link): go to the
      // real case-study page. The SPA preview keeps its in-page rendering.
      if (!window.__SPA && slug && P.some((p) => p.slug === slug)) { location.replace(slug + ".html"); return; }
      const idx = ordered.findIndex((p) => p.slug === slug);
      const el = $("#project");
      if (idx < 0) {
        el.innerHTML = `<div class="wrap detail-hero"><p class="eyebrow">Not found</p><h1 class="h1">That project doesn’t exist.</h1><p style="margin-top:32px"><a class="btn" href="projects.html">See all work <span class="arr">→</span></a></p></div>`;
        return;
      }
      const p = ordered[idx], nx = ordered[(idx + 1) % ordered.length];
      document.title = `${p.title} — ${S.name}`;
      const links = [`<a class="btn" href="${p.links.repo}" target="_blank" rel="noopener" data-track="github" data-project="${esc(p.slug)}">View on GitHub <span class="arr">↗</span></a>`];
      if (p.links.live) links.unshift(`<a class="btn blue" href="${p.links.live}" target="_blank" rel="noopener" data-track="live_demo" data-project="${esc(p.slug)}">Visit live site <span class="arr">↗</span></a>`);
      el.innerHTML = `
      <div class="wrap detail-hero">
        <nav class="crumbs" aria-label="Breadcrumb"><a class="link" href="projects.html">Work</a><span>/</span><span>${esc(p.repo)}</span></nav>
        <h1 class="h1"><span class="line-mask"><span>${esc(p.title)}</span></span></h1>
        ${awardPill(p, "award-lg reveal")}<p class="lede reveal" style="margin-top:28px;max-width:40ch">${esc(p.summary)}</p>
        <div class="btn-row reveal" style="margin-top:36px;--d:100ms">${links.join("")}</div>
        <dl class="meta-grid reveal" style="--d:180ms">
          <div><dt>Year</dt><dd>${esc(p.year)}</dd></div>${AW(p) ? `<div><dt>Recognition</dt><dd>${esc(AW(p).short)}</dd></div>` : ""}
          <div><dt>Primary language</dt><dd>${esc(p.language)}</dd></div>
          <div><dt>Category</dt><dd>${p.categories.map(catLabel).join(", ")}</dd></div>
          <div><dt>Repository</dt><dd><a class="link" href="${p.links.repo}" target="_blank" rel="noopener">${esc(p.repo)}</a></dd></div>
        </dl>
      </div>
      <div class="wrap detail-cover reveal">${cover(p)}</div>
      <div class="wrap">
        <div class="split reveal"><div class="label">Overview</div><div class="content"><p>${esc(p.overview)}</p>${p.evolution ? `<p class="muted" style="font-size:var(--t-body)">${esc(p.evolution)}</p>` : ""}</div></div>
        ${AW(p) && AW(p).detail ? `<div class="split reveal"><div class="label">Recognition</div><div class="content"><p>${esc(AW(p).title)}</p><p class="muted" style="font-size:var(--t-body);max-width:56ch">${esc(AW(p).detail)}</p><div class="btn-row">${AW(p).link ? `<a class="btn blue" href="${AW(p).link}" target="_blank" rel="noopener">NAMFISA announcement <span class="arr">↗</span></a>` : ""}${AW(p).event ? `<a class="btn" href="${AW(p).event}" target="_blank" rel="noopener">About the event <span class="arr">↗</span></a>` : ""}</div></div></div>` : ""}<div class="split reveal"><div class="label">What it does</div><div class="content"><ol class="list">${p.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ol>${p.note ? `<p class="note">${esc(p.note)}</p>` : ""}</div></div>
        ${p.stack && p.stack.length ? `<div class="split reveal"><div class="label">Technology</div><div class="content"><table class="stack-table"><tbody>${p.stack.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join("")}</tbody></table></div></div>` : ""}
        ${p.decisions && p.decisions.length ? `<div class="split reveal"><div class="label">Decisions & challenges</div><div class="content"><ul class="list">${p.decisions.map((d) => `<li>${esc(d)}</li>`).join("")}</ul></div></div>` : ""}
        ${p.arch && p.arch.length ? `<div class="split reveal"><div class="label">Architecture</div><div class="content"><div class="arch" role="img" aria-label="Architecture: ${esc(p.arch.map((a) => a.n).join(", "))}">${p.arch.map((a, i) => `${i ? `<span class="arch-arrow" aria-hidden="true">→</span>` : ""}<span class="arch-box">${esc(a.n)}</span>`).join("")}</div></div></div>` : ""}
        ${p.contribution ? `<div class="split reveal"><div class="label">My contribution</div><div class="content"><p>${esc(p.contribution)}</p></div></div>` : ""}
        <div class="split reveal"><div class="label">Structure<br><span class="mono">from the repository</span></div><div class="content"><pre class="tree-block">${esc(p.tree.join("\n"))}</pre></div></div>
        <a class="next" href="${projectUrl(nx)}"><small>Next project — ${pad(((idx + 1) % ordered.length) + 1)}</small><span class="h1">${esc(nx.title)} →</span></a>
      </div>`;
    },
    contact() {
      const ch = [S.email && ["Email", "mailto:" + S.email, S.email], ["GitHub", S.github, "@" + S.githubHandle], S.linkedin && ["LinkedIn", S.linkedin, "Profile"], S.cv && ["Résumé", S.cv, "PDF"]].filter(Boolean);
      $("#channels").innerHTML = ch.map(([l, h, d]) => `<li><a href="${h}" ${h.startsWith("http") ? 'target="_blank" rel="noopener"' : ""} data-track="${l.toLowerCase()}"><span>${l}</span><span>${esc(d)} ↗</span></a></li>`).join("");
      if (S.email) { /* one-click copy of the address, clipboard with fallback */
        const wrap = $("#channels");
        wrap.insertAdjacentHTML("afterend", `<p style="margin-top:16px"><button type="button" class="btn" id="copyEmail">Copy email address</button> <span class="muted" id="copyMsg" aria-live="polite"></span></p>`);
        $("#copyEmail").addEventListener("click", async () => {
          const msg = $("#copyMsg");
          try { await navigator.clipboard.writeText(S.email); }
          catch (e) { const t = document.createElement("textarea"); t.value = S.email; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch (e2) {} t.remove(); }
          msg.textContent = "Copied — " + S.email; track("email_copied");
        });
      }
      const form = $("#form");
      if (!S.email) { form.closest("[data-form]").hidden = true; return; }
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const d = new FormData(form), msg = $("#form-msg");
        const name = (d.get("name") || "").trim(), from = (d.get("email") || "").trim(), body = (d.get("message") || "").trim();
        if (!name || !/^\S+@\S+\.\S+$/.test(from) || body.length < 10) { msg.textContent = "Please add your name, a valid email and a message of at least 10 characters."; return; }
        location.href = `mailto:${S.email}?subject=${encodeURIComponent("Portfolio enquiry from " + name)}&body=${encodeURIComponent(body + "\n\n— " + name + " (" + from + ")")}`;
        msg.textContent = "Opening your email app…";
      });
    },
  };

  /* Intro background — "Striped Waves" WebGL shader, ported from the Originkit
     preset 3 (navy #000E80 / red #DB0000 / black on #FFF7F7, speed 100,
     density 167, lineWidth 60, distance 82, angle -27). Runs only while the
     intro is mounted; opaque canvas, hover glow follows the pointer. */
  const WAVES_VERT = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;
  const WAVES_FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2  uRes;
uniform float uDpr;
uniform float uClock;
uniform float uFlow;
uniform float uBreath;
uniform float uZoom;
uniform float uZoomP;
uniform float uTilt;
uniform vec2  uPos;
uniform int   uLayers;
uniform float uTheta;
uniform float uTwist;
uniform float uShear;
uniform float uSpread;
uniform float uLineWidth;
uniform float uWaveAmount;
uniform float uWaveScale;
uniform float uGlowSize;
uniform float uSoftness;
uniform float uFalloff;
uniform float uColorTravel;
uniform float uColorCycle;
uniform vec3  uC1;
uniform vec3  uC2;
uniform vec3  uC3;
uniform vec3  uBg;
uniform float uHover;
uniform vec2  uHoverPos;

const int   MAX_LINES = 128;
const float VIGNETTE = 0.10;
const float NOISE_AMOUNT = 0.0033;
const float HOVER_RADIUS = 0.42;

vec3 palette(float x) {
    x = fract(x) * 3.0;
    if (x < 1.0) return mix(uC1, uC2, smoothstep(0.0, 1.0, x));
    if (x < 2.0) return mix(uC2, uC3, smoothstep(0.0, 1.0, x - 1.0));
    return mix(uC3, uC1, smoothstep(0.0, 1.0, x - 2.0));
}

float grainHash(vec2 p, float f) {
    vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.103, 0.0973));
    q += dot(q, q.yzx + 33.33 + f * 0.013);
    return fract((q.x + q.y) * q.z);
}

vec2 rot(vec2 p, float a) {
    float c = cos(a);
    float s = sin(a);
    return mat2(c, s, -s, c) * p;
}

// Wire core: a hard edge with a 1.15 CSS px antialias ramp.
float lineProfile(float d, float width, float cssPixel) {
    float halfWidth = max(width, 0.01) * 0.5 * cssPixel;
    return 1.0 - smoothstep(halfWidth, halfWidth + cssPixel * 1.15, d);
}

// Glow: an inverse-square skirt outside the core, floored by softness.
float glowProfile(float d, float width, float cssPixel) {
    float halfWidth = max(width, 0.01) * 0.5 * cssPixel;
    float outside = max(d - halfWidth, 0.0) * 2.19;
    return uGlowSize / max(outside * outside + uSoftness, 1e-6) * 0.055;
}

// One twisted wire. q is the ribbon frame (already rotated by theta), n the
// wire's 0..1 position across the ribbon.
float lineShape(vec2 q, float index, float n, float time, float cssPixel) {
    float distribution = n - 0.5;
    float offset = distribution * uSpread;
    float curve = uShear * 0.035 * q.y * q.y;
    float phase = distribution * 1.35;

    float wave = sin(q.y * (1.18 * uWaveScale) + time * 0.46 + phase) * uWaveAmount;
    wave += sin(q.y * (2.31 * uWaveScale) - time * 0.18 + phase * 0.63) * (uWaveAmount * 0.19);
    wave += cos(q.y * (0.54 * uWaveScale) + time * 0.11 + phase * 0.31) * (uWaveAmount * 0.08);

    float twistAmount = abs(uTwist) * 0.055;
    float twistDirection = uTwist < 0.0 ? -1.0 : 1.0;
    float twistFrequency = 5.0 + abs(uTwist) * 5.0;
    float twistPhase = q.y * twistFrequency + time * 0.12 * twistDirection + index * 0.17;
    float twistX = sin(twistPhase) * twistAmount;
    float twistDepth = 0.5 + 0.5 * cos(twistPhase);
    twistX += sin(twistPhase * 2.0 + 0.8) * twistAmount * 0.12;

    float breathing = distribution * uBreath * 0.025;
    float x = q.x - offset - curve - wave - breathing - twistX;

    float twistStrength = clamp(abs(uTwist), 0.0, 1.0);
    float wireWidth = uLineWidth * mix(1.0, mix(0.78, 1.16, twistDepth), twistStrength);
    float d = abs(x);
    float core = lineProfile(d, wireWidth, cssPixel);
    float glow = glowProfile(d, wireWidth, cssPixel);
    float wireLight = mix(1.0, mix(0.72, 1.18, twistDepth), twistStrength);

    return max(core, glow) * wireLight * exp2(-abs(q.y) * uFalloff);
}

// three's sRGBTransferOETF, the body of its colorspace_fragment include.
vec3 toSRGB(vec3 c) {
    return mix(pow(c, vec3(0.41666)) * 1.055 - vec3(0.055), c * 12.92, vec3(lessThanEqual(c, vec3(0.0031308))));
}

void main() {
    vec2 I = gl_FragCoord.xy;
    vec2 screenP = (I - 0.5 * uRes) / uRes.y;

    vec2 p = (screenP - uPos) * uZoomP;
    p = rot(p, -uTilt);
    vec2 q = rot(p, -uTheta);

    float cssPixel = max(uZoom, 0.001) * uDpr / max(uRes.y, 1.0);
    float count = float(uLayers);
    float along = length(p);

    vec3 z = vec3(0.0);
    for (int j = 0; j < MAX_LINES; j++) {
        if (j >= uLayers) break;
        float i = float(j);
        float n = count > 1.0 ? i / (count - 1.0) : 0.5;
        float g = lineShape(q, i, n, uFlow, cssPixel);
        float k = 0.5 + 0.5 * sin(n * 6.283 + i * uColorCycle + uFlow * 1.2 + along * uColorTravel);
        z += g * palette(k);
    }

    // A soft radial boost centered on the pointer: wires under the cursor
    // brighten before the filmic curve rolls them off, reading as a glow.
    float hoverDist = length(screenP - uHoverPos);
    float hoverGlow = uHover * exp(-(hoverDist * hoverDist) / (2.0 * HOVER_RADIUS * HOVER_RADIUS));
    z *= 1.0 + hoverGlow * 1.4;

    // Filmic curve, then a per-channel toe that warms the highlights.
    vec3 x = max(z, 0.0);
    z = x * (2.51 * x + 0.03) / max(x * (2.43 * x + 0.59) + 0.14, vec3(1e-6));
    z = pow(clamp(z, 0.0, 1.0), vec3(0.85, 0.92, 0.98));
    z *= 1.0 - VIGNETTE * smoothstep(0.5, 1.6, length(screenP));

    // Auto Contrast: screen the light onto a dark ground, ink it onto a light one.
    float v = max(z.r, max(z.g, z.b));
    vec3 foreground = z / max(v, 1e-5);
    float alpha = clamp(pow(v, 0.62) * 1.55, 0.0, 1.0);
    float bgLum = dot(uBg, vec3(0.2126, 0.7152, 0.0722));
    if (bgLum < 0.52) {
        z = 1.0 - (1.0 - uBg) * (1.0 - z);
    } else {
        z = mix(uBg, uBg * foreground, alpha);
    }

    float grain = grainHash(floor(I / max(uDpr, 1e-4)), floor(uClock * 24.0)) - 0.5;
    z += grain * NOISE_AMOUNT;

    gl_FragColor = vec4(toSRGB(clamp(z, 0.0, 1.0)), 1.0);
}
`;
  function startIntroWaves(host) {
    const canvas = document.createElement("canvas");
    canvas.className = "intro-waves";
    canvas.setAttribute("aria-hidden", "true");
    host.insertBefore(canvas, host.firstChild);
    let gl = null;
    try {
      gl = canvas.getContext("webgl", { antialias: false, alpha: false, depth: false, stencil: false });
    } catch (e) { gl = null; }
    if (!gl) { canvas.remove(); return null; }
    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.error("Intro waves shader:", gl.getShaderInfoLog(sh));
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };
    const vs = compile(gl.VERTEX_SHADER, WAVES_VERT);
    const fs = compile(gl.FRAGMENT_SHADER, WAVES_FRAG);
    if (!vs || !fs) { canvas.remove(); return null; }
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.remove(); return null; }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const posLoc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
    const U = (n) => gl.getUniformLocation(prog, n);
    /* Preset 3 values with the panel props applied (speed 100 -> x2.0,
       density 167 -> 73 layers, lineWidth 60 -> x0.6, distance 82 -> x0.82,
       angle -27deg); colors converted sRGB -> linear like THREE.Color. */
    const toLin = (hex) => [1, 3, 5].map((i) => {
      const x = parseInt(hex.slice(i, i + 2), 16) / 255;
      return x < 0.04045 ? x * 0.0773993808 : Math.pow(x * 0.9478672986 + 0.0521327014, 2.4);
    });
    const C1 = toLin("#000E80"), C2 = toLin("#DB0000"), C3 = toLin("#000000"), BG = toLin("#FFF7F7");
    const P = { flowSpeed: 0.909, flowDirection: 0.99, zoom: 2.04, tilt: -0.66, posX: -0.01, posY: 0.06,
      layers: 44, theta: 1.82, twist: 0.5, shear: -0.55, shrink: 0.0, lineWidth: 13.2, waveAmount: 0.162,
      waveScale: 2.48, sideSpread: 0.4, glowSize: 0.0059, softness: 0.0084, falloff: 3.0,
      breathRate: 0.0, breathAmount: 0.0, phase: 24.79, colorTravel: 0.19, colorCycle: 2.0 };
    const SPEED = 2.0, LAYERS = 73, LINE_W = P.lineWidth * 0.6, DIST = 0.82;
    const SPREAD = P.sideSpread * (0.75 + 0.5 * Math.min(1, Math.max(0, (P.shrink - 0.85) / 0.2)));
    const TILT = P.tilt - (-27 * Math.PI / 180);
    const hover = { nx: 0.5, ny: 0.5, amount: 0, target: 0 };
    const onMove = (e) => {
      hover.nx = e.clientX / Math.max(1, window.innerWidth);
      hover.ny = e.clientY / Math.max(1, window.innerHeight);
      hover.target = 1;
    };
    const onLeave = () => { hover.target = 0; };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    let rafId = 0, last = performance.now(), clock = 0;
    const frame = (now) => {
      const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05);
      last = now;
      clock = (clock + dt * SPEED) % 3600;
      hover.amount += (hover.target - hover.amount) * (1 - Math.exp(-dt * 8.0));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const bw = Math.max(1, Math.round(window.innerWidth * dpr));
      const bh = Math.max(1, Math.round(window.innerHeight * dpr));
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw; canvas.height = bh;
        gl.viewport(0, 0, bw, bh);
      }
      const breath = 0.5 + 0.25 * (Math.sin(clock * P.breathRate + 1) - Math.sin(clock * P.breathRate * 1.5));
      gl.uniform2f(U("uRes"), bw, bh);
      gl.uniform1f(U("uDpr"), dpr);
      gl.uniform1f(U("uClock"), clock);
      gl.uniform1f(U("uFlow"), clock * P.flowSpeed * P.flowDirection + P.phase);
      gl.uniform1f(U("uBreath"), breath);
      gl.uniform1f(U("uZoom"), P.zoom * DIST);
      gl.uniform1f(U("uZoomP"), Math.max(0.001, (P.zoom - breath * P.breathAmount) * DIST));
      gl.uniform1f(U("uTilt"), TILT);
      gl.uniform2f(U("uPos"), P.posX, P.posY);
      gl.uniform1i(U("uLayers"), LAYERS);
      gl.uniform1f(U("uTheta"), P.theta);
      gl.uniform1f(U("uTwist"), P.twist);
      gl.uniform1f(U("uShear"), P.shear);
      gl.uniform1f(U("uSpread"), SPREAD);
      gl.uniform1f(U("uLineWidth"), LINE_W);
      gl.uniform1f(U("uWaveAmount"), P.waveAmount);
      gl.uniform1f(U("uWaveScale"), P.waveScale);
      gl.uniform1f(U("uGlowSize"), P.glowSize);
      gl.uniform1f(U("uSoftness"), P.softness);
      gl.uniform1f(U("uFalloff"), P.falloff);
      gl.uniform1f(U("uColorTravel"), P.colorTravel);
      gl.uniform1f(U("uColorCycle"), P.colorCycle);
      gl.uniform3f(U("uC1"), C1[0], C1[1], C1[2]);
      gl.uniform3f(U("uC2"), C2[0], C2[1], C2[2]);
      gl.uniform3f(U("uC3"), C3[0], C3[1], C3[2]);
      gl.uniform3f(U("uBg"), BG[0], BG[1], BG[2]);
      gl.uniform1f(U("uHover"), hover.amount);
      gl.uniform2f(U("uHoverPos"), (hover.nx - 0.5) * (bw / Math.max(bh, 1)), 0.5 - hover.ny);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      rafId = requestAnimationFrame(frame);
    };
    rafId = requestAnimationFrame(frame);
    return function stopIntroWaves() {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      canvas.remove();
    };
  }

  /* ------------------------------------------------------------ INTRO */
  function runIntro() {
    if (!root.classList.contains("intro-active")) return;
    if (window.__introStarted) return;
    window.__introStarted = true;
    const [first, ...rest] = S.name.split(" ");
    const el = document.createElement("div");
    el.className = "intro";
    el.setAttribute("role", "presentation");
    el.innerHTML = `
      <div class="intro-ghost" aria-hidden="true">software developer</div>
      <div class="intro-top"><span><i><span class="intro-star">✳︎</span>${esc(S.role)}</i></span><span><i>${esc(S.location)}</i></span></div>
      <div class="intro-mid" aria-hidden="true">
        <figure class="intro-photo"><img src="assets/img/portrait.jpg" alt="Portrait of Josua Uuyuni" width="560" height="700" fetchpriority="high"></figure>
        <span class="intro-line intro-of"><span>Portfolio of</span></span>
        <span class="intro-line intro-name"><span class="w">${esc(first)}</span><span class="w">${esc(rest.join(" "))}</span></span>
      </div>
      <div class="intro-bot"><span><i>Click anywhere to skip</i></span><span><i class="intro-count">0</i></span></div>
      <div class="intro-bar"></div>`;
    root.appendChild(el);
    const stopWaves = startIntroWaves(el);
    root.classList.add("intro-ready");
    const count = $(".intro-count", el);
    const DUR = 3600; let t0 = 0;
    let done = false, raf, begun = false;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / DUR), e = 1 - Math.pow(1 - k, 3);
      count.textContent = Math.round(e * 100);
      el.style.setProperty("--p", e.toFixed(3));
      if (k < 1) raf = requestAnimationFrame(tick); else setTimeout(finish, 350);
    };
    const finish = () => {
      if (!begun) return;
      if (done) return; done = true;
      removeEventListener("keydown", finish);
      cancelAnimationFrame(raf); count.textContent = "100"; el.style.setProperty("--p", 1);
      el.classList.add("leave");
      setTimeout(() => {
        el.classList.add("out");
        root.classList.remove("intro-active", "intro-ready");      // hero lines rise as the panel lifts
        window.__frame && window.__frame();
      }, 600);
      setTimeout(() => { el.classList.add("gone"); if (stopWaves) stopWaves(); }, 1900);
    };
    function beginIntro() {
      begun = true;
      requestAnimationFrame(() => { el.classList.add("on"); setTimeout(() => { t0 = performance.now(); raf = requestAnimationFrame(tick); }, 500); });
    }
    el.addEventListener("click", finish);
    addEventListener("keydown", finish);
    try {
      if (window.startTypeRemixPreloader) {
        window.startTypeRemixPreloader({
          name: S.name,
          discipline: S.role,
          handle: "@" + S.githubHandle,
          roles: ["Full-stack", "AI & machine learning", "Software engineering", "Creative code"],
          word: "DEVELOPER",
          words: ["PORTFOLIO", "SOFTWARE", "DEVELOPER", "JOSUA", "UUYUNI", "SOFTWARE", "PORTFOLIO"],
          year: "2026",
          period: "Windhoek, Namibia",
          kicker: "A Developer",
          tagline: "Turning problems into digital solutions",
          motto: "let's build something",
          takes: ["sticker", "felt", "bubble", "script", "stretch", "vector", "cutout"],
          moodboard: true,
          stickers: true,
          hud: true,
          loop: false,
          progress: undefined,
          durationMs: 5000,
        }, beginIntro);
      } else {
        beginIntro();
      }
    } catch (e) {
      beginIntro();
    }
  }

  /* ------------------------------------------------------------ global motion (bound once) */
  let io, lastY = 0, ticking = false;
  function ensureGlobals() {
    if (window.__motionBound) return;
    window.__motionBound = true;
    const fx = document.createElement("div");
    fx.id = "fx";
    fx.innerHTML = `<div class="curtain" aria-hidden="true"></div><div class="progress" aria-hidden="true"></div><div class="cursor" aria-hidden="true">View</div>`;
    root.appendChild(fx);

    const frame = () => {
      const bar = $(".progress");
      const max = document.documentElement.scrollHeight - innerHeight;
      if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
      lastY = scrollY;
      if (!reduce) updateShow();
      if (!reduce) $$(".cover").forEach((c) => {
        const r = c.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
        const k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        c.style.setProperty("--py", (k * -32).toFixed(1) + "px");
      });
      ticking = false;
    };
    window.__frame = frame;
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
    addEventListener("resize", frame, { passive: true });

    if (juMotionOn && finePointer) {
      const cur = $(".cursor");
      let tx = -200, ty = -200, cx = -200, cy = -200;
      addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });
      (function loop() { cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2; cur.style.setProperty("--x", cx + "px"); cur.style.setProperty("--y", cy + "px"); requestAnimationFrame(loop); })();
      document.addEventListener("pointerover", (e) => cur.classList.toggle("on", !!e.target.closest(".card-media, .show-link")));
      addEventListener("pointermove", (e) => {
        $$(".eye-iris").forEach((g) => {
          const svgEl = g.ownerSVGElement, r = svgEl.getBoundingClientRect();
          if (r.bottom < 0 || r.top > innerHeight) return;
          const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 400);
          g.setAttribute("transform", `translate(${(dx / d * 16 * k).toFixed(1)} ${(dy / d * 10 * k).toFixed(1)})`);
        });
      }, { passive: true });
      document.addEventListener("pointermove", (e) => {
        const b = e.target.closest(".btn"); if (!b) return;
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1)}px, ${((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1)}px)`;
      }, { passive: true });
      document.addEventListener("pointerout", (e) => { const b = e.target.closest(".btn"); if (b && !b.contains(e.relatedTarget)) b.style.transform = ""; });
    }

    /* navbar motion toggle (delegated: survives SPA header rebuilds) */
    document.addEventListener("click", (e) => {
      if (!e.target.closest("[data-motion-toggle]")) return;
      juMotionOn = !juMotionOn;
      try { localStorage.setItem(MOTION_KEY, juMotionOn ? "on" : "off"); } catch (err) {}
      applyJuMotion();
    });
    document.addEventListener("ju:motionchange", (e) => {
      if (!e.detail.enabled) {
        if (window.__orbitPause) window.__orbitPause();
        else if (window.__orbitStop) window.__orbitStop();
        if (window.__heroBgStop) { window.__heroBgStop(); window.__heroBgStop = null; }
        $$("h1.display .scr-char").forEach((el) => { if (el.dataset.orig) el.textContent = el.dataset.orig; el.classList.remove("scr-glitch", "scr-flicker"); });
        try { if (window.__scrambleStop) { window.__scrambleStop(); window.__scrambleStop = null; } } catch (err) {}
        if (window.__heroSlideTimer) clearInterval(window.__heroSlideTimer);
        if (window.__pressureStop) { window.__pressureStop(); window.__pressureStop = null; }
        if (window.__daylightStop) { window.__daylightStop(); window.__daylightStop = null; }
        startBellcurve(); /* motion off: stops listeners, leaves the static hump */
      } else {
        if ($(".orb-stage")) startOrbit();
        if ($(".hero-bg")) startHeroBg();
        if ($("h1.display")) startScramble();
        if ($$(".hero-photo .slide").length > 1) startHeroSlideshow();
        if ($(".pressure-sec")) startPressure();
        if ($(".daylight-bg")) startDaylight();
        if ($(".bellcurve")) startBellcurve();
      }
    });
    /* follow OS reduced-motion changes while no stored preference exists */
    const osMotion = matchMedia("(prefers-reduced-motion: reduce)");
    if (osMotion.addEventListener) osMotion.addEventListener("change", (e) => { if (!storedMotion()) { juMotionOn = !e.matches; applyJuMotion(); } });

    // white curtain between pages (multi-page build)
    if (!window.__SPA && juMotionOn) document.addEventListener("click", (e) => {
      const a = e.target.closest("a[href]"); if (!a || a.target || e.metaKey || e.ctrlKey || e.shiftKey || e.defaultPrevented) return;
      const h = a.getAttribute("href"); if (!/^[a-z0-9-]+\.html/i.test(h)) return;
      e.preventDefault(); store.set("jsu-nav", "1"); root.classList.add("leaving"); setTimeout(() => (location.href = h), 650);
    });
    addEventListener("pageshow", (e) => { if (e.persisted) root.classList.remove("leaving"); });
  }

  /* ------------------------------------------------------------ navbar (ju) */
  function initJuNav() {
    const header = document.getElementById("ju-header");
    if (!header || header.dataset.juReady) return;
    header.dataset.juReady = "true";
    const mobile = matchMedia("(max-width: 900px)");
    const coarse = matchMedia("(pointer: coarse)");
    applyJuMotion();

    let active = null, quietTimer = null, lastOpenAt = 0, tapArmed = false;
    const panelOf = (t) => document.getElementById(t.getAttribute("aria-controls"));
    function close(restore) {
      if (!active) return;
      const t = active; active = null; tapArmed = false;
      const p = panelOf(t);
      if (p) p.hidden = true;
      t.setAttribute("aria-expanded", "false");
      if (restore) t.focus();
    }
    function open(t) {
      if (!t || active === t) return;
      close(false);
      active = t; lastOpenAt = Date.now(); tapArmed = false;
      const p = panelOf(t);
      if (p) p.hidden = false;
      t.setAttribute("aria-expanded", "true");
    }

    /* button triggers (quick links, mobile menu): click toggles */
    [...header.querySelectorAll("button[aria-controls]")].forEach((t) =>
      t.addEventListener("click", () => (active === t ? close(false) : open(t))));

    /* wing dropdowns: hover + keyboard focus open; touch first tap opens, second follows */
    [...header.querySelectorAll(".ju-item[data-hover]")].forEach((g) => {
      const t = g.querySelector("[aria-controls]");
      g.addEventListener("mouseenter", () => { if (!mobile.matches && finePointer) { clearTimeout(quietTimer); open(t); } });
      g.addEventListener("mouseleave", () => { quietTimer = setTimeout(() => { if (active === t) close(false); }, 150); });
      g.addEventListener("focusin", () => open(t));
      g.addEventListener("focusout", (e) => { if (!g.contains(e.relatedTarget)) close(false); });
      const a = g.querySelector("a[aria-controls]");
      if (a) a.addEventListener("click", (e) => {
        /* touch: first tap opens (even if synth hover/focus just opened it), second follows */
        if (coarse.matches && !mobile.matches && e.detail > 0) {
          if (active !== a) { e.preventDefault(); open(a); tapArmed = true; }
          else if (!tapArmed && Date.now() - lastOpenAt < 700) { e.preventDefault(); tapArmed = true; }
        }
      });
    });

    /* header clicks: close menus, brand scrolls home, same-page anchors take focus */
    header.addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const link = e.target.closest("a");
      if (!link) return;
      const href = link.getAttribute("href") || "";
      if (link.classList.contains("ju-brand") && header.dataset.page === "home") {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: juMotionOn ? "smooth" : "auto" });
        close(false);
        return;
      }
      /* SPA preview: .html#anchor links route + scroll (router only maps bare .html) */
      if (window.__SPA && /\.html#/.test(href)) {
        const parts = href.split("#"), route = parts[0].replace(/\.html$/, ""), frag = parts[1];
        e.preventDefault();
        location.hash = "#/" + route;
        setTimeout(() => { const t = document.getElementById(frag); if (t) t.scrollIntoView({ behavior: juMotionOn ? "smooth" : "auto" }); }, 900);
        close(false);
        return;
      }
      if (e.defaultPrevented) return;
      close(false);
      if (href.startsWith("#")) {
        let t = null;
        try { t = document.getElementById(decodeURIComponent(href.slice(1))); } catch (err) {}
        if (t) { if (!t.hasAttribute("tabindex")) t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true }); }
      }
    });

    /* Escape + outside click close (bound once; acts on the live header) */
    window.__juClose = (restore) => close(restore);
    window.__juActive = () => active;
    if (!document._juDocBound) {
      document._juDocBound = true;
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && window.__juActive && window.__juActive()) { e.preventDefault(); window.__juClose(true); }
      });
      document.addEventListener("click", (e) => {
        const t = window.__juActive && window.__juActive();
        if (!t) return;
        const p = document.getElementById(t.getAttribute("aria-controls"));
        if (p && !p.contains(e.target) && !t.contains(e.target)) window.__juClose(false);
      });
    }
    mobile.addEventListener("change", () => close(false));

    /* keep anchored sections clear of the sticky bar */
    const offset = () => {
      const top = parseFloat(getComputedStyle(header).top) || 0;
      const seen = new Set();
      [...header.querySelectorAll("a[href]")].forEach((a) => {
        const h = a.getAttribute("href"), i = h.indexOf("#");
        if (i < 0) return;
        const id = h.slice(i + 1);
        if (!id || seen.has(id)) return;
        seen.add(id);
        let t = null;
        try { t = document.getElementById(decodeURIComponent(id)); } catch (err) {}
        if (t) t.style.scrollMarginTop = Math.ceil(header.offsetHeight + top + 12) + "px";
      });
    };
    if ("ResizeObserver" in window) new ResizeObserver(offset).observe(header);
    offset();
    setTimeout(offset, 400);
  }

  function bindReveals() {
    if (io) io.disconnect();
    io = "IntersectionObserver" in window && !reduce
      ? new IntersectionObserver((es) => es.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("in");
          $$(".cover", e.target).forEach((c) => c.classList.add("in"));
          io.unobserve(e.target);
        }), { rootMargin: "0px 0px -8% 0px", threshold: 0.06 })
      : null;
    $$(".list li, .timeline li, .cols > div, .now-item, .cols li").forEach((el) => el.classList.add("reveal"));
    $$(".works > .card, .grid > .card, .list li, .timeline li, .cols > div, .now-item, .cols li").forEach((el) => {
      const i = Array.from(el.parentNode.children).indexOf(el); el.style.setProperty("--d", (i % 4) * 90 + "ms");
    });
    $$(".reveal").forEach((el) => (io ? io.observe(el) : (el.classList.add("in"), $$(".cover", el).forEach((c) => c.classList.add("in")))));
  }

  /* ------------------------------------------------------------ render */
  function render(page) {
    document.body.dataset.page = page;
    /* Prerendered case studies (build.py) carry their content server-side;
       the JS chrome would duplicate it, so only the page fn is skipped too
       (pages.project() no-ops) and behaviour binding runs on static markup. */
    if (!window.__DETAIL) {
      document.body.insertAdjacentHTML("afterbegin", header(page));
      document.body.insertAdjacentHTML("beforeend", footer());
    }
    (pages[page] || (() => {}))();
    initJuNav();
    ensureGlobals();
    bindReveals();
    lastY = scrollY;
    window.__frame && window.__frame();
    runIntro();
    // arriving from another page: lift the white curtain
    if (root.classList.contains("arriving")) {
      const c = $(".curtain");
      requestAnimationFrame(() => requestAnimationFrame(() => {
        root.classList.remove("arriving");
        c.style.transform = "translateY(-100%)";
        setTimeout(() => { c.style.transition = "none"; c.style.transform = ""; void c.offsetWidth; c.style.transition = ""; }, 750);
      }));
    }
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add("loaded")));
  }
  window.__renderPage = render;
  if (!window.__SPA) render(document.body.dataset.page);
})();
