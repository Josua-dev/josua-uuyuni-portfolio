# Portfolio Audit Report — Josua Uuyuni

**Date:** 15 December 2026 · **Scope:** full codebase audit, no files changed
**Method:** direct inspection of `src/`, `assets/js/data.js`, `assets/js/main.js`, `assets/css/style.css`, `build.py`, built pages, and deployment config; contrast ratios computed from token hex values; asset sizes measured on disk. Claims below cite files. Where the site itself admits evidence is thin, that is reported as a finding, not repeated as fact.

---

## Executive summary

This is a visually distinctive, technically ambitious portfolio built by someone with real project substance — an enterprise internship, two award placements, and several genuinely engineered systems (role-based access, audit logs, RLS, test suites). In the first 20 seconds it reads as “serious emerging software engineer,” not “template portfolio.”

It then undermines itself at exactly the points where hiring decisions are made:

1. **A recruiter cannot contact you or download your CV.** `SITE.email`, `SITE.linkedin`, and `SITE.cv` are empty (`assets/js/data.js:19-21`), so the contact page offers only a GitHub link and hides the form (`assets/js/main.js:1264-1267`), the footer’s “Elsewhere” column is GitHub-only (`main.js:66`), and there is no CV download anywhere on the site.
2. **Your flagship project has the weakest evidence.** OwaFIND is featured first, but its own detail page admits “The README contains only the title, so this summary is based on the file structure” (`data.js:51`). Worse, the home-page card hardcodes a stack (Next.js / FastAPI / PostgreSQL / Ollama, `main.js:169`) that the detail page explicitly says could not be verified (`data.js:77`) — a contradiction a technical interviewer will find.
3. **Almost nothing is live or screenshot-verified.** Of 15 projects, only 2 have live URLs (both minor ones); `assets/img/projects/` is empty, so every project visual is an illustration, not product evidence.
4. **Discoverability is unfinished:** no `robots.txt`, no `sitemap.xml`, no canonical URLs, no `og:image`, no structured data; `vercel.json` is `{ "cleanUrls": false }`.
5. **Performance and one contrast failure:** ~262 KB of unminified JS + 86 KB CSS on every page (including a 50 KB preloader script), three.js from CDN on home, and `--mute` text at 3.43:1 contrast (WCAG AA requires 4.5:1 for small text).

**Overall score: 56 / 100.** Verdict: visually shortlistable, commercially and evidentially not yet — for competitive junior/international roles it would more likely lose at the verification/contact stage than at first impression. The fixes are mostly small; the substance is already there.

---

## Scorecard

| Category | Weight | Score | One-line reason |
|---|---:|---:|---|
| First impression & positioning | 15 | **9** | Identity is instant; employment status, availability, and strongest proof are buried or missing |
| Visual design & UI/UX | 15 | **10** | Distinctive editorial system; inconsistent type/breakpoint discipline, three card systems, motion overload |
| Project quality | 20 | **11** | Several strong systems and two awards; flagships lack live demos/screenshots, weak projects dilute the list |
| Technical credibility | 15 | **8** | Real engineering in the repos (RBAC, RLS, tests); almost none of it evidenced on the pages (no diagrams, badges, decisions) |
| Professional experience | 10 | **7** | Specific, credible About content; not surfaced anywhere a recruiter looks first, no CV to corroborate |
| Content & storytelling | 10 | **6** | About prose is strong; project storytelling is templated and repeatedly apologetic; flagship copy contradicts itself |
| Performance & accessibility | 5 | **2.5** | Good a11y baseline (skip link, focus rings, motion toggle) dragged down by payload and the `--mute` contrast failure |
| SEO & discoverability | 5 | **2** | Unique titles/descriptions; everything else (robots, sitemap, canonical, OG image, schema) missing |
| Contact & conversion | 5 | **1** | GitHub-only contact, hidden form, no email/LinkedIn/CV in nav, footer, or contact page |
| **Total** | **100** | **56** | |

*Technical audit sub-scores (audit-skill scale, for reference): Accessibility 2/4 · Performance 1/4 · Responsive 3/4 · Theming 3/4 · Anti-patterns 3/4.*

---

## Recruiter assessment (20-second test)

