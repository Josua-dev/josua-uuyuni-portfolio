"""Builds the multi-page site from src/ (python build.py) and optionally a
single-file preview (python build.py preview.html)."""
import base64, hashlib, json, os, re, sys
from html import escape as _e
ROOT = os.path.dirname(os.path.abspath(__file__))
PAGES = [
  ("home", "index.html", "Josua Uuyuni — Software developer", "Portfolio of Josua Uuyuni, software developer in Windhoek, Namibia, building full-stack platforms, machine learning projects and interfaces."),
  ("projects", "projects.html", "Projects — Josua Uuyuni", "All public projects by Josua Uuyuni, filterable by category."),
  ("project", "project.html", "Project — Josua Uuyuni", "Project case study by Josua Uuyuni."),
  ("stack", "stack.html", "Stack & skills — Josua Uuyuni", "Languages, frameworks, platforms and AI tools Josua Uuyuni builds with — an orbiting showcase of the stack."),
  ("about", "about.html", "About — Josua Uuyuni", "Background, experience and technical interests of Josua Uuyuni."),
  ("now", "now.html", "Now — Josua Uuyuni", "What Josua Uuyuni is working on, learning and experimenting with right now."),
  ("contact", "contact.html", "Contact — Josua Uuyuni", "Get in touch with Josua Uuyuni, software developer in Windhoek, Namibia."),
  ("notfound", "404.html", "Not found — Josua Uuyuni", "Page not found."),
]
FAV = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230b0b0c'/%3E%3Ctext x='50%25' y='56%25' text-anchor='middle' dominant-baseline='middle' font-family='Arial,Helvetica' font-weight='700' font-size='34' fill='%23fff'%3EJ%3C/text%3E%3Ccircle cx='47' cy='44' r='4' fill='%230039e6'/%3E%3C/svg%3E"
# Runs before first paint: the intro replays on every load/refresh; an internal
# navigation (jsu-nav) gets the arrival curtain instead. A first-ever landing
# from an external referrer (e.g. a LinkedIn profile link) skips the intro so
# the visitor lands on the content instantly; direct loads and refreshes have
# no referrer and keep the intro.
BOOT = """<script>(function(){try{var d=document.documentElement,s=sessionStorage,r=matchMedia('(prefers-reduced-motion: reduce)').matches,m=false;
try{m=localStorage.getItem('ju-motion')==='off'}catch(e){}
if(m)d.dataset.juMotion='off';
var ext=false;try{if(document.referrer)ext=new URL(document.referrer).origin!==location.origin}catch(e){}
if(!r&&!m&&s.getItem('jsu-nav'))d.classList.add('arriving');
else if(!r&&!m&&!ext)d.classList.add('intro-active');
s.removeItem('jsu-nav');}catch(e){}})();</script>"""
def head(title, desc, css, out=None, key=None, og_image=None, og_type="website", jsonld=None):
    # Canonical URL from the output filename; preview (no out) uses the root.
    canon = "https://josua.dev/" + out if out else "https://josua.dev/"
    # Home page only: preconnect the module CDN so the three.js chunks start
    # fetching earlier, and ship the ProfilePage JSON-LD (runtime facts only).
    extra = ""
    if key == "home":
        extra += '\n<link rel="preconnect" href="https://cdn.jsdelivr.net">'
        person = {
            "@context": "https://schema.org",
            "@type": "ProfilePage",
            "mainEntity": {
                "@type": "Person",
                "name": "Josua Uuyuni",
                "jobTitle": "Software Developer",
                "url": "https://josua.dev/",
                "sameAs": ["https://github.com/Josua-dev", "https://www.linkedin.com/in/josuauuyuni"],
                "address": {"@type": "PostalAddress", "addressLocality": "Windhoek", "addressCountry": "NA"},
                "alumniOf": {"@type": "CollegeOrUniversity", "name": "Namibia University of Science and Technology"},
            },
        }
        extra += f'\n<script type="application/ld+json">\n{json.dumps(person, indent=2)}\n</script>'
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#ffffff">
<link rel="canonical" href="{canon}">
<meta property="og:title" content="{_e(title, quote=True)}">
<meta property="og:description" content="{_e(desc, quote=True)}">
<meta property="og:type" content="{og_type}">
<meta property="og:url" content="{canon}">
<meta property="og:site_name" content="Josua Uuyuni">
<meta property="og:locale" content="en_US">
<meta property="og:image" content="{og_image or 'https://josua.dev/og-image.svg'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{_e(title, quote=True)}">
<meta name="twitter:description" content="{_e(desc, quote=True)}">
<meta name="twitter:image" content="{og_image or 'https://josua.dev/og-image.svg'}">{jsonld or ''}
<link rel="icon" href="{FAV}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>{extra}
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@200..900&family=JetBrains+Mono:wght@400&family=Newsreader:ital,opsz,wght@0,6..72,400;1,6..72,400&display=swap" rel="stylesheet">
{BOOT}
{css}
</head>"""
r = lambda p: open(os.path.join(ROOT, p), encoding="utf-8").read()
JS = ["assets/js/data.js", "assets/js/art.js", "assets/js/logos.js", "assets/js/stack.js", "assets/js/preloader.js", "assets/js/main.js", "assets/js/hero-build.js"]
# 3D card stages (home only): main.js renders [data-*-3d] hosts into #work and
# these modules mount a three.js scene into each. Self-guarding, CDN-imported three.
MODULES = ["assets/js/archive3d.js", "assets/js/road3d.js", "assets/js/find3d.js", "assets/js/case3d.js", "assets/js/owa3d.js"]

# ---------------------------------------------------------------- minifier
# Safe one-pass minifier: strips /* */ and // comments only outside string
# literals, collapses runs of 3+ newlines to one blank line, and trims
# trailing whitespace per line. Nothing inside '', "", `` or /regex/ is
# touched except ${ } nesting inside template literals, which is tracked so
# comments there are still stripped without disturbing the literal text.
_IDENT = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_$"
_KW_DIV = set(("return throw typeof instanceof in of void delete new case do else yield await".split()))

def _min(src, css=False):
    out, stack, i, n = [], [], 0, len(src)
    state = "code"  # code | tpl (template-text) | str | regex
    quote = ""
    last = ""  # last emitted non-space char (code context only)
    def regex_ok():
        if not last:
            return True
        if last[-1] in _IDENT:
            j = len(last) - 1
            while j >= 0 and last[j] in _IDENT:
                j -= 1
            return last[j + 1:] in _KW_DIV
        return last[-1] not in ")]}"
    src = src.replace("﻿", "")
    while i < n:
        c = src[i]
        if state == "str":
            out.append(c)
            if c == "\\" and i + 1 < n:
                out.append(src[i + 1]); i += 2; continue
            if c == quote:
                state = "code"; last = out[-1][-1]
            i += 1; continue
        if state == "regex":
            out.append(c)
            if c == "\\" and i + 1 < n:
                out.append(src[i + 1]); i += 2; continue
            if c == "[":
                while i + 1 < n:  # character class: / inside is literal
                    c2 = src[i + 1]; out.append(c2); i += 1
                    if c2 == "\\" and i + 1 < n:
                        out.append(src[i + 1]); i += 1; continue
                    if c2 == "]":
                        break
            elif c == "/":
                state = "code"; last = "/"
                i += 1
                while i < n and src[i] in "gimsuy":  # flags
                    out.append(src[i]); i += 1
                continue
            i += 1; continue
        if state == "tpl":
            if c == "\\" and i + 1 < n:
                out.append(c); out.append(src[i + 1]); i += 2; continue
            if c == "`":
                out.append(c); i += 1
                if stack and stack[-1] == "tpl":
                    stack.pop(); state = "code"; last = "`"
                else:
                    state = "code"; last = "`"
                continue
            if c == "$" and i + 1 < n and src[i + 1] == "{":
                out.append("${"); i += 2
                stack.append("tpl"); stack.append("{"); state = "code"; last = "{"
                continue
            out.append(c); i += 1; continue
        # code state
        if c in "'\"":
            state, quote = "str", c; out.append(c); i += 1; continue
        if c == "`" and not css:
            state = "tpl"; out.append(c); i += 1; continue
        if c == "/" and src.startswith("/*", i):
            end = src.find("*/", i + 2)
            i = n if end < 0 else end + 2
            out.append(" ")
            continue
        if c == "/" and not css and src.startswith("//", i):
            end = src.find("\n", i)
            i = n if end < 0 else end
            continue
        if c == "/" and not css and regex_ok():
            state = "regex"; out.append(c); i += 1; continue
        if c == "{" and stack and stack[-1] == "{":
            stack.append("{"); out.append(c); last += c; i += 1; continue
        if c == "}":
            if stack and stack[-1] == "{":
                stack.pop()
                if not stack or stack[-1] != "tpl":
                    state = "code"
                else:
                    stack.pop(); state = "tpl"
                    out.append(c); last = ""
                    i += 1; continue
            out.append(c); last += c; i += 1; continue
        out.append(c)
        if not c.isspace():
            last += c
        i += 1
    text = "".join(out)
    lines = [ln.rstrip() for ln in text.split("\n")]
    res, blank = [], 0
    for ln in lines:
        if ln == "":
            blank += 1
            if blank > 1:  # 3+ newlines -> one blank line (2 newlines kept)
                continue
        else:
            blank = 0
        res.append(ln)
    return "\n".join(res).strip()

def min_js(src):
    return _min(src)

def min_css(src):
    # CSS has no // comments, regex literals or template strings, so only
    # /* */ comments are stripped (same scanner, conservative mode).
    return _min(src, css=True)

def _sitemap(slugs=()):
    rows = "".join(
        f"  <url><loc>https://josua.dev/{out}</loc><lastmod>2026-12-15</lastmod></url>\n"
        for _, out, _, _ in PAGES)
    rows += "".join(
        f"  <url><loc>https://josua.dev/{s}.html</loc><lastmod>2026-12-15</lastmod><priority>0.8</priority></url>\n"
        for s in slugs)
    return ('<?xml version="1.0" encoding="UTF-8"?>\n'
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
            + rows + "</urlset>\n")

def _robots():
    return "User-agent: *\nAllow: /\nSitemap: https://josua.dev/sitemap.xml\n"

# Minified copies served by the built pages; preview still inlines originals.
# Filenames carry an 8-char content hash (<name>.<hash8>.min.js) so vercel.json
# can serve them with a year-long immutable cache; stale hashes are pruned.
def _write_min(p, fn):
    content = fn(r(p))
    h = hashlib.sha256(content.encode("utf-8")).hexdigest()[:8]
    stem = os.path.splitext(os.path.basename(p))[0]
    ext = os.path.splitext(p)[1]
    d = os.path.join(os.path.dirname(p), "min")
    mp = os.path.join(d, f"{stem}.{h}.min{ext}").replace("\\", "/")
    os.makedirs(os.path.join(ROOT, d), exist_ok=True)
    for old in os.listdir(os.path.join(ROOT, d)):
        if old.startswith(stem + ".") and old.endswith(".min" + ext) and old != os.path.basename(mp):
            os.remove(os.path.join(ROOT, d, old))
    open(os.path.join(ROOT, mp), "w", encoding="utf-8").write(content)
    return mp

JS_MIN = [_write_min(j, min_js) for j in JS]
CSS_MIN = _write_min("assets/css/style.css", min_css)
# 3D stage modules are dynamic-imported by main.js from this folder once the
# showcase nears the viewport, so copy them verbatim beside the minified
# classic scripts. Built pages no longer carry eager <script type=module>.
for _m in MODULES:
    open(os.path.join(ROOT, "assets/js/min", os.path.basename(_m)), "w", encoding="utf-8").write(r(_m))
# Verify each minified classic script parses (node --check); if node is
# unavailable, at least assert every minified file is non-empty.
try:
    import shutil, subprocess
    assert all(os.path.getsize(os.path.join(ROOT, mp)) > 0 for mp in JS_MIN + [CSS_MIN])
    if shutil.which("node"):
        for mp in JS_MIN:
            rc = subprocess.run(["node", "--check", os.path.join(ROOT, mp)], capture_output=True)
            assert rc.returncode == 0, f"node --check failed: {mp}\n{rc.stderr.decode('utf-8', 'replace')}"
except ImportError:
    pass

# ------------------------------------------------- project data + prerender
# build.py has no JS engine, so it reads window.PROJECTS from data.js with a
# small string-aware parser and prerenders one <slug>.html case study per
# project: real HTML, unique title/description/H1, per-project og:image.
# main.js stays the runtime source of truth (SPA preview renders in-page);
# on prerendered pages it no-ops the detail template (window.__PRERENDERED).

def _scan_string(s, i):
    q = s[i]; i += 1; n = len(s)
    while i < n:
        c = s[i]
        if c == "\\":
            i += 2; continue
        if c == q:
            return i + 1
        i += 1
    return n

def _skip_ws(s, i):
    n = len(s)
    while i < n:
        if s[i].isspace():
            i += 1; continue
        if s.startswith("//", i):
            j = s.find("\n", i); i = n if j < 0 else j + 1; continue
        if s.startswith("/*", i):
            j = s.find("*/", i + 2); i = n if j < 0 else j + 2; continue
        break
    return i

def _object_spans(s):
    spans = []
    i, n = 0, len(s)
    start = s.find("window.PROJECTS")
    if start < 0:
        return spans
    j = s.find("[", start)
    if j < 0:
        return spans
    i = j + 1
    depth = 1
    while i < n and depth > 0:
        c = s[i]
        if c in "\"'`":
            i = _scan_string(s, i); continue
        if s.startswith("//", i) or s.startswith("/*", i):
            i = _skip_ws(s, i); continue
        if c == "[":
            depth += 1
        elif c == "]":
            depth -= 1
            if depth == 0:
                break
        elif c == "{" and depth == 1:
            d, obj_start = 0, i
            while i < n:
                c2 = s[i]
                if c2 in "\"'`":
                    i = _scan_string(s, i); continue
                if s.startswith("//", i) or s.startswith("/*", i):
                    i = _skip_ws(s, i); continue
                if c2 == "{":
                    d += 1
                elif c2 == "}":
                    d -= 1
                    if d == 0:
                        spans.append(s[obj_start:i + 1]); i += 1; break
                i += 1
            continue
        i += 1
    return spans

def _unescape(t):
    return (t.replace("\\n", "\n").replace("\\t", "\t").replace('\\"', '"')
             .replace("\\'", "'").replace("\\/", "/").replace("\\\\", "\\"))

def _str_field(obj, name):
    m = re.search(r"(?<![\w$])" + re.escape(name) + r'\s*:\s*"((?:\\.|[^"\\])*)"', obj)
    return _unescape(m.group(1)) if m else None

def _array_text(obj, name):
    m = re.search(r"(?<![\w$])" + re.escape(name) + r"\s*:\s*\[", obj)
    if not m:
        return None
    i = m.end() - 1; d = 0; n = len(obj); start = i
    while i < n:
        c = obj[i]
        if c in "\"'`":
            i = _scan_string(obj, i); continue
        if c == "[":
            d += 1
        elif c == "]":
            d -= 1
            if d == 0:
                return obj[start:i + 1]
        i += 1
    return None

def _strings_in(text):
    return [_unescape(m.group(1)) for m in re.finditer(r'"((?:\\.|[^"\\])*)"', text)]

def _parse_projects():
    src = r("assets/js/data.js")
    cat_labels = {m[0]: m[1] for m in re.findall(r'id\s*:\s*"([^"]+)"\s*,\s*label\s*:\s*"([^"]+)"', src)}
    out = []
    for span in _object_spans(src):
        slug = _str_field(span, "slug"); title = _str_field(span, "title")
        if not slug or not title:
            print(f"warning: skipping unparseable project object: {span[:60]!r}", file=sys.stderr)
            continue
        repo_name = _str_field(span, "repo") or slug
        gm = re.search(r'(?<![\w$])repo\s*:\s*GH\("([^"]+)"\)', span)
        repo_url = f"https://github.com/Josua-dev/{gm.group(1)}" if gm else f"https://github.com/Josua-dev/{repo_name}"
        lm = re.search(r'(?<![\w$])live\s*:\s*"([^"]+)"', span)
        flat = _strings_in(_array_text(span, "stack") or "")
        stack = [[flat[i], flat[i + 1]] for i in range(0, len(flat) - 1, 2)]
        arch_text = _array_text(span, "arch") or ""
        arch = [_unescape(m) for m in re.findall(r'\bn\s*:\s*"((?:\\.|[^"\\])*)"', arch_text)]
        award = None
        a_str = _str_field(span, "award")
        if a_str:
            award = {"short": a_str, "title": a_str}
        else:
            m = re.search(r"(?<![\w$])award\s*:\s*\{", span)
            if m:
                i = m.end() - 1; d = 0; start = i; n = len(span)
                while i < n:
                    c = span[i]
                    if c in "\"'`":
                        i = _scan_string(span, i); continue
                    if c == "{":
                        d += 1
                    elif c == "}":
                        d -= 1
                        if d == 0:
                            break
                    i += 1
                blk = span[start:i + 1]
                award = {k: v for k, v in ((_k, _str_field(blk, _k)) for _k in ("short", "title", "detail", "link", "event")) if v}
        om = re.search(r"(?<![\w$])order\s*:\s*(\d+)", span)
        out.append({
            "slug": slug, "title": title, "repo": repo_name, "repoUrl": repo_url,
            "featured": bool(re.search(r"(?<![\w$])featured\s*:\s*true", span)),
            "order": int(om.group(1)) if om else 999,
            "year": _str_field(span, "year") or "", "language": _str_field(span, "language") or "",
            "summary": _str_field(span, "summary") or "", "overview": _str_field(span, "overview") or "",
            "evolution": _str_field(span, "evolution"), "note": _str_field(span, "note"),
            "contribution": _str_field(span, "contribution"), "image": _str_field(span, "image"),
            "live": lm.group(1) if lm else None,
            "categories": _strings_in(_array_text(span, "categories") or ""),
            "tags": _strings_in(_array_text(span, "tags") or ""),
            "highlights": _strings_in(_array_text(span, "highlights") or ""),
            "decisions": _strings_in(_array_text(span, "decisions") or ""),
            "tree": _strings_in(_array_text(span, "tree") or ""),
            "stack": stack, "arch": arch, "award": award,
        })
    return out, cat_labels

def _webp_variants(image_rel):
    # 1024w/640w WebP siblings of a project screenshot (PIL when available).
    # Regenerated only when the source is newer than the variant.
    src_path = os.path.join(ROOT, image_rel)
    if not os.path.exists(src_path):
        return False
    try:
        from PIL import Image
    except ImportError:
        return False
    base = os.path.splitext(src_path)[0]
    try:
        im = Image.open(src_path)
        for w in (1024, 640):
            dst = f"{base}-{w}.webp"
            if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src_path):
                continue
            resized = im.copy()
            if resized.width > w:
                resized = resized.resize((w, round(resized.height * w / resized.width)), Image.LANCZOS)
            resized.convert("RGB").save(dst, "WEBP", quality=82)
        return True
    except Exception:
        return False

def _project_page(p, nxt, idx, total, cat_labels):
    # Server-rendered mirror of main.js pages.project() (no .reveal classes:
    # they start at opacity 0 and only JS lifts them, which would hide the
    # content from no-JS visitors and crawlers).
    e = _e
    slug = p["slug"]
    out = slug + ".html"
    og_image = None
    cover_html = ""
    if p["image"] and os.path.exists(os.path.join(ROOT, p["image"])):
        og_image = "https://josua.dev/" + p["image"]
        base = os.path.splitext(p["image"])[0]
        has_webp = os.path.exists(os.path.join(ROOT, base + "-1024.webp"))
        source = f'<source type="image/webp" srcset="{e(base)}-640.webp 640w, {e(base)}-1024.webp 1024w" sizes="(max-width: 860px) 100vw, 1200px">' if has_webp else ""
        lang = f'<span>{e(p["language"])}</span>' if p["language"] and p["language"] != "—" else ""
        cover_html = f'<div class="wrap detail-cover"><div class="cover"><div class="c-par"><picture>{source}<img src="{e(p["image"])}" alt="Screenshot of {e(p["title"])}" loading="lazy" decoding="async" width="1280" height="800"></picture></div><div class="c-top mono"><span>{e(p["repo"])}</span>{lang}</div></div></div>'
    award = p["award"]
    award_pill = ""
    if award:
        inner = f'<span aria-hidden="true">✳︎</span> {e(award.get("short", ""))}'
        if award.get("link"):
            award_pill = f'<a class="award award-lg" href="{e(award["link"])}" target="_blank" rel="noopener">{inner} ↗</a>'
        else:
            award_pill = f'<p class="award award-lg">{inner}</p>'
    links = []
    if p["live"]:
        links.append(f'<a class="btn blue" href="{e(p["live"])}" target="_blank" rel="noopener" data-track="live_demo" data-project="{e(slug)}">Visit live site <span class="arr">↗</span></a>')
    links.append(f'<a class="btn" href="{e(p["repoUrl"])}" target="_blank" rel="noopener" data-track="github" data-project="{e(slug)}">View on GitHub <span class="arr">↗</span></a>')
    cat_text = ", ".join(cat_labels.get(c, c) for c in p["categories"])
    recog_meta = f'<div><dt>Recognition</dt><dd>{e(award.get("short", ""))}</dd></div>' if award else ""
    def split(label, inner):
        return f'<div class="split"><div class="label">{label}</div><div class="content">{inner}</div></div>'
    sections = []
    evo = f'<p class="muted" style="font-size:var(--t-body)">{e(p["evolution"])}</p>' if p["evolution"] else ""
    sections.append(split("Overview", f'<p>{e(p["overview"])}</p>{evo}'))
    if award and award.get("detail"):
        abtns = ""
        if award.get("link"):
            abtns += f'<a class="btn blue" href="{e(award["link"])}" target="_blank" rel="noopener">Award announcement <span class="arr">↗</span></a>'
        if award.get("event"):
            abtns += f'<a class="btn" href="{e(award["event"])}" target="_blank" rel="noopener">About the event <span class="arr">↗</span></a>'
        btnrow = f'<div class="btn-row">{abtns}</div>' if abtns else ""
        sections.append(split("Recognition", f'<p>{e(award.get("title", ""))}</p><p class="muted" style="font-size:var(--t-body);max-width:56ch">{e(award["detail"])}</p>{btnrow}'))
    hl = "".join(f"<li>{e(h)}</li>" for h in p["highlights"])
    note = f'<p class="note">{e(p["note"])}</p>' if p["note"] else ""
    sections.append(split("What it does", f'<ol class="list">{hl}</ol>{note}'))
    if p["contribution"]:
        sections.append(split("My contribution", f'<p>{e(p["contribution"])}</p>'))
    if p["decisions"]:
        dl = "".join(f"<li>{e(d)}</li>" for d in p["decisions"])
        sections.append(split("Decisions & challenges", f'<ul class="list">{dl}</ul>'))
    if p["arch"]:
        boxes = '<span class="arch-arrow" aria-hidden="true">→</span>'.join(f'<span class="arch-box">{e(a)}</span>' for a in p["arch"])
        sections.append(split("Architecture", f'<div class="arch" role="img" aria-label="Architecture: {e(", ".join(p["arch"]))}">{boxes}</div>'))
    if p["stack"]:
        rows = "".join(f"<tr><td>{e(k)}</td><td>{e(v)}</td></tr>" for k, v in p["stack"])
        sections.append(split("Technology", f'<table class="stack-table"><tbody>{rows}</tbody></table>'))
    sections.append(split('Structure<br><span class="mono">from the repository</span>', f'<pre class="tree-block">{e(chr(10).join(p["tree"]))}</pre>'))
    jsonld_obj = {
        "@context": "https://schema.org", "@type": "Article",
        "headline": p["title"], "description": p["summary"],
        "url": f"https://josua.dev/{out}",
        "author": {"@type": "Person", "name": "Josua Uuyuni", "url": "https://josua.dev/"},
    }
    jsonld = f'\n<script type="application/ld+json">\n{json.dumps(jsonld_obj, indent=2)}\n</script>'
    page = head(f'{p["title"]} — Josua Uuyuni', p["summary"], f'<link rel="stylesheet" href="{CSS_MIN}">', out=out, og_image=og_image, og_type="article", jsonld=jsonld)
    page += f'\n<body data-page="project">\n<main id="main"><div id="project">'
    page += f'<noscript><p class="wrap" style="padding-top:24px"><a href="index.html">Home</a> · <a href="projects.html">Work</a> · <a href="about.html">About</a> · <a href="contact.html">Contact</a></p></noscript>'
    page += f'<div class="wrap detail-hero"><nav class="crumbs" aria-label="Breadcrumb"><a class="link" href="projects.html">Work</a><span>/</span><span>{e(p["repo"])}</span></nav>'
    page += f'<h1 class="h1">{e(p["title"])}</h1>{award_pill}<p class="lede" style="margin-top:28px;max-width:40ch">{e(p["summary"])}</p>'
    page += f'<div class="btn-row" style="margin-top:36px">{"".join(links)}</div>'
    page += f'<dl class="meta-grid"><div><dt>Year</dt><dd>{e(p["year"])}</dd></div>{recog_meta}<div><dt>Primary language</dt><dd>{e(p["language"])}</dd></div><div><dt>Category</dt><dd>{e(cat_text)}</dd></div><div><dt>Repository</dt><dd><a class="link" href="{e(p["repoUrl"])}" target="_blank" rel="noopener">{e(p["repo"])}</a></dd></div></dl></div>'
    page += cover_html
    page += f'<div class="wrap">{"".join(sections)}'
    nxt_num = ((idx + 1) % total) + 1
    page += f'<a class="next" href="{e(nxt["slug"])}.html"><small>Next project — {nxt_num:02d}</small><span class="h1">{e(nxt["title"])} →</span></a>'
    page += '</div></div></main>'
    page += '<script>window.__PRERENDERED=true;window.__DETAIL=true;</script>\n' + "".join(f'<script defer src="{j}"></script>\n' for j in JS_MIN) + "</body>\n</html>\n"
    return page

def _project_shell(projects):
    # project.html?t= deep links land here; JS redirects ?p=<slug> to the
    # prerendered <slug>.html, no-JS visitors get an instant meta refresh
    # to the index plus a plain link list.
    items = "".join(f'<li><a class="link" href="{_e(p["slug"])}.html">{_e(p["title"])}</a></li>' for p in projects)
    return ('<main id="main"><div id="project"></div>'
      '<noscript><meta http-equiv="refresh" content="0;url=projects.html">'
      f'<div class="wrap"><h1 class="h1">Project case studies</h1><p class="lede" style="margin-top:24px">Choose a project:</p><ul class="list" style="margin-top:16px">{items}</ul></div></noscript></main>')

PROJECTS_DATA, CAT_LABELS = _parse_projects()
_ordered_all = sorted([p for p in PROJECTS_DATA if p["featured"]], key=lambda p: p["order"]) + [p for p in PROJECTS_DATA if not p["featured"]]

for key, out, title, desc in PAGES:
    page_html = head(title, desc, f'<link rel="stylesheet" href="{CSS_MIN}">', out=out, key=key)
    body_src = _project_shell(_ordered_all) if key == "project" else r("src/" + key + ".html")
    # Every built page except the redirector shell links straight to the
    # prerendered <slug>.html case studies (see projectUrl in main.js).
    pre = "" if key == "project" else '<script>window.__PRERENDERED=true;</script>\n'
    page_html += f'\n<body data-page="{key}">\n{body_src}\n{pre}' + "".join(f'<script defer src="{j}"></script>\n' for j in JS_MIN) + "</body>\n</html>\n"
    open(os.path.join(ROOT, out), "w", encoding="utf-8").write(page_html)

# Prerendered case studies: one <slug>.html per project at the root, so all
# existing relative asset/link paths keep working unchanged.
for _i, _p in enumerate(_ordered_all):
    if _p["image"]:
        _webp_variants(_p["image"])
    _nxt = _ordered_all[(_i + 1) % len(_ordered_all)]
    open(os.path.join(ROOT, _p["slug"] + ".html"), "w", encoding="utf-8").write(_project_page(_p, _nxt, _i, len(_ordered_all), CAT_LABELS))
open(os.path.join(ROOT, "assets/js/projects-index.json"), "w", encoding="utf-8").write(json.dumps({"slugs": [p["slug"] for p in _ordered_all if p["featured"]]}, indent=2) + "\n")

open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8").write(_sitemap([p["slug"] for p in _ordered_all]))
open(os.path.join(ROOT, "robots.txt"), "w", encoding="utf-8").write(_robots())

if len(sys.argv) > 1:
    tpls = "\n".join(f'<template id="t-{k}">{r("src/"+k+".html")}</template>' for k, *_ in PAGES)
    titles = json.dumps({k: t for k, _, t, _ in PAGES})
    files = json.dumps({o: k for k, o, *_ in PAGES})
    router = """
