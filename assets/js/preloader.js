/* =========================================================================
   Type Remix Preloader — vanilla JS port of TypeRemixPreloader.
   Loading gate that re-typesets one word through seven cover treatments
   (die-cut stickers, felt, inflated bubble type, sticker-outlined script,
   stretched condensed caps, vector-tool canvas, ransom-note collage), then
   pulls back to a moodboard of every take before lifting.

   window.startTypeRemixPreloader(opts, onComplete) -> stop()
   ========================================================================= */
(function () {
  "use strict";

  /* ---------------- timeline helpers (ported verbatim) ---------------- */

  function rtpClamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function rtpSimulated(t) {
    const k = rtpClamp01(t);
    const ease = 1 - Math.pow(1 - k, 2.2);
    const stall = 0.03 * Math.sin(k * Math.PI * 4) * Math.sin(k * Math.PI);
    const v = (ease * 0.86 + k * 0.14 - stall) * 100;
    return k >= 1 ? 100 : Math.max(0, Math.min(100, v));
  }

  function rtpTakeAt(pct, n) {
    if (n <= 1) return 0;
    return Math.min(n - 1, Math.floor(rtpClamp01(pct / 100) * n));
  }

  function rtpPad(pct) {
    const n = Math.max(0, Math.min(100, Math.floor(pct)));
    return (n < 10 ? "00" : n < 100 ? "0" : "") + n;
  }

  function rtpTwo(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function rtpSplit(word) {
    const w = word.trim().replace(/\s+/g, " ");
    const sp = w.indexOf(" ");
    if (sp > 0) return [w.slice(0, sp), w.slice(sp + 1)];
    if (w.length <= 4) return [w, ""];
    const h = Math.floor(w.length / 2);
    return [w.slice(0, h), w.slice(h)];
  }

  function rtpTitle(word) {
    return word.toLowerCase().replace(/(^|\s)(\S)/g, (_m, s, c) => s + c.toUpperCase());
  }

  function rtpFindO(line) {
    return line.toUpperCase().search(/[O0]/);
  }

  function rtpRand(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function rtpJag(seed, amp) {
    amp = amp === undefined ? 5 : amp;
    const r = rtpRand(seed * 9973 + 17);
    const j = () => Math.round(r() * amp * 10) / 10;
    const pts = [
      [j(), j()],
      [35 + r() * 30, j() * 0.6],
      [100 - j(), j()],
      [100 - j() * 0.6, 40 + r() * 20],
      [100 - j(), 100 - j()],
      [35 + r() * 30, 100 - j() * 0.6],
      [j(), 100 - j()],
      [j() * 0.6, 40 + r() * 20],
    ];
    return "polygon(" + pts.map((p) => Math.round(p[0] * 10) / 10 + "% " + Math.round(p[1] * 10) / 10 + "%").join(", ") + ")";
  }

  function rtpShade(hex, k) {
    let h = hex.replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (!/^[0-9a-f]{6}$/i.test(h)) return hex;
    const m = 1 - rtpClamp01(k);
    const c = [0, 2, 4].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * m));
    return "#" + c.map((x) => (x < 16 ? "0" : "") + x.toString(16)).join("");
  }

  function rtpBoard(n) {
    const order = [0, 2, 6, 8, 1, 7, 3, 5];
    const slots = [];
    for (let i = 0; i < 9; i++) slots.push({ kind: "take", take: n - 1 });
    const others = Math.max(0, n - 1);
    let extra = 0;
    let again = 0;
    order.forEach((pos, k) => {
      if (k < others) slots[pos] = { kind: "take", take: k };
      else if (extra < 2) slots[pos] = { kind: extra++ === 0 ? "index" : "count", take: -1 };
      else slots[pos] = { kind: "take", take: others ? again++ % others : n - 1 };
    });
    return slots;
  }

  function rtpZoom(w, h, gap) {
    const cw = (w - gap * 4) / 3;
    const ch = (h - gap * 4) / 3;
    if (cw <= 0 || ch <= 0) return 3;
    return Math.max(w / cw, h / ch);
  }

  function burst(cx, cy, r1, r2, n) {
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 ? r2 : r1;
      const a = (Math.PI * i) / n - Math.PI / 2;
      pts.push((cx + Math.cos(a) * r).toFixed(1) + "," + (cy + Math.sin(a) * r).toFixed(1));
    }
    return pts.join(" ");
  }

  function stampPath(x, y, w, h, r, nx, ny) {
    let d = "M" + x + " " + y;
    const sx = w / nx;
    const sy = h / ny;
    const arc = (ex, ey) => " A" + r + " " + r + " 0 0 0 " + ex.toFixed(2) + " " + ey.toFixed(2);
    for (let i = 0; i < nx; i++) {
      const a = x + i * sx + sx / 2 - r;
      d += " L" + a.toFixed(2) + " " + y + arc(a + 2 * r, y);
    }
    d += " L" + (x + w) + " " + y;
    for (let i = 0; i < ny; i++) {
      const b = y + i * sy + sy / 2 - r;
      d += " L" + (x + w) + " " + b.toFixed(2) + arc(x + w, b + 2 * r);
    }
    d += " L" + (x + w) + " " + (y + h);
    for (let i = 0; i < nx; i++) {
      const a = x + w - i * sx - sx / 2 + r;
      d += " L" + a.toFixed(2) + " " + (y + h) + arc(a - 2 * r, y + h);
    }
    d += " L" + x + " " + (y + h);
    for (let i = 0; i < ny; i++) {
      const b = y + h - i * sy - sy / 2 + r;
      d += " L" + x + " " + b.toFixed(2) + arc(x, b - 2 * r);
    }
    return d + " Z";
  }

  /* ---------------- shared bits ---------------- */

  const DARK = "#1b1717";
  let rtpUidCounter = 0;
  function nextUid() {
    return "u" + rtpUidCounter++;
  }

  function esc(t) {
    return String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function chars(s) {
    return Array.from(s).map((c) => (c === " " ? " " : c));
  }

  /* Die-cut sticker: art drawn once as white silhouette, then again on top. */
  function stickerSvg(art, cls, style, die, vb) {
    if (die === undefined) die = true;
    if (!vb) vb = "0 0 100 100";
    return (
      '<svg viewBox="' +
      vb +
      '" class="rtp-sticker ' +
      (cls || "") +
      '" style="max-width:none;' +
      (style || "") +
      '" aria-hidden="true">' +
      (die ? '<g class="rtp-die">' + art + "</g>" : "") +
      "<g>" +
      art +
      "</g></svg>"
    );
  }

  function stampArt(uid) {
    return (
      '<defs><clipPath id="' +
      uid +
      'st"><rect x="17" y="15" width="66" height="70" /></clipPath></defs>' +
      '<path d="' +
      stampPath(8, 6, 84, 88, 2.6, 9, 9) +
      '" fill="#fbf6ea" />' +
      '<g clip-path="url(#' +
      uid +
      'st)">' +
      '<rect x="17" y="15" width="66" height="70" fill="#1f3f9e" />' +
      '<circle cx="50" cy="104" r="34" fill="#f07a2b" />' +
      '<circle cx="38" cy="78" r="3" fill="#c9561a" />' +
      '<circle cx="60" cy="84" r="4.5" fill="#c9561a" />' +
      '<path d="M41 46 L59 46 L72 86 L28 86 Z" fill="#ffd84d" opacity=".75" />' +
      '<ellipse cx="50" cy="44" rx="19" ry="6.5" fill="#dfe3ea" stroke="' +
      DARK +
      '" stroke-width="1.6" />' +
      '<path d="M41 42 C41 30 59 30 59 42 Z" fill="#8fe0ff" stroke="' +
      DARK +
      '" stroke-width="1.6" />' +
      '<circle cx="38" cy="45" r="1.6" fill="' +
      DARK +
      '" />' +
      '<circle cx="50" cy="47" r="1.6" fill="' +
      DARK +
      '" />' +
      '<circle cx="62" cy="45" r="1.6" fill="' +
      DARK +
      '" />' +
      '<circle cx="26" cy="24" r="1.1" fill="#fff" />' +
      '<circle cx="72" cy="22" r="1.4" fill="#fff" />' +
      '<circle cx="66" cy="32" r=".9" fill="#fff" />' +
      '<circle cx="24" cy="38" r=".9" fill="#fff" />' +
      "</g>" +
      '<text x="20.5" y="22.5" font-size="4.6" fill="#fbf6ea" letter-spacing=".6" style="font-family:var(--rtp-heavy)">AIR MAIL</text>'
    );
  }

  function badgeArt(uid, motto) {
    const ring = (String(motto).trim() + " ✿ ").repeat(2);
    let petals = "";
    for (let i = 0; i < 10; i++) {
      petals +=
        '<ellipse cx="50" cy="40.5" rx="3.6" ry="7.4" fill="#f6a02a" stroke="#7a3b1c" stroke-width=".9" transform="rotate(' + i * 36 + ' 50 49)" />';
    }
    return (
      '<defs><path id="' +
      uid +
      'ring" d="M50 15.5 a34.5 34.5 0 1 1 -0.01 0" /></defs>' +
      '<circle cx="50" cy="50" r="45" fill="#1f2c69" stroke="' +
      DARK +
      '" stroke-width="2" />' +
      '<g class="rtp-spin rtp-loop"><text font-size="9" fill="#f4f0e6" letter-spacing=".4" style="font-family:var(--rtp-heavy)"><textPath href="#' +
      uid +
      'ring" textLength="215" lengthAdjust="spacing">' +
      esc(ring) +
      "</textPath></text></g>" +
      '<circle cx="50" cy="50" r="24" fill="#f4f0e6" stroke="' +
      DARK +
      '" stroke-width="1.6" />' +
      '<path d="M50 58 C49 66 47 70 44 74" stroke="#3f8f3a" stroke-width="2.4" fill="none" stroke-linecap="round" />' +
      '<path d="M48 66 C42 62 38 64 37 67 C41 69 45 68 48 66 Z" fill="#5fae4a" />' +
      petals +
      '<circle cx="50" cy="49" r="5.2" fill="#7a3b1c" />' +
      '<circle cx="48.4" cy="47.6" r="1.4" fill="#c46a35" />'
    );
  }

  const MUG =
    '<path d="M67 44 C86 42 86 72 66 70" stroke="#3a2a20" stroke-width="6" fill="none" />' +
    '<path d="M67 44 C86 42 86 72 66 70" stroke="#f4ead8" stroke-width="2.6" fill="none" />' +
    '<path d="M22 34 L70 34 L66 80 C65 86 61 90 55 90 L37 90 C31 90 27 86 26 80 Z" fill="#f4ead8" stroke="#3a2a20" stroke-width="3" stroke-linejoin="round" />' +
    '<path d="M27 50 L68 50" stroke="#e5c9a4" stroke-width="5" />' +
    '<ellipse cx="46" cy="34" rx="24" ry="5.5" fill="#8a4b23" stroke="#3a2a20" stroke-width="2.6" />' +
    '<path d="M56 34 C58 46 60 54 60 60" stroke="#3a2a20" stroke-width="1.4" fill="none" />' +
    '<rect x="54" y="60" width="12" height="14" rx="1.5" fill="#1f1f1f" transform="rotate(8 60 67)" />' +
    '<rect x="57" y="63" width="6" height="2" fill="#f4ead8" transform="rotate(8 60 67)" />';

  const WAFFLE = (function () {
    let cells = "";
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        cells += '<rect x="' + (23 + i * 19) + '" y="' + (25 + j * 18) + '" width="14" height="13" rx="3" fill="#c6802f" />';
      }
    }
    return (
      '<g transform="rotate(-12 50 50)">' +
      '<rect x="14" y="16" width="72" height="68" rx="13" fill="#e9a54c" stroke="#7a4416" stroke-width="3" />' +
      cells +
      '<path d="M24 22 C36 34 52 18 70 28 C76 34 68 42 63 37 C59 50 51 42 49 36 C40 44 31 34 24 22 Z" fill="#9a4b12" opacity=".92" />' +
      '<rect x="40" y="36" width="20" height="15" rx="3" fill="#fff2a6" stroke="#7a4416" stroke-width="2" transform="rotate(10 50 43)" />' +
      "</g>"
    );
  })();

  const FROG =
    '<circle cx="29" cy="34" r="14" fill="#62b04c" stroke="#1d3a19" stroke-width="2.6" />' +
    '<circle cx="71" cy="34" r="14" fill="#62b04c" stroke="#1d3a19" stroke-width="2.6" />' +
    '<ellipse cx="50" cy="60" rx="42" ry="29" fill="#62b04c" stroke="#1d3a19" stroke-width="2.6" />' +
    '<circle cx="29" cy="34" r="8" fill="#fff" stroke="#1d3a19" stroke-width="1.6" />' +
    '<circle cx="71" cy="34" r="8" fill="#fff" stroke="#1d3a19" stroke-width="1.6" />' +
    '<circle cx="31" cy="36" r="4" fill="#1d3a19" />' +
    '<circle cx="69" cy="36" r="4" fill="#1d3a19" />' +
    '<circle cx="32.4" cy="34.4" r="1.3" fill="#fff" />' +
    '<circle cx="70.4" cy="34.4" r="1.3" fill="#fff" />' +
    '<ellipse cx="24" cy="62" rx="7" ry="4" fill="#ff8fa3" opacity=".85" />' +
    '<ellipse cx="76" cy="62" rx="7" ry="4" fill="#ff8fa3" opacity=".85" />' +
    '<path d="M40 62 C44 68 48 68 50 63 C52 68 56 68 60 62" stroke="#1d3a19" stroke-width="2.6" fill="none" stroke-linecap="round" />';

  const HAT =
    '<path d="M60 34 C66 16 80 6 96 2 C92 14 84 28 70 40 Z" fill="#9b4dff" stroke="#2a0f2f" stroke-width="2" />' +
    '<path d="M70 30 C78 20 86 12 94 6" stroke="#cfa8ff" stroke-width="1.6" fill="none" />' +
    '<path d="M4 70 C12 40 32 22 50 22 C68 22 88 40 96 70 C70 60 30 60 4 70 Z" fill="#ff4f5e" stroke="#2a0f2f" stroke-width="3" stroke-linejoin="round" />' +
    '<path d="M10 64 C36 55 64 55 90 64" stroke="#c22c3f" stroke-width="5" fill="none" />' +
    '<path d="M37 34 L63 54 M63 34 L37 54" stroke="#fff" stroke-width="4" stroke-linecap="round" />' +
    '<circle cx="36" cy="33" r="2.6" fill="#fff" />' +
    '<circle cx="64" cy="33" r="2.6" fill="#fff" />' +
    '<circle cx="36" cy="55" r="2.6" fill="#fff" />' +
    '<circle cx="64" cy="55" r="2.6" fill="#fff" />' +
    '<circle cx="50" cy="41" r="10.5" fill="#fff" stroke="#2a0f2f" stroke-width="1.6" />' +
    '<rect x="44.5" y="46" width="11" height="8" rx="2.4" fill="#fff" stroke="#2a0f2f" stroke-width="1.6" />' +
    '<circle cx="46" cy="40.5" r="3" fill="#2a0f2f" />' +
    '<circle cx="54" cy="40.5" r="3" fill="#2a0f2f" />' +
    '<path d="M50 44 L48.6 47 L51.4 47 Z" fill="#2a0f2f" />' +
    '<path d="M48 50 L48 54 M52 50 L52 54" stroke="#2a0f2f" stroke-width="1.2" />';

  function wheelArt() {
    let spokes = "";
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      spokes +=
        '<g><line x1="50" y1="50" x2="' +
        (50 + Math.cos(a) * 42) +
        '" y2="' +
        (50 + Math.sin(a) * 42) +
        '" stroke="#2f6bff" stroke-width="6" stroke-linecap="round" /><circle cx="' +
        (50 + Math.cos(a) * 44) +
        '" cy="' +
        (50 + Math.sin(a) * 44) +
        '" r="5.4" fill="#2f6bff" /></g>';
    }
    return (
      '<g class="rtp-spin rtp-loop" style="animation-duration:7s">' +
      spokes +
      '<circle cx="50" cy="50" r="29" fill="none" stroke="#ff8a1e" stroke-width="8" />' +
      '<circle cx="50" cy="50" r="29" fill="none" stroke="#ffb35c" stroke-width="1.4" stroke-dasharray="3 5" />' +
      '<circle cx="50" cy="50" r="10" fill="#ff8a1e" stroke="#15135c" stroke-width="2" />' +
      '<circle cx="50" cy="50" r="3.4" fill="#15135c" />' +
      "</g>"
    );
  }

  const SPARK = '<path d="M50 4 C53 38 62 47 96 50 C62 53 53 62 50 96 C47 62 38 53 4 50 C38 47 47 38 50 4 Z" fill="#fff" />';

  const DROPS = {
    smile:
      '<circle cx="50" cy="50" r="41" fill="#ffd23f" stroke="' +
      DARK +
      '" stroke-width="3" />' +
      '<ellipse cx="37" cy="41" rx="4.4" ry="7" fill="' +
      DARK +
      '" />' +
      '<ellipse cx="63" cy="41" rx="4.4" ry="7" fill="' +
      DARK +
      '" />' +
      '<path d="M29 57 C38 76 62 76 71 57" stroke="' +
      DARK +
      '" stroke-width="4.4" fill="none" stroke-linecap="round" />' +
      '<ellipse cx="25" cy="58" rx="6" ry="3.6" fill="#ff8f6b" opacity=".8" />' +
      '<ellipse cx="75" cy="58" rx="6" ry="3.6" fill="#ff8f6b" opacity=".8" />',
    heart:
      '<path d="M50 86 C18 66 8 46 16 31 C24 16 44 17 50 33 C56 17 76 16 84 31 C92 46 82 66 50 86 Z" fill="#ff4f5e" stroke="' +
      DARK +
      '" stroke-width="3" stroke-linejoin="round" />' +
      '<ellipse cx="31" cy="35" rx="6" ry="4" fill="#fff" opacity=".7" transform="rotate(-30 31 35)" />',
    bolt: '<polygon points="58,6 20,56 45,56 38,94 80,40 55,40 64,6" fill="#ffd23f" stroke="' + DARK + '" stroke-width="3" stroke-linejoin="round" />',
    flower: (function () {
      let petals = "";
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        petals +=
          '<circle cx="' +
          (50 + Math.cos(a) * 22) +
          '" cy="' +
          (50 + Math.sin(a) * 22) +
          '" r="16" fill="#ff7fdc" stroke="' +
          DARK +
          '" stroke-width="2.6" />';
      }
      return petals + '<circle cx="50" cy="50" r="14" fill="#ffd23f" stroke="' + DARK + '" stroke-width="2.6" />';
    })(),
    star:
      '<polygon points="' +
      burst(50, 50, 46, 30, 12) +
      '" fill="#d8f03c" stroke="' +
      DARK +
      '" stroke-width="2.6" stroke-linejoin="round" />' +
      '<text x="50" y="57" text-anchor="middle" font-size="19" fill="' +
      DARK +
      '" style="font-family:var(--rtp-heavy)">WOW</text>',
    hi:
      '<path d="M12 18 H88 Q94 18 94 24 V64 Q94 70 88 70 H44 L26 86 L30 70 H12 Q6 70 6 64 V24 Q6 18 12 18 Z" fill="#3d5bff" stroke="' +
      DARK +
      '" stroke-width="3" stroke-linejoin="round" />' +
      '<text x="50" y="56" text-anchor="middle" font-size="30" fill="#fff" style="font-family:var(--rtp-heavy)">HI!</text>',
    frog: FROG,
  };
  const DROP_KINDS = Object.keys(DROPS);

  /* ---------------- takes (ported verbatim) ---------------- */

  function TakeSticker(c, t) {
    const uid = nextUid();
    const o = rtpFindO(c.l1);
    const badgeAt = o >= 0 ? o : Math.min(1, c.l1.length - 1);
    let i = 0;
    function line(s, first) {
      let out = "";
      chars(s).forEach((ch, k) => {
        const isBadge = first && k === badgeAt;
        out += '<span class="rtp-ch rtp-in" style="--i:' + i++ + '">';
        out += isBadge ? '<span style="visibility:hidden">' + esc(ch) + "</span>" : esc(ch);
        if (isBadge) {
          out +=
            '<span class="rtp-abs rtp-badge"><span class="rtp-par" style="--dp:-8;display:block">' +
            stickerSvg(badgeArt(uid, c.motto), "rtp-slap rtp-in", "--dl:620ms;rotate:-8deg") +
            "</span></span>";
        }
        out += "</span>";
      });
      return out;
    }
    function stk(art, pos, dp, dl, rot, die) {
      let ps = "";
      Object.keys(pos).forEach((k) => {
        ps += k + ":" + pos[k] + ";";
      });
      return (
        '<span class="rtp-abs rtp-par" style="' +
        ps +
        "--dp:" +
        dp +
        '">' +
        stickerSvg(art, "rtp-slap rtp-in", "--dl:" + dl + "ms;rotate:" + rot + "deg;width:100%", die !== false) +
        "</span>"
      );
    }
    let html = '<p class="rtp-word">';
    html +=
      '<svg class="rtp-abs rtp-arc" viewBox="0 0 200 40" aria-hidden="true" style="max-width:none"><path class="rtp-in" d="M8 30 C60 6 140 4 192 22" stroke="' +
      t.accent +
      '" stroke-width="7" fill="none" stroke-linecap="round" /></svg>';
    html += '<span class="rtp-line">' + line(c.l1, true) + "</span>";
    if (c.l2) html += '<span class="rtp-line">' + line(c.l2, false) + "</span>";
    html += stk(stampArt(uid), { left: "-17%", top: "-4%", width: "24%" }, 14, 760, -14, false);
    html += stk(WAFFLE, { right: "-15%", top: "16%", width: "17%" }, -12, 880, 10, true);
    html += stk(MUG, { left: "1%", top: "60%", width: "18%" }, 10, 1000, -6, true);
    html += stk(FROG, { right: "-13%", top: "58%", width: "21%" }, -16, 1120, 8, true);
    html += "</p>";
    html += '<div class="rtp-hand" aria-hidden="true"><span class="rtp-in">' + esc(c.year) + "</span></div>";
    return html;
  }

  function TakeFelt(c, t) {
    const uid = nextUid();
    const letters = chars(c.word.toUpperCase());
    const last = letters.length - 1;
    const swap = /[O0]/.test(letters[last]);
    const r = rtpRand(31);
    let html = "";
    html +=
      '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="' +
      uid +
      'fz" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G" /></filter></svg>';
    html += '<div class="rtp-tags" aria-hidden="true">';
    c.roles.slice(0, 3).forEach((role, k) => {
      if (k) html += "<b>●</b>";
      html += "<i>" + esc(role) + "</i>";
    });
    html += "</div>";
    html += '<div class="rtp-col">';
    html +=
      '<div class="rtp-par" style="--dp:-10"><div class="rtp-bob rtp-loop">' +
      stickerSvg(HAT, "rtp-hat rtp-slap rtp-in", "--dl:760ms") +
      "</div></div>";
    html += '<p class="rtp-word" style="filter:url(#' + uid + 'fz)">';
    letters.forEach((ch, k) => {
      const col = t.pop.length ? t.pop[k % t.pop.length] : t.ink;
      html += '<span class="rtp-ch rtp-in" style="--i:' + k + '">';
      if (swap && k === last) {
        html += '<svg viewBox="0 0 100 100" class="rtp-wheel" aria-hidden="true" style="max-width:none">' + wheelArt() + "</svg>";
      } else {
        html +=
          '<span class="rtp-felt-ch" style="--c:' +
          col +
          ";--sh:" +
          rtpShade(col, 0.45) +
          ";--rz:" +
          (r() * 8 - 4).toFixed(1) +
          'deg">' +
          esc(ch) +
          "</span>";
      }
      html += "</span>";
    });
    if (!swap) {
      html +=
        '<span class="rtp-ch rtp-in" style="--i:' +
        letters.length +
        '"><svg viewBox="0 0 100 100" class="rtp-wheel" aria-hidden="true" style="max-width:none;width:.6em;height:.6em">' +
        wheelArt() +
        "</svg></span>";
    }
    html += "</p>";
    html += '<div class="rtp-byline">' + esc(c.name) + "</div>";
    html += "</div>";
    let waveD = "M0 20";
    for (let k = 0; k < 10; k++) waveD += " q25 " + (k % 2 ? 16 : -16) + " 50 0";
    html +=
      '<svg class="rtp-wave" viewBox="0 0 400 40" aria-hidden="true" style="max-width:none"><g class="rtp-loop"><path d="' +
      waveD +
      '" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" /></g></svg>';
    return html;
  }

  function TakeBubble(c, t) {
    const r = rtpRand(7);
    let i = 0;
    function line(s) {
      let out = "";
      chars(s).forEach((ch, k) => {
        const n = i++;
        const col = t.pop.length ? t.pop[n % t.pop.length] : t.accent;
        const sh = rtpShade(col, 0.42);
        let ts = "";
        for (let d = 0; d < 8; d++) ts += (d + 1) * 0.011 + "em " + (d + 1) * 0.013 + "em 0 " + sh + ", ";
        ts += ".02em .16em .2em rgba(0,0,0,.55)";
        out +=
          '<span class="rtp-ch rtp-in" style="--i:' +
          n +
          '"><span class="rtp-float rtp-loop" style="--i:' +
          n +
          '"><span class="rtp-bub" data-ch="' +
          esc(ch) +
          '" style="--c:' +
          col +
          ";--ts:" +
          ts +
          ";--rz:" +
          (r() * 14 - 7).toFixed(1) +
          'deg">' +
          esc(ch) +
          "</span></span></span>";
      });
      return '<span class="rtp-line">' + out + "</span>";
    }
    let html = "";
    html += '<span class="rtp-rule" style="left:6cqw;right:calc(50% + 11cqw)" />';
    html += '<span class="rtp-rule" style="right:6cqw;left:calc(50% + 11cqw)" />';
    html += '<span class="rtp-pill rtp-pill-top">' + esc(c.discipline) + "</span>";
    html += '<p class="rtp-word">';
    html += line(c.l1);
    if (c.l2) html += line(c.l2);
    html +=
      '<span class="rtp-abs rtp-par rtp-burst" style="--dp:12">' +
      stickerSvg('<polygon points="' + burst(50, 50, 48, 22, 6) + '" fill="#ffd43b" />', "rtp-slap rtp-in", "--dl:900ms;width:100%", false) +
      "</span>";
    html +=
      '<span class="rtp-abs rtp-par" style="--dp:-14;right:-.36em;top:' +
      (c.l2 ? "36%" : "-10%") +
      '"><svg viewBox="0 0 100 100" class="rtp-spark" aria-hidden="true" style="max-width:none"><g class="rtp-twinkle rtp-loop">' +
      SPARK +
      "</g></svg></span>";
    html +=
      '<span class="rtp-abs rtp-par" style="--dp:-6;right:-.62em;top:' +
      (c.l2 ? "52%" : "20%") +
      '"><svg viewBox="0 0 100 100" class="rtp-spark" aria-hidden="true" style="max-width:none;width:.12em"><g class="rtp-twinkle rtp-loop" style="animation-delay:-.9s">' +
      SPARK +
      "</g></svg></span>";
    html +=
      '<span class="rtp-abs rtp-par" style="--dp:8;left:33%;top:-.22em"><svg viewBox="0 0 40 60" class="rtp-drip" aria-hidden="true" style="max-width:none"><path d="M20 2 C26 22 36 30 36 42 C36 52 28 58 20 58 C12 58 4 52 4 42 C4 30 14 22 20 2 Z" fill="' +
      t.accent +
      '" transform="rotate(24 20 30)" /><ellipse cx="14" cy="40" rx="3.4" ry="6" fill="#fff" opacity=".7" transform="rotate(24 20 30)" /></svg></span>';
    html += "</p>";
    html +=
      '<span class="rtp-pill rtp-pill-bot">' +
      esc(/^\d{4}$/.test(c.year) ? Number(c.year) - 1 + " — " + c.year : c.year) +
      "</span>";
    return html;
  }

  const XBOXES = [
    [9, 24, 0], [7, 78, 3], [24, 18, 1], [27.5, 18, 2], [47, 14, 4], [71, 74, 5], [88, 20, 6], [80, 84, 7], [84, 84, 8], [88, 84, 9], [20, 82, 10],
  ];

  function TakeScript(c) {
    let html = "";
    XBOXES.forEach((box) => {
      const x = box[0], y = box[1], k = box[2];
      html +=
        '<span class="rtp-abs rtp-par" style="left:' +
        x +
        "%;top:" +
        y +
        "%;--dp:" +
        ((k % 3) * 6 - 6) +
        '"><svg viewBox="0 0 24 24" class="rtp-xbox rtp-in" aria-hidden="true" style="max-width:none;--dl:' +
        (500 + k * 70) +
        'ms"><rect x="1" y="1" width="22" height="22" fill="none" stroke="#111" stroke-width="1.6" /><path d="M1 1 L23 23 M23 1 L1 23" stroke="#111" stroke-width="1.6" /></svg></span>';
    });
    html += '<p class="rtp-word">';
    chars(rtpTitle(c.word)).forEach((ch, k) => {
      html += '<span class="rtp-ch rtp-in" style="--i:' + k + '">' + esc(ch) + "</span>";
    });
    html += '<span class="rtp-abs rtp-yr">' + esc(c.year) + "</span></p>";
    html +=
      '<div class="rtp-sub" aria-hidden="true"><span>' +
      esc(c.discipline) +
      "</span><span><small>by</small>" +
      esc(c.name) +
      "</span></div>";
    return html;
  }

  function TakeStretch(c) {
    const r = rtpRand(c.word.length * 13 + 5);
    const parts = c.name.split(" ");
    let html = '<div class="rtp-meta-serif rtp-stretch-yr">' + esc(c.year) + "—</div>";
    html += '<div class="rtp-band" />';
    html += '<div class="rtp-stretch-row" aria-hidden="true">';
    chars(c.word.toUpperCase()).forEach((ch, k) => {
      const sy = (1.05 + r() * 0.95).toFixed(2);
      const rz = (r() * 6 - 3).toFixed(1) + "deg";
      html +=
        '<span class="rtp-ch rtp-in" style="--i:' +
        k +
        '"><span class="rtp-st rtp-loop" style="--i:' +
        k +
        ";--sy:" +
        sy +
        ";--rz:" +
        rz +
        '">' +
        esc(ch) +
        "</span></span>";
    });
    html += "</div>";
    html +=
      '<div class="rtp-meta-serif rtp-stretch-name">' +
      esc(parts[0]) +
      (parts.length > 1 ? "<br />" : "") +
      esc(parts.slice(1).join(" ")) +
      "<i>" +
      esc(c.discipline) +
      "</i></div>";
    return html;
  }

  function TakeVector(c, t) {
    const uid = nextUid();
    const o = rtpFindO(c.l1);
    const ring = (c.roles.join(" • ") + " • ").toUpperCase();
    let i = 0;
    let html = '<div class="rtp-kicker rtp-in">' + esc(c.kicker) + "</div>";
    html += '<p class="rtp-word">';
    html += '<span class="rtp-line">';
    chars(c.l1).forEach((ch, k) => {
      html += '<span class="rtp-ch rtp-in" style="--i:' + i++ + '">' + esc(ch);
      if (k === o) {
        html +=
          '<svg viewBox="0 0 100 64" class="rtp-abs rtp-eye" aria-hidden="true" style="max-width:none"><path d="M4 32 C26 4 74 4 96 32 C74 60 26 60 4 32 Z" stroke="' +
          t.accent +
          '" stroke-width="4" fill="' +
          t.bg +
          '" stroke-linejoin="round" /><circle cx="50" cy="32" r="15" stroke="' +
          t.accent +
          '" stroke-width="4" fill="none" /><circle cx="50" cy="32" r="6" fill="' +
          t.accent +
          '" /><circle cx="55" cy="27" r="2.4" fill="' +
          t.accent +
          '" /></svg>';
      }
      html += "</span>";
    });
    html += "</span>";
    if (c.l2) {
      html += '<span class="rtp-line">';
      chars(c.l2).forEach((ch, k) => {
        html += '<span class="rtp-ch rtp-in" style="--i:' + i++ + '">' + esc(ch);
        if (k === 0) {
          html += '<span class="rtp-abs rtp-bbox rtp-in" aria-hidden="true"><i /><i /><i /><i /><i /><i /></span>';
        }
        html += "</span>";
      });
      html += "</span>";
    }
    html += '<span class="rtp-abs rtp-par rtp-rings" style="--dp:-10"><svg viewBox="0 0 40 100" aria-hidden="true" style="max-width:none;width:100%">';
    [22, 50, 78].forEach((y) => {
      html += '<circle cx="20" cy="' + y + '" r="18" fill="none" stroke="' + t.accent + '" stroke-width="2" />';
    });
    html += "</svg></span>";
    html +=
      '<span class="rtp-abs rtp-par rtp-pen" style="--dp:12"><svg viewBox="0 0 80 110" aria-hidden="true" style="max-width:none;width:100%">' +
      '<path d="M4 14 L76 14" stroke="' +
      t.accent +
      '" stroke-width="2.4" />' +
      '<rect x="0" y="10" width="8" height="8" fill="' +
      t.accent +
      '" />' +
      '<rect x="72" y="10" width="8" height="8" fill="' +
      t.accent +
      '" />' +
      '<circle cx="40" cy="14" r="5" fill="' +
      t.bg +
      '" stroke="' +
      t.accent +
      '" stroke-width="2.4" />' +
      '<path d="M40 26 L58 58 L50 90 L30 90 L22 58 Z" fill="' +
      t.bg +
      '" stroke="' +
      t.accent +
      '" stroke-width="3.2" stroke-linejoin="round" />' +
      '<path d="M40 26 L40 56" stroke="' +
      t.accent +
      '" stroke-width="2.4" />' +
      '<circle cx="40" cy="60" r="4.6" fill="none" stroke="' +
      t.accent +
      '" stroke-width="2.4" />' +
      '<rect x="26" y="90" width="28" height="12" fill="' +
      t.bg +
      '" stroke="' +
      t.accent +
      '" stroke-width="3.2" />' +
      "</svg></span>";
    html +=
      '<span class="rtp-abs rtp-par rtp-seal" style="--dp:-14"><svg viewBox="0 0 100 100" aria-hidden="true" style="max-width:none;width:100%">' +
      '<defs><path id="' +
      uid +
      'seal" d="M50 12 a38 38 0 1 1 -0.01 0" /></defs>' +
      '<circle cx="50" cy="50" r="47" fill="' +
      t.bg +
      '" />' +
      '<g class="rtp-spin rtp-spin-r rtp-loop"><text font-size="8.6" fill="' +
      t.accent +
      '" letter-spacing=".4" style="font-family:var(--rtp-heavy)"><textPath href="#' +
      uid +
      'seal" textLength="236" lengthAdjust="spacing">' +
      esc(ring) +
      "</textPath></text></g>" +
      '<circle cx="50" cy="50" r="5" fill="' +
      t.ink +
      '" />' +
      "</svg></span>";
    html +=
      '<span class="rtp-abs rtp-cursor"><span class="rtp-cursor-move" style="display:block"><span class="rtp-cursor-idle rtp-loop" style="display:block">' +
      '<svg viewBox="0 0 20 28" aria-hidden="true" style="max-width:none;width:100%;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))"><path d="M2 2 L2 23 L7.6 17.6 L11.4 26 L15.4 24.2 L11.6 16 L19 16 Z" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round" /></svg>' +
      "</span></span></span>";
    html += "</p>";
    return html;
  }

  const CUT_FONTS = [
    "var(--rtp-cond)", "var(--rtp-heavy)", "var(--rtp-fat)", "var(--rtp-serif)", "var(--rtp-heavy)", "var(--rtp-cond)", "var(--rtp-round)",
  ];

  function TakeCutout(c) {
    const r = rtpRand(c.word.length * 7 + 3);
    let html = '<div class="rtp-cut-row" aria-hidden="true">';
    chars(c.word.toUpperCase()).forEach((ch, k) => {
      const f = CUT_FONTS[Math.floor(r() * CUT_FONTS.length)];
      const big = 0.86 + r() * 0.34;
      const inv = k % 4 === 2 || r() < 0.08;
      const dots = !inv && r() < 0.34;
      const clip = rtpJag(k + 1, 6);
      const rz = (r() * 9 - 4.5).toFixed(1) + "deg";
      const ty = (r() * 0.16 - 0.08).toFixed(2) + "em";
      html +=
        '<span class="rtp-ch rtp-in" style="--i:' +
        k +
        '"><span class="rtp-cut" data-inv="' +
        inv +
        '" data-dots="' +
        dots +
        '" style="--clip:' +
        clip +
        ";--rz:" +
        rz +
        ";--ty:" +
        ty +
        ";font-family:" +
        f +
        ";font-size:" +
        big.toFixed(2) +
        'em">' +
        esc(ch) +
        "</span></span>";
    });
    html += '<span class="rtp-bars"><i /><i /><i /></span></div>';
    html += '<div class="rtp-foot rtp-in"><b>' + esc(c.tagline) + "</b><i>" + esc(c.handle) + "</i></div>";
    return html;
  }

  const SCENES = {
    sticker: TakeSticker,
    felt: TakeFelt,
    bubble: TakeBubble,
    script: TakeScript,
    stretch: TakeStretch,
    vector: TakeVector,
    cutout: TakeCutout,
  };

  /* ---------------- constants ---------------- */

  const ALL_TAKES = ["sticker", "felt", "bubble", "script", "stretch", "vector", "cutout"];
  const LABELS = {
    sticker: "Sticker",
    felt: "Felt",
    bubble: "Bubble",
    script: "Script",
    stretch: "Stretch",
    vector: "Vector",
    cutout: "Cut-out",
  };
  const THEMES = {
    sticker: { bg: "#161514", ink: "#f4f0e6", accent: "#e5432f", pop: [] },
    felt: {
      bg: "#15135c",
      ink: "#ffffff",
      accent: "#ff4f5e",
      pop: ["#2f6bff", "#ff8a1e", "#ff4fa8", "#2f6bff", "#ffcf2e", "#ff8a1e", "#8e4dff", "#ff4fa8", "#ffcf2e"],
    },
    bubble: {
      bg: "#19191b",
      ink: "#ffffff",
      accent: "#ff7fdc",
      pop: ["#ff7fdc", "#3d4dff", "#ff7fdc", "#ffd43b", "#3d4dff", "#ffd43b", "#b98bff", "#ff7fdc", "#3d4dff"],
    },
    script: { bg: "#3c80ee", ink: "#141414", accent: "#f3f3f1", pop: [] },
    stretch: { bg: "#7b4bd6", ink: "#111014", accent: "#ffffff", pop: [] },
    vector: { bg: "#2d2b7d", ink: "#d8f03c", accent: "#ffffff", pop: [] },
    cutout: { bg: "#0d0d0d", ink: "#0d0d0d", accent: "#f5f3ee", pop: [] },
  };
  const FONT_HREF =
    "https://fonts.googleapis.com/css2?family=Abril+Fatface&family=Anton&family=Archivo+Black&family=Caveat:wght@700&family=DM+Serif+Display&family=Rubik:wght@900&family=Shrikhand&family=Space+Mono:wght@400;700&family=Titan+One&display=swap";
  const FONT_PROBES = [
    '400 1em "Archivo Black"',
    '400 1em "Anton"',
    '400 1em "Titan One"',
    '400 1em "Shrikhand"',
    '900 1em "Rubik"',
    '400 1em "DM Serif Display"',
    '400 1em "Abril Fatface"',
    '700 1em "Caveat"',
    '400 1em "Space Mono"',
  ];

  const MIN_TAKE_MS = 640;
  const HOLD_MS = 900;
  const ZOOM_MS = 1100;
  const BOARD_MS = 1200;
  const SCATTER_MS = 1050;
  const MAX_STICKERS = 12;

  let activeStop = null;

  /* ---------------- main ---------------- */

  function startTypeRemixPreloader(opts, onComplete) {
    if (activeStop) return activeStop;
    opts = opts || {};

    const word = opts.word !== undefined ? opts.word : "PORTFOLIO";
    const name = opts.name !== undefined ? opts.name : "Josua Uuyuni";
    const discipline = opts.discipline !== undefined ? opts.discipline : "Software developer";
    const year = opts.year !== undefined ? opts.year : "2026";
    const period = opts.period !== undefined ? opts.period : "Windhoek, Namibia";
    const handle = opts.handle !== undefined ? opts.handle : "@Josua-dev";
    const roles = opts.roles && opts.roles.length ? opts.roles : ["Design"];
    const kicker = opts.kicker !== undefined ? opts.kicker : "A Design";
    const tagline = opts.tagline !== undefined ? opts.tagline : "Personal Project";
    const motto = opts.motto !== undefined ? opts.motto : "great day ahead";
    const moodboard = opts.moodboard !== false;
    const stickersOn = opts.stickers !== false;
    const hudOn = opts.hud !== false;
    const loop = !!opts.loop;
    const fontHref = opts.fontHref === undefined ? FONT_HREF : opts.fontHref;
    const height = opts.height || "100svh";
    const durationMs = opts.durationMs || 5000;
    const progressOpt = opts.progress;

    /* takes list: valid, de-duped, source order fallback */
    let takes = [];
    (opts.takes || []).forEach((id) => {
      if (ALL_TAKES.indexOf(id) > -1 && takes.indexOf(id) < 0) takes.push(id);
    });
    if (!takes.length) takes = ALL_TAKES.slice();
    const n = takes.length;

    function themeFor(id) {
      const over = (opts.themes && opts.themes[id]) || {};
      return Object.assign({}, THEMES[id], over);
    }

    const cleanWord = (word || "PORTFOLIO").trim() || "PORTFOLIO";
    const wordsOpt = Array.isArray(opts.words) ? opts.words : null;
    function wordFor(id) {
      const idx = takes.indexOf(id);
      const w = wordsOpt && idx > -1 ? wordsOpt[idx] : null;
      const s = (w != null ? String(w) : cleanWord).trim();
      return s || cleanWord;
    }
    function ctxFor(id) {
      const w = wordFor(id);
      const sp = rtpSplit(w);
      return { word: w, l1: sp[0], l2: sp[1], name: name, discipline: discipline, year: year, roles: roles, kicker: kicker, tagline: tagline, handle: handle, motto: motto };
    }

    /* reduced motion at mount: no DOM at all */
    let reduced = false;
    try {
      reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (e) {}
    if (reduced) {
      setTimeout(function () {
        if (onComplete) onComplete();
      }, 0);
      return function noop() {};
    }

    /* ---------------- state ---------------- */
    let phase = fontHref ? "fonts" : "load";
    let pct = 0;
    let take = 0;
    let zs = 3;
    let raf = 0;
    let timer = 0;
    let fontTimer = 0;
    let fontsDone = false;
    let active = true;
    let stopped = false;
    let completeFired = false;
    let dropId = 0;
    let dropCount = 0;
    const slidePool = {};

    /* ---------------- DOM skeleton (built once) ---------------- */
    const root = document.createElement("div");
    root.className = "rtp-root" + (opts.className ? " " + opts.className : "");
    root.style.height = height;
    document.body.appendChild(root);

    const gate = document.createElement("div");
    gate.className = "rtp-gate";
    gate.setAttribute("role", "progressbar");
    gate.setAttribute("aria-label", "Loading " + name + " — " + cleanWord.toLowerCase());
    gate.setAttribute("aria-valuemin", "0");
    gate.setAttribute("aria-valuemax", "100");
    gate.setAttribute("aria-valuenow", "0");
    root.appendChild(gate);

    let hudHtml = "";
    if (hudOn) {
      hudHtml =
        '<div class="rtp-hud" data-gone="false" aria-hidden="true">' +
        '<div class="rtp-hud-top"><span>' +
        esc(period) +
        "</span><span>" +
        esc(discipline) +
        "</span><span>" +
        esc(handle) +
        "</span></div>" +
        '<div class="rtp-hud-bot">' +
        '<span class="rtp-hud-take"></span>' +
        (stickersOn ? '<span class="rtp-hud-hint" data-off="false">Click anywhere — stick something</span>' : "") +
        '<span class="rtp-count">000<small>%</small></span>' +
        "</div>" +
        '<div class="rtp-bar" style="transform:scaleX(0)"></div>' +
        "</div>";
    }
    gate.innerHTML =
      '<div class="rtp-stage"></div>' +
      '<div class="rtp-board" style="--zs:3;--gap:10px;--rad:8px"></div>' +
      (stickersOn ? '<div class="rtp-drops" data-gone="false" aria-hidden="true"></div>' : "") +
      hudHtml +
      '<div class="rtp-grain rtp-loop" aria-hidden="true"></div>' +
      '<span class="rtp-sr" aria-live="polite"></span>';

    const stage = gate.querySelector(".rtp-stage");
    const board = gate.querySelector(".rtp-board");
    const dropsLayer = gate.querySelector(".rtp-drops");
    const hudEl = gate.querySelector(".rtp-hud");
    const hudTake = gate.querySelector(".rtp-hud-take");
    const hudHint = gate.querySelector(".rtp-hud-hint");
    const hudCount = gate.querySelector(".rtp-count");
    const hudBar = gate.querySelector(".rtp-bar");
    const srLive = gate.querySelector(".rtp-sr");

    function takeHtml(id, still) {
      const t = themeFor(id);
      const cw = ctxFor(id);
      const cn1 = Math.max(4, Array.from(cw.word).length);
      const cn2 = Math.max(3, Array.from(cw.l1).length, Array.from(cw.l2).length);
      return (
        '<div class="rtp-take rtp-t-' +
        id +
        '" data-still="' +
        still +
        '" style="--bg:' +
        t.bg +
        ";--ink:" +
        t.ink +
        ";--ac:" +
        t.accent +
        ";--n1:" +
        cn1 +
        ";--n2:" +
        cn2 +
        '" aria-hidden="true">' +
        SCENES[id](cw, t) +
        "</div>"
      );
    }

    function updateHudTake() {
      if (hudTake) hudTake.textContent = rtpTwo(take + 1) + " / " + rtpTwo(n) + " — " + LABELS[takes[take]];
    }

    function makeSlide(k) {
      const d = document.createElement("div");
      d.className = "rtp-slide";
      d.dataset.dir = String(k % 4);
      d.dataset.first = String(k === 0 && take === 0);
      d.innerHTML = takeHtml(takes[k], false);
      return d;
    }

    function syncSlides() {
      [take - 1, take].forEach((k) => {
        if (k >= 0 && !slidePool[k]) slidePool[k] = makeSlide(k);
      });
      Object.keys(slidePool).forEach((key) => {
        const idx = Number(key);
        const node = slidePool[idx];
        if (idx === take || idx === take - 1) {
          if (node.parentNode !== stage) stage.appendChild(node);
        } else {
          if (node.parentNode) node.parentNode.removeChild(node);
          delete slidePool[idx];
        }
      });
    }

    function buildBoard() {
      const slots = rtpBoard(n);
      board.style.setProperty("--zs", zs.toFixed(4));
      board.style.setProperty("--gap", "10px");
      board.style.setProperty("--rad", "8px");
      const frag = document.createDocumentFragment();
      slots.forEach((s, k) => {
        const col = k % 3;
        const row = Math.floor(k / 3);
        const centre = k === 4;
        const cell = document.createElement("div");
        cell.className = "rtp-cell";
        cell.style.setProperty("--sx", centre ? "0px" : (col - 1) * 70 + (k % 2 ? 6 : -6) + "vw");
        cell.style.setProperty("--sy", centre ? "70vh" : (row - 1) * 70 + 18 + "vh");
        cell.style.setProperty("--sr", centre ? "6deg" : (col - 1) * 14 + (row - 1) * 6 + (k % 2 ? 5 : -5) + "deg");
        cell.style.setProperty("--sd", (centre ? 180 : (Math.abs(col - 1) + Math.abs(row - 1)) * 50) + "ms");
        if (s.kind === "take") {
          cell.innerHTML = takeHtml(takes[s.take], true);
        } else if (s.kind === "index") {
          let rolesHtml = "";
          roles.slice(0, 4).forEach((role, j) => {
            rolesHtml += "<div><span>" + rtpTwo(j + 1) + "</span>" + esc(role) + "</div>";
          });
          cell.innerHTML =
            '<div class="rtp-tile rtp-tile-index" aria-hidden="true"><div class="rtp-tile-k"><span>Index</span><span>' +
            esc(year) +
            '</span></div><div class="rtp-tile-name">' +
            esc(name) +
            '</div><div class="rtp-tile-roles">' +
            rolesHtml +
            "</div></div>";
        } else {
          cell.innerHTML =
            '<div class="rtp-tile rtp-tile-count" aria-hidden="true"><div class="rtp-tile-k"><span>' +
            rtpTwo(n) +
            ' takes</span><span>Loaded</span></div><div class="rtp-tile-big">100</div><div class="rtp-tile-k"><span>Enter</span><span>↗</span></div></div>';
        }
        frag.appendChild(cell);
      });
      board.appendChild(frag);
    }

    /* ---------------- phase machine ---------------- */

    function syncPhaseDom() {
      const loading = phase === "load" || phase === "hold";
      const showBoard = phase === "zoom" || phase === "board" || phase === "scatter";
      gate.dataset.phase = phase;
      gate.dataset.stick = String(stickersOn && loading);
      gate.dataset.loop = String(loop);
      stage.style.display = loading ? "" : "none";
      board.style.display = showBoard ? "" : "none";
      board.dataset.phase = phase;
      if (hudEl) hudEl.dataset.gone = String(showBoard);
      if (dropsLayer) dropsLayer.dataset.gone = String(!loading);
      if (hudHint) hudHint.dataset.off = String(dropCount > 0 || !loading);
      srLive.textContent = loading || phase === "fonts" ? "" : "Loaded";
    }

    function finishOnce() {
      if (completeFired) return;
      completeFired = true;
      if (onComplete) onComplete();
      stop();
    }

    function afterHold() {
      if (!active) return;
      if (!moodboard) {
        setPhase("scatter");
        return;
      }
      const b = root.getBoundingClientRect();
      zs = rtpZoom(b.width, b.height, Math.max(6, Math.min(14, b.width / 110)));
      buildBoard();
      setPhase(reduced ? "board" : "zoom");
    }

    function setPhase(p) {
      phase = p;
      syncPhaseDom();
      if (p === "hold") {
        timer = window.setTimeout(afterHold, HOLD_MS);
      } else if (p === "zoom") {
        timer = window.setTimeout(function () {
          setPhase("board");
        }, ZOOM_MS);
      } else if (p === "board") {
        timer = window.setTimeout(
          function () {
            setPhase("scatter");
          },
          BOARD_MS + (loop ? 600 : 0)
        );
      } else if (p === "scatter") {
        timer = window.setTimeout(
          function () {
            if (loop) {
              restart();
              return;
            }
            phase = "done";
            finishOnce();
          },
          moodboard ? SCATTER_MS + 260 : 700
        );
      }
    }

    function restart() {
      Object.keys(slidePool).forEach((key) => {
        const node = slidePool[key];
        if (node.parentNode) node.parentNode.removeChild(node);
        delete slidePool[key];
      });
      if (dropsLayer) dropsLayer.innerHTML = "";
      dropCount = 0;
      dropId = 0;
      if (board) board.innerHTML = "";
      startLoad();
    }

    /* ---------------- load loop ---------------- */

    let shown = 0;
    let cur = 0;
    let last = 0;
    let t0 = 0;

    function loadTick(now) {
      if (!active || phase !== "load") return;
      const dur = Math.max(1500, durationMs);
      const gapMs = MIN_TAKE_MS;
      let target;
      if (progressOpt === undefined) {
        target = rtpSimulated((now - t0) / dur);
      } else {
        target = Math.max(0, Math.min(100, Number(progressOpt) || 0));
      }
      shown = Math.max(shown, shown + (target - shown) * 0.14);
      if (target >= 100 && shown > 99.5) shown = 100;
      pct = shown;
      if (hudCount) hudCount.innerHTML = rtpPad(shown) + "<small>%</small>";
      if (hudBar) hudBar.style.transform = "scaleX(" + (shown / 100).toFixed(4) + ")";
      gate.setAttribute("aria-valuenow", String(Math.floor(shown)));
      if (rtpTakeAt(shown, n) > cur && now - last >= gapMs) {
        cur += 1;
        take = cur;
        last = now;
        syncSlides();
        updateHudTake();
      }
      if (shown >= 100 && cur >= n - 1 && now - last >= gapMs) {
        setPhase("hold");
        return;
      }
      raf = requestAnimationFrame(loadTick);
    }

    function startLoad() {
      shown = 0;
      cur = 0;
      take = 0;
      pct = 0;
      last = performance.now();
      t0 = last;
      setPhase("load");
      syncSlides();
      updateHudTake();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(loadTick);
    }

    /* ---------------- pointer ---------------- */

    const pointer = { raf: 0, x: 0, y: 0 };
    function onMove(e) {
      if (!active || reduced) return;
      const b = root.getBoundingClientRect();
      pointer.x = ((e.clientX - b.left) / b.width) * 2 - 1;
      pointer.y = ((e.clientY - b.top) / b.height) * 2 - 1;
      if (pointer.raf) return;
      pointer.raf = requestAnimationFrame(function () {
        pointer.raf = 0;
        root.style.setProperty("--rtp-px", pointer.x.toFixed(3));
        root.style.setProperty("--rtp-py", pointer.y.toFixed(3));
      });
    }
    function onLeave() {
      root.style.setProperty("--rtp-px", "0");
      root.style.setProperty("--rtp-py", "0");
    }
    function onDown(e) {
      if (!active || !stickersOn || !(phase === "load" || phase === "hold")) return;
      const b = root.getBoundingClientRect();
      const id = ++dropId;
      const kind = DROP_KINDS[(id - 1) % DROP_KINDS.length];
      const x = ((e.clientX - b.left) / b.width) * 100;
      const y = ((e.clientY - b.top) / b.height) * 100;
      const rot = Math.round(Math.random() * 36 - 18);
      const span = document.createElement("span");
      span.className = "rtp-drop";
      span.style.left = x + "%";
      span.style.top = y + "%";
      span.style.rotate = rot + "deg";
      span.innerHTML = stickerSvg(DROPS[kind], "", "width:100%");
      dropsLayer.appendChild(span);
      dropCount += 1;
      while (dropsLayer.children.length > MAX_STICKERS) {
        dropsLayer.removeChild(dropsLayer.firstChild);
        dropCount -= 1;
      }
      if (hudHint) hudHint.dataset.off = "true";
    }
    gate.addEventListener("pointermove", onMove);
    gate.addEventListener("pointerleave", onLeave);
    gate.addEventListener("pointerdown", onDown);

    /* ---------------- fonts ---------------- */

    function goFonts() {
      if (fontsDone || !active) return;
      fontsDone = true;
      if (fontTimer) window.clearTimeout(fontTimer);
      startLoad();
    }

    syncPhaseDom();
    updateHudTake();

    if (!fontHref) {
      fontsDone = true;
      startLoad();
    } else {
      if (!document.querySelector('link[data-rtp-fonts="' + fontHref + '"]')) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = fontHref;
        link.setAttribute("data-rtp-fonts", fontHref);
        document.head.appendChild(link);
      }
      fontTimer = window.setTimeout(goFonts, 1600);
      const fonts = document.fonts;
      if (fonts && fonts.load) {
        Promise.all(
          FONT_PROBES.map((f) =>
            fonts.load(f).catch(function () {
              return null;
            })
          )
        )
          .then(goFonts)
          .catch(goFonts);
      } else {
        goFonts();
      }
    }

    /* ---------------- stop ---------------- */

    function stop() {
      if (stopped) return;
      stopped = true;
      active = false;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(pointer.raf);
      if (timer) window.clearTimeout(timer);
      if (fontTimer) window.clearTimeout(fontTimer);
      gate.removeEventListener("pointermove", onMove);
      gate.removeEventListener("pointerleave", onLeave);
      gate.removeEventListener("pointerdown", onDown);
      if (root.parentNode) root.parentNode.removeChild(root);
      if (activeStop === stop) activeStop = null;
    }

    activeStop = stop;
    return stop;
  }

  window.startTypeRemixPreloader = startTypeRemixPreloader;
})();