**Clear identity? Yes.** Name, role, and headline land immediately (`src/home.html` hero: “Josua Uuyuni / Software developer”).
**What type of developer? Vaguely.** “Software developer” + “full-stack” on About; nothing signals target level (intern / graduate / junior), availability, or work authorization/relocation openness — the first filtering questions for most roles.
**Credibility signals in 20s? Partial.** The hero photo, three “Top 5” badges, and the sheer polish suggest competence. But the proof (Syntex internship, NUST degree, Top 5 *of 36*) lives only on About, and the hero footer (“Now: interning and building OwaSolutions”) is easy to miss and says nothing about being open to roles.
**Can I_act? No.** No email, no CV button, LinkedIn absent from nav/footer/quick-links (`main.js:54,66`). A recruiter who likes what they see must go hunting — most won’t.

**Recruiter-specific weaknesses:** no `mailto:` anywhere a recruiter lands; “Contact” page is a GitHub link plus a hidden form; no downloadable CV despite the Stack page referencing one (“The complete list from my CV”, `src/stack.html:20`); every page opens with a multi-second preloader/intro on direct visits (internal navigations are exempt) — friction at the exact moment of first impression.

## Engineering-manager assessment

**Real engineering ability? Evidenced in the repos, barely evidenced on the site.** RoadSafe’s highlights (four-role RBAC, Row Level Security with zero policies so the anon key can’t read hashes, single-service Render deploy — `data.js:104-110`) and MOJ’s audit logging/JWT (`data.js:130-136`) are exactly what a manager wants to read. The ATM project’s 30-test suite (`data.js:233-241`) and MovieRec’s `report.md` (technical report, `data.js:161`) are quality signals almost no junior portfolio has.
**Architectural thinking? Asserted, not shown.** There are file-tree blocks (`main.js:1259`) but no architecture diagrams, no decision rationale, no “challenge → tradeoff” narrative on any project. Detail pages are Overview / What it does / Technology / Structure (`main.js:1256-1259`) — a feature list, not an engineering story.
**Explainability? Risky.** “My contribution” is never stated per project. For team-built work (OwaFind “team of four”, `src/now.html:9`) an interviewer cannot tell what *you* built. Unstated contribution + unverifiable stack claims (Ask the Archive) is where interviews go wrong.
**Production orientation? Claimed in places** (“deployed as a single Render service”, `data.js:103`) **but only 2 of 15 projects link a live site** (`data.js:206,222`), and neither is a flagship.

## Design & UX assessment

**Strengths.** A real identity: Inter Tight display type with Newsreader italic accents, cobalt (`--cobalt #0039e6`, `style.css:14`) on white, editorial rules and labels, real photography, and set-piece moments (tile-assembling portrait hero, 3D project stages, scroll-pinned showcase). This does not read as an AI-template portfolio; the type pairing and restraint of the palette are genuinely premium-adjacent.

**Weaknesses.**
- **System discipline:** 130 `font-size` declarations (~35 distinct sizes, including fractional 10.5/12.5/14.5px) in `style.css`; the `--t-hero`…`--t-m` type tokens (`style.css:26-29`) are used only ~4 times; there is **no spacing scale and no radius tokens** (radius literals run 2px→220px); 47 `@media` queries use breakpoints at 420/560/600/640/760/860/900/1024 with no token scale; three parallel card systems (`.ata` showcase, grid `.card`, `.cover` art) and three button styles (`.btn`, `.jh-btns a`, `.ata-btn`); decorative `.rtp-*` font variables (Archivo Black, Anton, Titan One…) are defined but those fonts are never loaded, so components silently fall back. It looks designed page-by-page, not systematised — an international hiring manager comparing against Linear/Vercel-grade portfolios will notice.
- **Motion budget:** preloader + intro waves shader + sticker board, tile-build hero, orbiting stack, scroll-pinned cards, marquee, scramble text, page curtains, custom 92px cursor, bell-curve transition. The CSS alone declares 48 `@keyframes`, 61 `animation`, and 52 `transition` rules across ~1,160 lines. Individually delightful; collectively they tax first paint, mobile GPUs, and recruiter patience. The preloader script alone is 49.7 KB (`assets/js/preloader.js`) loaded on every page.
- **Glass + gradients:** glass navigation (`ju-glass`, 2 `backdrop-filter` uses) and 24 gradient rules are tasteful here, but they pull toward “creative portfolio” and away from “engineering candidate” for conservative corporate recruiters — a positioning tradeoff, not a defect.
- **Navigation:** structure is good (skip link, aria-current, dropdown panels, mobile menu — `main.js:37-63`), but the highest-value targets (CV, email, LinkedIn) are absent; quick-links panel offers only GitHub + Contact. The Work dropdown lists all 15 projects — choice overload for a 20-second scan.
- **Mobile:** generally solid (fluid type, tested no horizontal overflow), but the orbit/stack section and pinned showcase are the heaviest experiences on the weakest devices — precisely phones, where many recruiters first open links from LinkedIn.

