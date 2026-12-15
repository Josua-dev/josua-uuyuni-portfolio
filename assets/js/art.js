/* =========================================================================
   PROJECT COVER ART — hand-built vector illustrations, one per project,
   depicting what each repository does. Not screenshots: set `image` on a
   project in data.js to replace its artwork with a real screenshot.
   ========================================================================= */
(function () {
  "use strict";
  const W = 1600, H = 1100;
  const C = { cobalt: "#0039e6", ink: "#0b0b0c", sand: "#ece4d6", sand2: "#d9ccb4", wash: "#f2f2ee", sky: "#e3e9fb", navy: "#0a1230", mute: "#8a8a90" };
  const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const svg = (bg, body, cls = "") =>
    `<svg class="art ${cls}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${H}" fill="${bg}"/>${body}</svg>`;
  const rr = (x, y, w, h, r, f, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${extra}/>`;
  const shadow = `<defs><filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="30" stdDeviation="40" flood-color="#000" flood-opacity=".18"/></filter></defs>`;
  const browser = (x, y, w, h, fill, bar, inner) =>
    `<g filter="url(#sh)">${rr(x, y, w, h, 18, fill)}${rr(x, y, w, 52, 18, bar)}<rect x="${x}" y="${y + 34}" width="${w}" height="18" fill="${bar}"/>
     <circle cx="${x + 30}" cy="${y + 26}" r="7" fill="#ff5f57"/><circle cx="${x + 54}" cy="${y + 26}" r="7" fill="#febc2e"/><circle cx="${x + 78}" cy="${y + 26}" r="7" fill="#28c840"/>
     ${rr(x + w / 2 - 160, y + 15, 320, 22, 11, "rgba(127,127,127,.18)")}${inner}</g>`;

  const ART = {
    archive() {
      const shelves = [0, 1, 2, 3].map((row) => Array.from({ length: 9 }, (_, i) => {
        const h = 120 + ((i * 37 + row * 23) % 60), hit = row === 1 && i === 5;
        return rr(150 + i * 62, 230 + row * 200 - h, 48, h, 6, hit ? C.cobalt : ["#2a2b33", "#3a3b44", "#1d1e24"][(i + row) % 3], hit ? 'class="a-blink2"' : "");
      }).join("") + rr(130, 230 + row * 200, 620, 10, 3, "#4a4c55")).join("");
      const msgs = [[0, 360, "#2a2b33"], [1, 280, C.cobalt], [0, 320, "#2a2b33"], [1, 240, C.cobalt]].map(([me, w, f], i) =>
        `<g class="a-rise" style="--i:${i}">${rr(me ? 1420 - w : 940, 300 + i * 130, w, 90, 22, f)}${rr((me ? 1420 - w : 940) + 26, 326 + i * 130, w - 90, 12, 6, "rgba(255,255,255,.75)")}${rr((me ? 1420 - w : 940) + 26, 352 + i * 130, (w - 90) * 0.6, 12, 6, "rgba(255,255,255,.45)")}</g>`).join("");
      const beam = `<path d="M490 450 C 640 450, 760 360, 930 430" stroke="${C.cobalt}" stroke-width="4" fill="none" stroke-dasharray="10 12" class="a-dash"/>`;
      return svg("#0d0e13", `${shadow}${shelves}${beam}<g filter="url(#sh)">${rr(900, 200, 560, 700, 26, "#15161c")}${rr(940, 230, 200, 18, 9, "#6d6d75")}${msgs}${rr(930, 820, 500, 56, 28, "#22232a")}<circle cx="1400" cy="848" r="18" fill="${C.cobalt}"/></g>`);
    },
    phone() {
      const px = 610, py = 150, pw = 380, ph = 800;
      const items = [0, 1, 2, 3].map((i) => {
        const y = py + 250 + i * 118, hit = i === 1;
        return `<g class="a-rise" style="--i:${i}">${rr(px + 28, y, pw - 56, 96, 18, hit ? C.cobalt : "#f3f4f8")}
          <circle cx="${px + 76}" cy="${y + 48}" r="22" fill="${hit ? "#fff" : "#dfe3ee"}"/>
          ${rr(px + 112, y + 30, 150, 12, 6, hit ? "rgba(255,255,255,.95)" : "#c9cdd8")}${rr(px + 112, y + 54, 96, 10, 5, hit ? "rgba(255,255,255,.55)" : "#e1e4ec")}
          ${hit ? `<path d="M${px + 300} ${y + 48} l12 12 l24 -26" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : rr(px + 292, y + 40, 40, 16, 8, "#e1e4ec")}</g>`;
      }).join("");
      const coins = [[330, 300, 70], [1240, 760, 90], [1300, 260, 46], [300, 820, 52]].map(([x, y, r], i) =>
        `<g class="a-float" style="--i:${i}"><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="3"/><circle cx="${x}" cy="${y}" r="${r * 0.62}" fill="rgba(255,255,255,.14)"/></g>`).join("");
      return svg(C.cobalt, `${shadow}
        <g opacity=".14" stroke="#fff" fill="none">${[220, 340, 470].map((r) => `<circle cx="800" cy="550" r="${r * 1.4}" stroke-width="2"/>`).join("")}</g>${coins}
        <g filter="url(#sh)" transform="rotate(-6 800 550)">${rr(px - 14, py - 14, pw + 28, ph + 28, 64, "#0b0b0c")}${rr(px, py, pw, ph, 52, "#fff")}
          ${rr(px + pw / 2 - 60, py + 18, 120, 26, 13, "#0b0b0c")}
          ${rr(px + 28, py + 84, 190, 22, 11, C.ink)}${rr(px + 28, py + 120, 260, 14, 7, "#c9cdd8")}
          ${rr(px + 28, py + 162, pw - 56, 56, 28, "#f3f4f8")}<circle cx="${px + 62}" cy="${py + 190}" r="11" fill="none" stroke="${C.mute}" stroke-width="4"/>
          ${items}
          ${rr(px + 28, py + ph - 92, pw - 56, 60, 30, C.ink)}${rr(px + pw / 2 - 60, py + ph - 68, 120, 12, 6, "rgba(255,255,255,.8)")}</g>`);
    },

    map(variant) {
      const r = rng(variant ? 7 : 3);
      const contours = Array.from({ length: 11 }, (_, i) => {
        const cx = 300 + i * 20, cy = 900 - i * 8, rx = 200 + i * 95, ry = 120 + i * 60;
        return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(-12 ${cx} ${cy})"/>`;
      }).join("");
      const road = "M-40 860 C 260 820, 420 640, 640 600 S 980 640, 1120 420 S 1420 180, 1680 140";
      const pins = [[380, 735, 0], [700, 600, 1], [1010, 560, 0], [1180, 360, 2], [1440, 220, 0]].map(([x, y, s], i) => {
        const col = s === 1 ? C.cobalt : s === 2 ? "#e2531d" : C.ink;
        return `<g class="a-pin" style="--i:${i}"><circle cx="${x}" cy="${y}" r="34" fill="${col}" opacity=".16" class="a-pulse"/>
          <path d="M${x} ${y} c-26 -34 -40 -52 -40 -74 a40 40 0 0 1 80 0 c0 22 -14 40 -40 74z" fill="${col}"/><circle cx="${x}" cy="${y - 76}" r="14" fill="#fff"/></g>`;
      }).join("");
      const panel = variant
        ? `<g filter="url(#sh)">${rr(1060, 640, 400, 300, 22, "#fff")}<g transform="translate(1140 700)"><ellipse cx="120" cy="20" rx="110" ry="28" fill="${C.ink}"/><rect x="10" y="20" width="220" height="140" fill="${C.ink}"/><ellipse cx="120" cy="160" rx="110" ry="28" fill="${C.ink}"/><ellipse cx="120" cy="70" rx="110" ry="28" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="3"/><ellipse cx="120" cy="115" rx="110" ry="28" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="3"/></g></g>`
        : `<g filter="url(#sh)" class="a-rise">${rr(1040, 610, 440, 320, 22, "#fff")}${rr(1080, 650, 120, 30, 15, C.cobalt)}${rr(1080, 706, 300, 16, 8, C.ink)}${rr(1080, 738, 220, 12, 6, "#c9c3b6")}
          ${["#0b0b0c", "#0b0b0c", C.cobalt, "#e7e2d8"].map((f, i) => rr(1080 + i * 92, 800, 80, 10, 5, f)).join("")}
          ${rr(1080, 840, 360, 52, 14, C.wash)}<circle cx="1110" cy="866" r="12" fill="${C.cobalt}"/>${rr(1134, 860, 180, 12, 6, "#c9c3b6")}</g>`;
      const dots = Array.from({ length: 40 }, () => `<circle cx="${(r() * W) | 0}" cy="${(r() * H) | 0}" r="${(2 + r() * 3) | 0}" fill="${C.sand2}"/>`).join("");
      return svg(C.sand, `${shadow}<g fill="none" stroke="${C.sand2}" stroke-width="2.5">${contours}</g>${dots}
        <path d="${road}" stroke="#1d1d1f" stroke-width="46" fill="none" stroke-linecap="round"/>
        <path d="${road}" stroke="#fff" stroke-width="4" fill="none" stroke-dasharray="28 26" class="a-dash"/>${pins}${panel}`);
    },

    dashboard() {
      const x = 170, y = 140, w = 1260, h = 830;
      const bars = [0.45, 0.72, 0.38, 0.9, 0.6, 0.55, 0.8].map((v, i) =>
        `<rect class="a-bar" style="--i:${i}" x="${x + 330 + i * 62}" y="${y + 720 - v * 300}" width="38" height="${v * 300}" rx="6" fill="${i === 3 ? C.cobalt : "#d5d7de"}"/>`).join("");
      const rows = [0, 1, 2, 3, 4].map((i) => `${rr(x + 830, y + 430 + i * 62, 380, 46, 10, i === 0 ? "#eef1fd" : "#f6f6f8")}<circle cx="${x + 856}" cy="${y + 453 + i * 62}" r="8" fill="${["#28a361", C.cobalt, "#e2a11d", "#28a361", C.mute][i]}"/>${rr(x + 878, y + 446 + i * 62, 140, 12, 6, "#b9bcc6")}${rr(x + 1090, y + 446 + i * 62, 90, 12, 6, "#d9dbe2")}`).join("");
      const tiles = [0, 1, 2, 3].map((i) => `${rr(x + 300 + i * 235, y + 110, 215, 130, 16, i === 0 ? C.ink : "#f6f6f8")}${rr(x + 324 + i * 235, y + 140, 70, 12, 6, i === 0 ? "#6d6d75" : "#c7c9d1")}${rr(x + 324 + i * 235, y + 172, 110, 36, 8, i === 0 ? "#fff" : C.ink)}`).join("");
      const inner = `${rr(x, y + 52, 260, h - 52, 0, "#12131a")}${rr(x + 30, y + 90, 150, 22, 6, "#fff")}
        ${[0, 1, 2, 3, 4].map((i) => rr(x + 30, y + 160 + i * 56, i === 1 ? 200 : 170, 14, 7, i === 1 ? C.cobalt : "#3a3b44")).join("")}
        ${tiles}${rr(x + 300, y + 270, 500, 520, 16, "#fff", 'stroke="#ececf0" stroke-width="2"')}${rr(x + 330, y + 300, 160, 16, 8, C.ink)}${bars}
        ${rr(x + 830, y + 270, 380, 140, 16, "#fff", 'stroke="#ececf0" stroke-width="2"')}
        <g transform="translate(${x + 920} ${y + 340})"><circle r="48" fill="none" stroke="#e6e7ec" stroke-width="22"/><circle r="48" fill="none" stroke="${C.cobalt}" stroke-width="22" stroke-dasharray="190 302" transform="rotate(-90)" class="a-ring"/></g>
        ${rr(x + 1000, y + 316, 160, 14, 7, "#c7c9d1")}${rr(x + 1000, y + 346, 110, 14, 7, "#e1e2e8")}${rows}`;
      return svg(C.ink, `${shadow}<g opacity=".08" stroke="#fff">${Array.from({ length: 20 }, (_, i) => `<line x1="${i * 84}" y1="0" x2="${i * 84}" y2="${H}"/>`).join("")}</g>${browser(x, y, w, h, "#fbfbfc", "#e9e9ee", inner)}`);
    },

    chart() {
      const r = rng(11), n = 12, s = 52, ox = 160, oy = 200;
      let cells = "";
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const v = i === j ? 1 : Math.abs(Math.sin(i * 1.7 + j * 0.9) * 0.6 + (r() - 0.5) * 0.5);
        cells += `<rect x="${ox + j * s}" y="${oy + i * s}" width="${s - 4}" height="${s - 4}" rx="6" fill="${C.cobalt}" fill-opacity="${Math.min(1, v).toFixed(2)}" class="a-cell" style="--i:${(i + j) % 12}"/>`;
      }
      const list = [0.71, 0.69, 0.68, 0.66, 0.64, 0.61, 0.58].map((v, i) =>
        `<g class="a-rise" style="--i:${i}"><circle cx="1000" cy="${262 + i * 92}" r="18" fill="${i === 0 ? C.cobalt : "#e3e3df"}"/>${rr(1036, 250 + i * 92, 200, 14, 7, C.ink)}${rr(1036, 274 + i * 92, 120, 10, 5, "#c9c9c3")}
          <rect x="1270" y="${252 + i * 92}" width="${v * 260}" height="20" rx="10" fill="${i === 0 ? C.cobalt : "#cfd3df"}" class="a-grow" style="--i:${i}"/></g>`).join("");
      const reel = `<g class="a-spin"><circle cx="1380" cy="930" r="120" fill="none" stroke="${C.ink}" stroke-width="16"/>${[0, 60, 120, 180, 240, 300].map((a) => `<circle cx="${1380 + Math.cos((a * Math.PI) / 180) * 62}" cy="${930 + Math.sin((a * Math.PI) / 180) * 62}" r="26" fill="${C.ink}"/>`).join("")}<circle cx="1380" cy="930" r="14" fill="${C.ink}"/></g>`;
      return svg(C.wash, `${shadow}${cells}<g>${rr(950, 170, 600, 700, 24, "#fff", 'filter="url(#sh)"')}${rr(1000, 200, 220, 18, 9, C.mute)}${list}</g>${reel}`);
    },

    iso() {
      const iso = (x, y, z) => [800 + (x - y) * 0.866, 600 + (x + y) * 0.5 - z];
      const block = (x, y, w, d, h, i) => {
        const p = (a, b, c) => iso(a, b, c).map((v) => v.toFixed(1)).join(",");
        const top = [p(x, y, h), p(x + w, y, h), p(x + w, y + d, h), p(x, y + d, h)].join(" ");
        const left = [p(x, y + d, 0), p(x + w, y + d, 0), p(x + w, y + d, h), p(x, y + d, h)].join(" ");
        const right = [p(x + w, y, 0), p(x + w, y + d, 0), p(x + w, y + d, h), p(x + w, y, h)].join(" ");
        let win = "";
        for (let k = 1; k * 36 < h - 10; k++) { const a = iso(x + 10, y + d, k * 36), b = iso(x + w - 10, y + d, k * 36); win += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#ffd58a" stroke-opacity=".55" stroke-width="3"/>`; }
        return `<g class="a-build" style="--i:${i}"><polygon points="${right}" fill="#1b2a5c"/><polygon points="${left}" fill="#24387a"/><polygon points="${top}" fill="#5a75d6"/>${win}</g>`;
      };
      const ground = [iso(-420, -420, 0), iso(420, -420, 0), iso(420, 420, 0), iso(-420, 420, 0)].map((q) => q.join(",")).join(" ");
      const grid = Array.from({ length: 15 }, (_, i) => { const t = -420 + i * 60; const a = iso(t, -420, 0), b = iso(t, 420, 0), c = iso(-420, t, 0), d = iso(420, t, 0); return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/><line x1="${c[0]}" y1="${c[1]}" x2="${d[0]}" y2="${d[1]}"/>`; }).join("");
      const blocks = [[-300, -300, 180, 140, 120], [-60, -320, 140, 200, 220], [160, -260, 200, 120, 90], [-320, 0, 160, 220, 160], [-80, 40, 220, 160, 300], [200, 0, 140, 260, 140], [-200, 260, 300, 100, 70], [180, 300, 160, 80, 110]]
        .sort((a, b) => a[0] + a[1] - (b[0] + b[1])).map((b, i) => block(...b, i)).join("");
      const path = "M120 980 C 360 700, 520 160, 1000 120 S 1500 420, 1520 760";
      return svg(C.navy, `<radialGradient id="glow" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#2a3f9a" stop-opacity=".8"/><stop offset="1" stop-color="${C.navy}" stop-opacity="0"/></radialGradient><rect width="${W}" height="${H}" fill="url(#glow)"/>
        <polygon points="${ground}" fill="#121c45"/><g stroke="#2b3b7c" stroke-width="1.5">${grid}</g>${blocks}
        <path d="${path}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="10 14" class="a-dash" opacity=".7"/>
        <g><circle r="16" fill="#fff"/><circle r="34" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="3"/><animateMotion dur="9s" repeatCount="indefinite" path="${path}"/></g>`);
    },

    web() {
      const x = 180, y = 130, w = 1240, h = 860;
      const inner = `${rr(x + 50, y + 84, 130, 26, 6, C.cobalt)}${[0, 1, 2, 3].map((i) => rr(x + 560 + i * 130, y + 90, 96, 14, 7, i === 1 ? C.ink : "#c5c8d2")).join("")}${rr(x + w - 190, y + 78, 140, 40, 20, C.ink)}
        <g filter="url(#sh)" class="a-rise">${rr(x + 620, y + 130, 560, 250, 16, "#fff")}${[0, 1, 2].map((c) => [0, 1, 2, 3].map((r) => rr(x + 650 + c * 175, y + 165 + r * 48, r === 0 ? 120 : 140, r === 0 ? 16 : 12, 6, r === 0 ? C.ink : "#d6d8df")).join("")).join("")}</g>
        ${rr(x + 50, y + 200, 480, 54, 10, C.ink)}${rr(x + 50, y + 270, 400, 54, 10, C.ink)}${rr(x + 50, y + 360, 420, 16, 8, "#b8bbc6")}${rr(x + 50, y + 390, 340, 16, 8, "#b8bbc6")}
        ${rr(x + 50, y + 450, 170, 52, 26, C.cobalt)}${rr(x + 236, y + 450, 170, 52, 26, "none", `stroke="${C.ink}" stroke-width="3"`)}
        <rect x="${x + 44}" y="${y + 444}" width="182" height="64" rx="32" fill="none" stroke="${C.cobalt}" stroke-width="4" stroke-dasharray="6 6" class="a-focus"/>
        ${[0, 1, 2].map((i) => `${rr(x + 50 + i * 390, y + 570, 360, 240, 16, "#f3f4f8")}<circle cx="${x + 100 + i * 390}" cy="${y + 630}" r="26" fill="${i === 0 ? C.cobalt : C.ink}"/>${rr(x + 80 + i * 390, y + 690, 220, 16, 8, C.ink)}${rr(x + 80 + i * 390, y + 724, 280, 12, 6, "#c5c8d2")}${rr(x + 80 + i * 390, y + 748, 240, 12, 6, "#c5c8d2")}`).join("")}`;
      return svg(C.sky, `${shadow}${browser(x, y, w, h, "#fff", "#eceef4", inner)}`);
    },

    folio() {
      const x = 200, y = 130, w = 1200, h = 860;
      const inner = `${rr(x + 50, y + 90, 140, 16, 8, C.ink)}${[0, 1, 2].map((i) => rr(x + w - 330 + i * 100, y + 90, 70, 14, 7, "#9b9ba1")).join("")}
        ${rr(x + 50, y + 180, 900, 92, 14, C.ink)}${rr(x + 50, y + 290, 760, 92, 14, C.ink)}${rr(x + 50, y + 400, 520, 92, 14, "#b9b9bf")}
        ${[0, 1, 2].map((i) => `<g class="a-rise" style="--i:${i}">${rr(x + 50 + i * 375, y + 540, 350, 240, 12, [C.wash, C.ink, C.cobalt][i])}${rr(x + 50 + i * 375, y + 796, 180, 14, 7, C.ink)}</g>`).join("")}`;
      return svg("#e9e9e4", `${shadow}${browser(x, y, w, h, "#fff", "#efefea", inner)}`);
    },

    terminal() {
      const x = 220, y = 150, w = 1160, h = 800;
      const L = (i, parts) => { let cx = x + 60; return parts.map(([len, col]) => { const s = rr(cx, y + 110 + i * 52, len, 20, 4, col); cx += len + 18; return s; }).join(""); };
      const G = "#3ad17a", Y = "#e9c46a", B = "#6e9bff", D = "#4a4c55", Wt = "#e9e9ee";
      const lines = [[[300, Wt]], [[820, D]], [[60, B], [260, Wt]], [[60, B], [200, Wt]], [[60, B], [240, Wt]], [[60, B], [180, Wt]], [[60, B], [300, Wt]], [[820, D]], [[160, Y], [140, Wt], [120, G]], [[140, Y], [220, Wt]], [[110, G], [90, Wt]]];
      const body = lines.map((p, i) => `<g class="a-type" style="--i:${i}">${L(i, p)}</g>`).join("");
      const keypad = `<g transform="translate(1240 620)" filter="url(#sh)">${rr(0, 0, 250, 330, 24, "#d8dbe3")}${[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => rr(26 + c * 70, 26 + r * 72, 58, 58, 12, r === 3 && c === 2 ? "#28a361" : r === 3 && c === 0 ? "#e2531d" : "#fff")).join("")).join("")}</g>`;
      return svg(C.ink, `${shadow}<g filter="url(#sh)">${rr(x, y, w, h, 18, "#15161b")}${rr(x, y, w, 52, 18, "#24252c")}<rect x="${x}" y="${y + 34}" width="${w}" height="18" fill="#24252c"/>
        <circle cx="${x + 30}" cy="${y + 26}" r="7" fill="#ff5f57"/><circle cx="${x + 54}" cy="${y + 26}" r="7" fill="#febc2e"/><circle cx="${x + 78}" cy="${y + 26}" r="7" fill="#28c840"/>${body}
        <rect x="${x + 60}" y="${y + 110 + 11 * 52}" width="18" height="26" fill="${G}" class="a-caret"/></g>${keypad}`);
    },

    queue() {
      const people = Array.from({ length: 7 }, (_, i) => {
        const x = 200 + i * 150, on = i === 0;
        return `<g class="a-q" style="--i:${i}"><circle cx="${x}" cy="610" r="44" fill="${on ? C.cobalt : C.ink}" opacity="${1 - i * 0.1}"/><path d="M${x - 70} 800 a70 90 0 0 1 140 0z" fill="${on ? C.cobalt : C.ink}" opacity="${1 - i * 0.1}"/>
          ${rr(x - 40, 860, 80, 46, 10, on ? C.cobalt : "#fff", `stroke="${on ? C.cobalt : "#d6d6d0"}" stroke-width="2"`)}${rr(x - 22, 876, 44, 14, 7, on ? "#fff" : "#b8b8b2")}</g>`;
      }).join("");
      return svg(C.wash, `${shadow}<line x1="120" y1="800" x2="1500" y2="800" stroke="#d6d6d0" stroke-width="3"/>
        <g filter="url(#sh)">${rr(1150, 220, 340, 260, 22, C.ink)}${rr(1190, 260, 120, 16, 8, "#6d6d75")}${rr(1190, 300, 220, 90, 14, C.cobalt, 'class="a-blink2"')}${rr(1190, 414, 160, 14, 7, "#6d6d75")}</g>
        ${rr(1220, 520, 200, 280, 0, "#e2e2dc")}${rr(1180, 500, 280, 30, 8, C.ink)}<path d="M1100 610 l60 0 m-22 -20 l22 20 l-22 20" stroke="${C.cobalt}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round" class="a-nudge"/>${people}`);
    },

    docs() {
      const sheets = [0, 1, 2, 3].map((i) => {
        const x = 260 + i * 210, y = 220 + i * 70, rot = -8 + i * 5;
        return `<g transform="rotate(${rot} ${x + 200} ${y + 280})" filter="url(#sh)"><g class="a-rise" style="--i:${i}">${rr(x, y, 400, 560, 18, "#fff")}${rr(x + 36, y + 44, 70, 70, 14, [C.cobalt, C.ink, "#28a361", "#e2a11d"][i])}
          ${rr(x + 36, y + 140, 230, 20, 10, C.ink)}${[0, 1, 2, 3, 4, 5].map((k) => rr(x + 36, y + 190 + k * 40, 320 - (k % 3) * 50, 12, 6, "#d6dae6")).join("")}
          ${i === 3 ? [0, 1, 2].map((k) => `<rect x="${x + 36}" y="${y + 440 + k * 36}" width="22" height="22" rx="5" fill="${C.cobalt}"/><path d="M${x + 41} ${y + 451 + k * 36} l5 5 l9 -10" stroke="#fff" stroke-width="3" fill="none"/>${rr(x + 72, y + 446 + k * 36, 200, 10, 5, "#d6dae6")}`).join("") : ""}</g></g>`;
      }).join("");
      const atom = `<g transform="translate(1340 860)"><g class="a-spin-slow"><ellipse rx="130" ry="46" fill="none" stroke="${C.cobalt}" stroke-width="5"/><ellipse rx="130" ry="46" fill="none" stroke="${C.cobalt}" stroke-width="5" transform="rotate(60)"/><ellipse rx="130" ry="46" fill="none" stroke="${C.cobalt}" stroke-width="5" transform="rotate(120)"/><circle r="18" fill="${C.ink}"/></g></g>`;
      return svg(C.sky, `${shadow}${sheets}${atom}`);
    },

    ttt() {
      const g = (cx, cy, s, sw, board) => {
        let out = `<g stroke="${C.ink}" stroke-width="${sw}" stroke-linecap="round" fill="none"><line x1="${cx - s / 6}" y1="${cy - s / 2}" x2="${cx - s / 6}" y2="${cy + s / 2}"/><line x1="${cx + s / 6}" y1="${cy - s / 2}" x2="${cx + s / 6}" y2="${cy + s / 2}"/><line x1="${cx - s / 2}" y1="${cy - s / 6}" x2="${cx + s / 2}" y2="${cy - s / 6}"/><line x1="${cx - s / 2}" y1="${cy + s / 6}" x2="${cx + s / 2}" y2="${cy + s / 6}"/></g>`;
        board.split("").forEach((m, k) => {
          const x = cx + ((k % 3) - 1) * (s / 3), y = cy + (((k / 3) | 0) - 1) * (s / 3), q = s / 10;
          if (m === "X") out += `<path d="M${x - q} ${y - q} L${x + q} ${y + q} M${x + q} ${y - q} L${x - q} ${y + q}" stroke="${C.ink}" stroke-width="${sw}" stroke-linecap="round"/>`;
          if (m === "O") out += `<circle cx="${x}" cy="${y}" r="${q * 1.1}" fill="none" stroke="${C.cobalt}" stroke-width="${sw}"/>`;
        });
        return out;
      };
      const kids = [["XO.X.O...", 260], ["XO.XO....", 640], ["XOXX.O...", 960], ["XO.X.OX..", 1340]];
      const edges = kids.map(([, x], i) => `<path d="M800 410 C 800 560, ${x} 540, ${x} 660" stroke="${i === 3 ? C.cobalt : "#c8c8c2"}" stroke-width="${i === 3 ? 6 : 3}" fill="none" class="a-draw" style="--i:${i}"/>`).join("");
      return svg("#fbfbf8", `${edges}${g(800, 270, 260, 13, "XO.X.O...")}${kids.map(([b, x], i) => `<g class="a-rise" style="--i:${i}">${g(x, 800, 200, 9, b)}<text x="${x}" y="950" text-anchor="middle" font-family="ui-monospace,Menlo,monospace" font-size="30" fill="${i === 3 ? C.cobalt : C.mute}">${["0", "0", "−1", "+1"][i]}</text></g>`).join("")}`);
    },

    net() {
      const r = rng(5), layers = [6, 9, 9, 9, 6], xs = [220, 520, 800, 1080, 1380];
      const pos = layers.map((n, li) => Array.from({ length: n }, (_, k) => [xs[li], 550 + (k - (n - 1) / 2) * 92]));
      let lines = "";
      for (let li = 0; li < pos.length - 1; li++) pos[li].forEach(([x1, y1]) => pos[li + 1].forEach(([x2, y2]) => {
        const v = r(); lines += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${v > 0.85 ? "#6e9bff" : "#fff"}" stroke-opacity="${v > 0.85 ? 0.75 : 0.07}" stroke-width="${v > 0.85 ? 2.5 : 1.5}"/>`;
      }));
      const nodes = pos.flat().map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="13" fill="${i % 7 === 0 ? C.cobalt : "#fff"}" class="a-twinkle" style="--i:${i % 9}"/>`).join("");
      const tokens = [0, 1, 2, 3, 4, 5].map((i) => rr(140 + i * 60, 1000, 46, 46, 8, i === 5 ? C.cobalt : "#2a2b33")).join("");
      return svg("#07080c", `${lines}${nodes}${tokens}${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => rr(520 + i * 70, 70, 56, 56, 6, C.cobalt, `fill-opacity="${(0.15 + (i % 4) * 0.22).toFixed(2)}"`)).join("")}`);
    },

    particles() {
      const r = rng(9);
      const dots = Array.from({ length: 900 }, (_, i) => {
        const a = r() * Math.PI * 2, d = Math.pow(r(), 0.75) * 700, x = 800 + Math.cos(a) * d * 1.3, y = 550 + Math.sin(a) * d * 0.8;
        const col = ["#fff", "#6e9bff", C.cobalt, "#b9a4ff"][(r() * 4) | 0];
        return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(2 + r() * 6).toFixed(1)}" fill="${col}" class="a-twinkle" style="--i:${i % 9}"/>`;
      }).join("");
      return svg("#030308", `<radialGradient id="neb" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#3a2a9a" stop-opacity=".55"/><stop offset=".5" stop-color="#0039e6" stop-opacity=".18"/><stop offset="1" stop-color="#030308" stop-opacity="0"/></radialGradient><rect width="${W}" height="${H}" fill="url(#neb)"/>${dots}<circle cx="800" cy="550" r="10" fill="#fff"/>`);
    },
  };

  window.coverArt = function (p) {
    if (p.art === "map2") return ART.map(true);
    return (ART[p.art] || ART.folio)();
  };
})();