(function(){
  var MAP=%s, TITLES=%s, root=document.documentElement;
  function parse(){ var h=location.hash.replace(/^#\\/?/,""); var i=h.indexOf("?"); window.__Q=i<0?"":h.slice(i); var r=i<0?h:h.slice(0,i); return r||"home"; }
  function render(){
    var r=parse(); if(!document.getElementById("t-"+r)) r="notfound";
    document.body.innerHTML=""; document.body.appendChild(document.getElementById("t-"+r).content.cloneNode(true));
    document.title=TITLES[r]; window.scrollTo(0,0); window.__renderPage(r);
  }
  window.__setQ=function(q){ history.replaceState(null,"","#/"+parse()+q); };
  document.addEventListener("click",function(e){
    var a=e.target.closest("a[href]"); if(!a||a.target) return;
    var href=a.getAttribute("href"), m=href.match(/^([a-z0-9-]+\\.html)(\\?[^#]*)?$/i);
    if(m&&MAP[m[1]]){ e.preventDefault(); var dest="#/"+MAP[m[1]]+(m[2]||"");
      if(matchMedia("(prefers-reduced-motion: reduce)").matches){ location.hash=dest; return; }
      root.classList.add("leaving");
      setTimeout(function(){ root.classList.remove("leaving","loaded"); root.classList.add("arriving"); location.hash=dest; },650); }
    else if(/^#[a-z]/i.test(href)){ e.preventDefault(); var t=document.getElementById(href.slice(1)); t&&t.scrollIntoView({behavior:"smooth"}); }
  });
  addEventListener("hashchange",function(){ root.classList.remove("loaded"); render(); });
  render();
})();""" % (files, titles)
    # preview: the BOOT script already plays the intro on every open
    html = head("Josua Uuyuni — Portfolio (preview)", PAGES[0][3], f"<style>{r('assets/css/style.css')}</style>\n{tpls}")
    html += "\n<body>\n<script>window.__SPA=true;</script>\n" + "".join(f"<script>{r(j)}</script>\n" for j in JS) + "".join(f'<script type="module">\n{r(m)}\n</script>\n' for m in MODULES) + f"<script>{router}</script>\n</body>\n</html>\n"
    # embed photos so the single-file preview stays self-contained
    for img in ("portrait.jpg", "josua.jpg"):
        uri = "data:image/jpeg;base64," + base64.b64encode(open(os.path.join(ROOT, "assets/img", img), "rb").read()).decode()
        html = html.replace(f"assets/img/{img}", uri)
    open(sys.argv[1], "w", encoding="utf-8").write(html)
print("built")