## Technical implementation assessment

A hand-rolled vanilla-JS multi-page build (`build.py` generates 8 pages from `src/*.html` + shared JS/CSS; `vercel.json` = `{ "cleanUrls": false }`). No framework, no bundler, no minification. Strengths: semantic landmarks, skip-link, `aria-current`, focus-visible rings, a global reduced-motion toggle wired through `juMotionOn` (25 references in `main.js`), lazy-loaded cover images, `fetchpriority` on the hero photo, dimensions on key images to prevent layout shift.
Weaknesses: ~262 KB classic JS (data 23 + art 23 + logos 9 + stack 54 + preloader 50 + main 96 + hero-build 6 KB) + 86 KB CSS unminified on every page; home additionally loads three.js from jsDelivr for the 3D stages (the module is ~1.2 MB raw; no preload/preconnect to the CDN and no SRI hash, though a network failure degrades gracefully to an empty stage since each module is an isolated script tag); Google Fonts requests Inter Tight variable 200–900 + Newsreader + JetBrains Mono (render-blocking, no `font-display` tuning beyond the API default); `stack.js` has zero reduced-motion references; permanent `will-change: transform` on every card cover (`style.css:327`) and hero-build calling `getBoundingClientRect()` on every pointermove add mobile jank risk; multiple full-screen shader/canvas effects run on scroll. The 3D modules degrade correctly (WebGL failure → empty stage, reduced motion → static frame), which is good practice worth keeping. Deployment hygiene is the weak spot: no `.gitignore`/`.vercelignore` at the root, so deploying the folder as-is would upload `node_modules/`, `react-pressure/`, `react-shadcn/`, and `tools/` (~5,000 files) plus images nothing references (`expo.jpg`, `presenting.jpg`, `daylight-*.webp`); `vercel.json` sets no cache or security headers. One low-probability trap: if `preloader.js` throws early, the intro overlay can leave content covered — the reduced-motion and no-JS paths are safe.

## Project-by-project analysis

*All 15 projects are in `assets/js/data.js`. “Live” = `links.live` present. Every screenshot slot is empty (`assets/img/projects/` has no files), so all covers are illustrations (`main.js:90-95`).*

| # | Project | Verdict |
|---|---|---|
| 1 | **OwaFIND** (`data.js:37-61`) | **Keep as flagship — rewrite.** NAMFISA Top 5 is your strongest external proof (with a real LinkedIn announcement link, `data.js:56`), but the detail page is file-structure archaeology. Needs: problem (unclaimed entitlements), what the product does, architecture, your role in the team of four, screenshots/demo. Fix the overview/note contradiction. |
| 2 | **Ask the Archive** (`data.js:63-80`) | **Keep — verify or trim claims.** Hackathon Top 5 is real. But home card asserts Next.js/FastAPI/PostgreSQL/Ollama (`main.js:169`) while the detail page says the stack “could not be verified” (`data.js:77`). Publish the actual architecture (RAG pipeline, citations, “I don’t know” behaviour from `now.html:10`) or remove the unverified stack. |
| 3 | **RoadSafe Namibia** (`data.js:82-116`) | **Feature prominently — likely your best engineering evidence.** RBAC ×4 roles, RLS hardening, JWT/bcrypt, transactional email, one-service deploy. Deploy it (render.yaml exists) and link the live demo; add an architecture diagram. |
| 4 | **MOJ Case Tracking** (`data.js:118-141`) | **Feature — deploy + screenshot.** Audit logging, case numbering, dashboard stats: manager-relevant. Currently demo-repo only. |
| 5 | **MovieRec** (`data.js:143-165`) | **Keep.** Real algorithm (item-based CF, Pearson), technical report, modular code. The Streamlit app could be linked/deployed cheaply. |
| 6 | **OM’KUMOH Consulting Engineers** (`data.js:167-183`) | **Keep, verify.** Client-work credibility is valuable; page currently restates the repo description. Add live link + role (solo build? team?). |
| 7 | **Syntex Technologies site** (`data.js:185-207`) | **Feature as experience evidence.** Has a live URL and strong a11y/code-splitting story — and it corroborates the internship. Link it from About’s Experience entry. |
| 8 | **Portfolio, v1** (`data.js:209-223`) | **Remove from project list.** Listing your previous portfolio as a project signals filler; every strong portfolio removes it. |
| 9 | **Namibian Express Bank ATM** (`data.js:225-245`) | **Keep.** 30 tests, stdlib-only Python, clean layering — rare, credible quality evidence for a junior. |
| 10 | **RoadSafe Namibia (MySQL)** (`data.js:247-260`) | **Merge into #3 as “v1”.** Two entries for one project dilutes; the evolution note already tells the story better consolidated. |
| 11 | **Queue Management System** (`data.js:262-276`) | **Demote to archive.** Own note: “README is the default Lovable template” (`data.js:273`). |
| 12 | **STEM Mate Namibia** (`data.js:278-292`) | **Demote or finish.** Docs (PRODUCT/DESIGN/ACCESSIBILITY_EVIDENCE) are a plus; default-Vite README is not. |
| 13 | **ARI711S — AI Assignment 1** (`data.js:294-307`) | **Remove from main list.** Coursework; keep on GitHub, not in a hiring portfolio. |
| 14 | **LLM from Scratch** (`data.js:309-323`) | **Remove until there is code.** Repo “contains only its README” (`data.js:320`). |
| 15 | **Cosmic Animation** (`data.js:325-338`) | **Keep in creative/archive.** Charming, zero-dep; fine as a tail item, not evidence of engineering depth. |

Plus a 15-repo bare “archive” index (`data.js:342-358`) including unexplained `syntex303`/`syntex101` — reads as a repo dump; it weakens the curation signal.

**Standard structure for each featured project** (detail page today has Overview/What it does/Technology/Structure): one-sentence value prop → problem → solution → **my contribution** → stack → **2–3 key engineering decisions/challenges** → screenshots → live demo → repo. Add “My contribution” and “Decisions & challenges” sections; stop publishing the apologetic `note` field as-is — either verify the facts or don’t feature the project.

## Professional positioning assessment

Current headline (“Software developer” + generic lead) undersells a genuinely differentiated profile: enterprise-infrastructure internship exposure (City of Windhoek, Home Affairs eBMS, GIPF support; a 37-page feasibility study — `src/about.html:28`), V&V engineering with a standards-based test plan and 74 test cases (`about.html:31`), founding a FinTech-Square-finalist venture, and an 11-person team PM role (`about.html:40`). That is a *capable emerging engineer with enterprise exposure and product initiative* — the positioning you asked for — but the site states almost none of it where decisions happen (hero, nav, footer).
Risks to fix in copy: “Founder & CEO” + “Founder, OwaSolutions” + intern simultaneously, with no team-size/scale context, can read inflated; the About intro is strong, so promote its first two sentences’ substance (NUST CS + Syntex intern + full-stack with RBAC/audit) into the hero sub-line. Add one explicit availability line (“Open to junior software engineer / internship roles · Windhoek, remote-friendly”) once true. Do not claim “senior” anything — the honest frame (final-year student + intern + founder + shipped systems) is stronger than inflation.

## SEO, accessibility & performance findings

**SEO.** Unique titles/descriptions per page (good, `build.py` PAGES). Missing: `robots.txt`, `sitemap.xml`, canonical URLs, `og:image`/`og:url`/`og:type`, Twitter cards, JSON-LD (`Person`/`ProfilePage`), and `cleanUrls` is off so `.html` URLs invite duplicate indexing. Deeper issue: `project.html` is an empty shell in served HTML (generic title "Project — Josua Uuyuni", zero `<h1>`; real content injected by JS, `assets/js/main.js:1238,1244`), so non-JS crawlers see a blank page and all 15 case studies share one shell URL. Heading hierarchy also skips h1→h3 on About (`src/about.html:4` → `:19`) and Now (`src/now.html:4` → `:8`). LinkedIn/Twitter shares of your site will render without an image — nav cards matter for recruiter sharing.
**Accessibility.** Baseline is above average: skip link, landmarks with labels, `aria-current`, focus-visible rings, decorative SVGs `aria-hidden`, a working global motion toggle, reduced-motion handling in hero/3D/intro. Failures/gaps: `--mute #8a8a90` on white = **3.43:1** (fails AA 4.5:1 for the small meta/label/caption text it styles everywhere); `--paper`-on-gradient hero uses similar muted tones (≈3.2:1); nav year stamps `#6b7686` at 11px ≈ 4.1:1 also fail AA for normal text; the contact input's only idle boundary (`--line`, 1.2:1) sits below the 3:1 non-text threshold (WCAG 1.4.11); `stack.js` ignores reduced motion; clickable project cards are a `<div class="cover">` inside links with redundant nested anchors in grid cards (`main.js:101-104` — three links to the same target per card, tab-stop noise); filter chips are real `<button>`s with `aria-pressed` (good) though only 38px tall — below the 44px touch-target guideline; focus outlines are inconsistent (2px cobalt globally vs 3px amber `#f2b134` in `.jh` vs 3px orange `#f2622e` on `.ata-btn`); the showcase pin/scroll experience has no keyboard equivalent story.
**Performance.** Payload per page ≈ 348 KB unminified JS+CSS before three.js/Google Fonts (home). No minification, concatenation, or code-splitting in `build.py`; the 50 KB preloader ships to every page for an intro most recruiters shouldn’t have to sit through; hero JPEG is 396 KB at 1000×1250 (fine dimensions, could be WebP ~150 KB). Multiple rAF/canvas/scroll effects compete on mobile. This is the “looks premium, loads like a demo” trap — measurable and fixable without redesign.

## Critical weaknesses (ranked)

1. **Uncontactable + no CV** — empty `email`/`linkedin`/`cv` (`data.js:19-21`) → GitHub-only contact page, hidden form (`main.js:1267`), no CV anywhere. This alone costs interviews.
2. **Flagship evidence contradiction** — OwaFIND detail admits title-only README (`data.js:51`); Ask the Archive home stack vs detail “could not be verified” (`main.js:169` vs `data.js:77`). Interviewers find this.
3. **No live demos, no screenshots** — 2/15 projects live; `assets/img/projects/` empty. Illustrations are being asked to do evidence’s job.
4. **List dilution** — README-only, coursework, default-template, duplicate-iteration, and previous-portfolio entries sit beside your best work at equal weight (15 projects + 15-repo archive index).
5. **Undiscoverable** — no robots/sitemap/canonical/OG image/schema; `.html` URLs.
6. **Slow first impression** — preloader + 348 KB unminified payload + CDN three.js; fonts render-blocking.
7. **Contrast failure** — `--mute` 3.43:1 across meta text sitewide.
8. **Experience buried** — Syntex/NUST/Top-5-of-36 proof exists (`about.html:10-11,19,28,38`) but nowhere near the hero/nav/footer where 20-second decisions happen.

## Competitive advantages (protect these)

- **External validation with links:** NAMFISA Top 5 (LinkedIn announcement + event links, `data.js:52-58`), Document House Top 5 — rare for a student portfolio, and *verifiable*.
- **Enterprise exposure most juniors lack:** named government-environment infrastructure work and a 37-page feasibility study (`about.html:28`); a live employer site (`data.js:206`).
- **Engineering-quality artefacts already exist:** 30-test Python suite, MovieRec technical report, ISO/IEC/IEEE 29119-2 test plan with 74 cases, STEM Mate accessibility evidence doc. The portfolio just doesn’t surface them.
- **Integrity:** no invented metrics, users, or testimonials; data notes honestly flag thin sources (`data.js:3-5`). Keep the honesty — apply it by *curating harder*, not by apologising on-page.
- **Craft:** the site itself demonstrates frontend engineering (custom 3D stages, motion system, a11y baseline) — once payload/intro friction is trimmed.

## Prioritised roadmap

| Pri | Change | Why | Files | Complexity |
|---|---|---|---|---|
| **P0** | Fill `SITE.email`, `SITE.linkedin`, `SITE.cv`; add CV PDF (`assets/cv.pdf`) + CV/email links in nav quick-panel, hero, footer, contact channels | Recruiters can actually act; single biggest conversion fix | `data.js:18-21`, `main.js:54,66,1264`, `src/contact.html` | XS (hours, incl. exporting CV) |
| **P0** | Deploy flagship demos (RoadSafe Render, MOJ) + add `live:` URLs; capture real screenshots into `assets/img/projects/<slug>.png` for top 4–6 | Evidence over illustration; flagships become verifiable in 60 seconds | `data.js` links/image fields, `assets/img/projects/` | S–M (deploys mostly configured) |
| **P0** | Reconcile flagship copy to one source of truth: remove/replace unverified home-card stack claims; rewrite OwaFIND + Ask the Archive detail from real product/architecture; add “My contribution” + “Decisions & challenges” sections to detail template | Removes the contradiction interviewers find; makes depth discussable | `data.js:48-77`, `main.js:160-176` (HOME_CARDS), `main.js:1256-1259` | S |
| **P0** | Curate the list: remove Portfolio v1, LLM-from-scratch (README-only), ARI711S coursework; merge RoadSafe MySQL into main entry; demote queue/STEM-Mate/archive-index | 15 equal-weight entries dilute the 5 strong ones | `data.js:209-358` | XS |
| **P1** | Surface proof on home: availability line + Experience strip (Syntex intern · NUST ’27 · Top 5/36) under hero; link Syntex live site from About experience | 20-second scan gets the real story | `src/home.html`, `src/about.html:28` | XS–S |
| **P1** | SEO bundle: `robots.txt`, `sitemap.xml` (generate in `build.py`), canonical, `og:image` (1200×630 from hero photo), Twitter card, JSON-LD Person; prerender project pages (or accept JS-only indexing); add `.gitignore`/`.vercelignore` + cache/security headers | Discoverable + link-friendly when recruiters share you; stops deploying ~5,000 stray files | `build.py:24-41`, new `robots.txt`/`sitemap.xml`, `vercel.json` | S |
| **P1** | Fix `--mute` contrast (darken to ≥4.5:1, e.g. toward `#6d6d72` ≈ 5:1) for small text; keep audits | WCAG AA pass; readability for hiring managers on phones | `style.css:11` + usages | XS |
| **P1** | Trim first-load: minify/concatenate JS+CSS in `build.py` (no new deps needed), lazy-load preloader/intro assets, consider serving three.js only when showcase approaches viewport | Feels instant; Core Web Vitals | `build.py:43-52` | S–M |
| **P2** | Unify card/button systems + tighten type scale (kill the 130-declaration sprawl; add spacing/radius tokens; standardise breakpoints, focus rings, and 44px+ touch targets; load or delete the `.rtp-*` fonts) | Premium consistency vs page-by-page design | `style.css` | M |
| **P2** | Add real architecture diagrams (simple SVG) + test/CI badges (from real repos only) to RoadSafe/MOJ/OwaFIND details | Manager-level credibility | `data.js` (new fields), `main.js:1259` template | M |
| **P2** | Returning-visitor fast path: skip/shorten preloader for direct external landings after first session view | Recruiters from LinkedIn get content, not a showreel | `build.py` BOOT script, `preloader.js` | S |
| **P3** | GitHub profile README with pinned repos mirroring the curated featured list; per-project GIF/video walkthroughs; case-study long-form for RoadSafe | Depth for technical interviewers who click through | external, `data.js` links | M |

## Recommended portfolio structure

Home (20-second scan): hero with identity + availability + CV/email buttons → proof strip (Syntex intern · NUST ’27 · NAMFISA Top 5/36) → 4 flagships with live demos + screenshots (OwaFIND, RoadSafe, Ask the Archive, MOJ) → experience snapshot (3 lines + About link) → selected additional work (MovieRec, ATM, Syntex site, OM’KUMOH) → contact block (email, LinkedIn, CV, GitHub).
Projects: curated 8–10 (not 15 + archive dump), each with the standard structure above.
About: keep current content (it’s the strongest page editorially) + employer links + CV download.
Contact: email, LinkedIn, CV, GitHub, form — all visible without hunting.
Remove from main navigation emphasis: “Now” is charming but should not outrank Contact/CV for a job-seeking portfolio.

## Final hiring recommendation

**If I were applying for a Software Developer / Junior Software Engineer position today, would this portfolio convince me to interview you?**

**Not yet — but close, and for fixable reasons.** On design and raw substance, yes: within 20 seconds you look like one of the stronger emerging candidates, and a technical interviewer who digs into RoadSafe/MOJ/ATM would find real engineering. Where I would hesitate — and where a recruiter would quietly drop you — is verification and conversion: I cannot email you, download your CV, or see your flagship product running; the flagship’s own words admit its README is title-only while the home card claims a stack the detail page disowns; and half the project list is README-only, coursework, or duplicates, which makes the strong work harder to trust at a glance.

**Exactly what must change, in order:** (1) make yourself contactable and give me your CV (fill the three empty `SITE` fields — an afternoon’s work); (2) put live demos and real screenshots behind your top four projects; (3) make OwaFIND and Ask the Archive tell one verified story each, with your personal contribution and two engineering decisions; (4) cut the project list to the eight that prove engineering ability; (5) add the SEO bundle (robots/sitemap/canonical/OG image/schema) and fix the `--mute` contrast + trim the intro/payload so the first impression is as fast as it is impressive.

Do those five things and this becomes a portfolio I would shortlist without hesitation — because then it stops *describing* a software developer and starts *proving* one, which is the entire game at this level.

---

## Remediation log — 15 December 2026 (post-audit fixes)

Implemented via two multi-agent workflows plus inline fixes; verified by rebuild, `node --check`, independent contrast recomputation, and Playwright browser suites (21/21 and 13/13 assertions, zero console errors). Invented-claim check by completeness critic: **none found**.

| Item | Status | Notes |
|---|---|---|
| LinkedIn wired (`SITE.linkedin`, nav/footer/contact/mobile) | DONE | `assets/js/data.js:20` |
| CV PDF generated + wired (`assets/cv.pdf`, `SITE.cv`) | DONE | 1 page, facts from About only; Résumé links render site-wide |
| Email | NEEDS-OWNER | UI fully conditional; set `SITE.email` in `data.js:19` when ready |
| Ask-the-Archive unverified stack removed (home card + detail) | DONE | `stack: []`; detail hides empty Technology table |
| OwaFIND copy made evidence-honest | DONE | Overview states README limitation; claims match structure |
| "Decisions & challenges" section | DONE | RoadSafe (RLS, single-service), MOJ (audit logging), ATM (stdlib/layering) |
| "My contribution" section | DONE | OwaFIND (team lead, from About), RoadSafe (3 iterations), MOJ (full build) |
| Architecture diagrams | DONE | `arch` data + flex-box renderer (RoadSafe, MOJ) |
| Curation: deleted tic-tac-toe / LLM-from-scratch / duplicate RoadSafe / Portfolio v1; demoted queue, STEM Mate, cosmic; ATM featured | DONE | 11 entries remain (8 featured) — count corrected in Round 2 log below |
| Archive repo-dump removed (page, renderer, `window.ARCHIVE`) | DONE | Repos still exist on GitHub |
| Hero proof strip + availability line | DONE | Syntex · NUST · Top 5/36; "Open to: … roles · Windhoek, remote-friendly" |
| Syntex live link from About | DONE | Experience entry |
| Real screenshot: Syntex cover (`assets/img/projects/syntex-site.png`) | DONE | Live capture; other projects still illustrated |
| Work dropdown removed from navbar (plain link) | DONE | Desktop + mobile; Stack dropdown kept |
| SEO bundle: canonical, OG/Twitter complete, `og-image.svg`, JSON-LD (home), `robots.txt`, `sitemap.xml` | DONE | Generated by `build.py`; domain `https://josua.dev` assumed — change in `build.py` if deploying elsewhere |
| Contrast: `--mute` 5.15:1, nav stamps 5.48:1, input border 4.51:1 | DONE | WCAG AA pass, independently recomputed |
| Focus rings standardised (2px cobalt); chips 44px | DONE | Amber/orange focus colours removed |
| Payload: comment-safe minification (`assets/js/min/`, `assets/css/min/`) + `defer`, font axis dedup, jsDelivr preconnect (home), BOOT external-landing fast-path | DONE | Modest byte savings (~5–8%); three.js still loads on home (speculative 1.2 MB module, graceful-degrade intact) |
| `vercel.json` cache/security headers; `.gitignore`; `.vercelignore` | DONE | Includes stray `tunnel-fix-verify*.test.js` |
| Spacing/radius tokens added; `overflow-x: clip` safeguard; permanent `will-change` removed | DONE (partial depth) | Full token migration of 130 font-size declarations deliberately not forced — visual parity kept |
| `.rtp-*` fonts | PARTIAL | Variables are referenced (preloader) so kept; fonts themselves still not loaded (fallback stack renders) — load via Google Fonts or accept |
| Live demos (RoadSafe/MOJ/Ask-the-Archive) + screenshots | NEEDS-OWNER | `render.yaml` exists for RoadSafe; deploy, add `live:` URLs, capture PNGs |
| Prerendered `project.html` (SEO shell) | NOT DONE | Still JS-rendered; deliberate tradeoff — prerendering 10 detail pages is a larger build change |
| GitHub profile README | NEEDS-OWNER | External; draftable from verified facts on request |

**Re-score estimate after remediation:** ~72–76 / 100 (contact +2.5 once email set, project quality +3 with live demos/screenshots pending, technical credibility +2.5 with diagrams/contribution, SEO +3, performance/accessibility +3.5). The remaining distance to 85+ is almost entirely owner actions: email, deploys, screenshots, profile README. Nothing further in code blocks shortlisting for Namibia-based roles; competitive international roles still want the live demos.

---

## Round 2 remediation log (2026-12-15)

Implemented from the Round-2 improvement spec. Verified by `python build.py` + a 28-check Playwright suite (ALL PASS) run twice (before and after the screenshot rebuild).

| Item | Status | Evidence / notes |
|---|---|---|
| Prerendered case-study pages (`<slug>.html` ×11) | DONE | Real static HTML: unique title/description/H1, Article JSON-LD, next-project links; `project.html?p=` shell redirects; sitemap lists 19 URLs. Pure-Python parser in `build.py` reads `window.PROJECTS` (string-aware); build warns + skips unparseable objects |
| Per-project OG images from real screenshots | DONE | `og:image` = screenshot PNG on all slug pages; responsive `<picture>` (WebP 1024/640 generated by build, `srcset`/`sizes`, lazy) |
| Hashed assets + immutable caching | DONE | `<name>.<sha256-8>.min.js/css`; stale hashes pruned; `vercel.json` 1-year immutable pattern precedes general 1-day rule |
| Lazy three.js | DONE | Dynamic `import()` from main.js only when a `[data-*-3d]` host nears viewport (200px margin) or after 4s; skipped in SPA preview. Zero three.js requests before scroll (browser-verified) |
| `.rtp-*` decorative fonts | DONE | Repointed to already-loaded families (Inter Tight / Newsreader / JetBrains Mono); nothing extra fetched |
| Type-scale + radius tokens | DONE | `--t-2xs…--t-body` (11–17px) and `--r-sm/lg` applied site-wide with value-identical swaps (zero visual change). Fractional/clamp sizes deliberately untouched |
| Button system unification | DONE | Shared motion contract (`.btn`, `.jh-btns a`, `.ata-btn`: same transitions + `:active` press). Layouts intentionally remain distinct per context |
| Contact one-click (structure) | DONE (value: NEEDS-OWNER) | Hero CV button (live now); hero Email button, footer Documents column, copy-email button all wired conditionally — they appear automatically once `SITE.email` is set in `assets/js/data.js` (currently `""`) |
| Email value set by owner | DONE | `SITE.email` set 2026-12-15; browser-verified: hero Email button, header link, contact copy-email (real clipboard copy) and mailto form all live, zero page errors |
| Above-the-fold story + proof strip | DONE | New lead sentence (Syntex intern · testing/access-control/deployment), availability span, proof strip, "Experience snapshot" section (4 linked cards → About) |
| Case-study content (contribution + decisions) | DONE | All flagships carry `contribution` + 2 `decisions` derived only from existing verified fields; sections: Overview → Recognition → What it does → My contribution → Decisions → Architecture → Technology → Structure |
| Real screenshots: top 4 flagships | DONE | Captured locally at 1280×800 from the actual apps: OwaFIND (local Vite, synthetic-workspace disclosure visible), Ask the Archive (Next.js sign-in), RoadSafe (landing hero; frontend-only — backend needs PostgreSQL), MOJ dashboard (logged in with its own seeded admin; stats shown are the app's seed demo data, not real-world metrics). ATM is a CLI → skipped (no GUI) |
| Analytics hooks | PARTIAL (by design) | `ju:track` events (github/email/linkedin/cv_download/live_demo/email_copied) + optional beacon to `window.__ANALYTICS_ENDPOINT` if the owner configures one. No third-party script, no default endpoint |
| CI | DONE (not yet run) | `.github/workflows/ci.yml`: build, `node --check`, artefact/hash/backslash asserts, internal-link check. Runs on push/PR once the repo is pushed |
| GitHub profile README | DONE (publish: NEEDS-OWNER) | Written from verified facts to `C:\Users\joshu\Downloads\Josua-dev\README.md`; owner commits it to the `Josua-dev` repo |
| Live demos (RoadSafe/MOJ/Ask deploys) | NEEDS-OWNER | RoadSafe needs PostgreSQL hosting (`render.yaml` exists); MOJ/Ask need deploy + `links.live` URLs added in data.js |

**Re-score estimate after Round 2:** ~80–84 / 100. Remaining gap is owner-only: email value (+contact), live deploy URLs (+project quality), own CV file, publishing the profile README, pushing so CI runs. No invented metrics, users, or testimonials were added at any point; every number on the site traces to a repository, the About page, or the apps' own seed/demo data (labelled as such in-product).
