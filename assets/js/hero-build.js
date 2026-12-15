// The visitor's cursor assembles the portrait from pieces. A ghost cursor takes over if nobody moves.
(() => {
  const fig = document.querySelector('.jh-photo'), img = fig && fig.querySelector('img'), hero = document.getElementById('hero');
  if (!img || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas'), again = document.createElement('button');
  if (!cv.getContext('2d')) return;
  cv.className = 'jh-cv'; cv.setAttribute('aria-hidden', 'true');
  again.className = 'jh-again'; again.type = 'button'; again.textContent = '↻ Build me again'; again.hidden = true;
  const PAD = 90, COLS = 30, ROWS = 38;
  const g = cv.getContext('2d');
  let w, h, dpr, tiles = [], raf = 0, start = 0, moved = -1e9, mouse = null, ghostT = 0, last = 0, done = false;

  function layout() {
    w = img.offsetWidth; h = img.offsetHeight; dpr = Math.min(devicePixelRatio, 2);
    cv.width = (w + PAD * 2) * dpr; cv.height = (h + PAD * 2) * dpr;
    cv.style.cssText = `position:absolute;left:${-PAD}px;top:${-PAD}px;width:${w + PAD * 2}px;height:${h + PAD * 2}px;pointer-events:none;z-index:1`;
  }
  function reset() {
    layout(); tiles = []; done = false; ghostT = 0; start = last = performance.now(); mouse = null; moved = -1e9;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const a = Math.random() * Math.PI * 2, d = 30 + Math.random() * 110;
      tiles.push({ c, r, dx: Math.cos(a) * d, dy: Math.sin(a) * d, z: Math.random() * 2 - 1, spin: (Math.random() - .5) * 5, p: 0, on: false, seed: Math.random() * 7 });
    }
    fig.classList.add('building'); again.hidden = true; cv.hidden = false;
    cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
  }
  function finish() { done = true; fig.classList.remove('building'); cv.hidden = true; again.hidden = false; }
  function arch() {
    const R = Math.min(220, w / 2), s = 24;
    g.beginPath(); g.moveTo(0, R); g.arcTo(0, 0, R, 0, R); g.arcTo(w, 0, w, R, R);
    g.arcTo(w, h, w - s, h, s); g.arcTo(0, h, 0, h - s, s); g.closePath();
  }
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const elapsed = (now - start) / 1000, user = mouse && now - moved < 1500;
    const curs = [];
    if (elapsed > .6) ghostT = Math.min(1, ghostT + dt / 5);
    if (elapsed > .6 && ghostT < 1) {
      const sw5 = (u, n) => { const r = Math.min(n - 1, Math.floor(u * n)), k = u * n - r; return [r, r % 2 ? 1 - k : k]; };
      let [r0, k0] = sw5(ghostT, 5), [r1, k1] = sw5(ghostT, 5), [r2, k2] = sw5(ghostT, 5);
      curs.push({ x: w * k0, y: h * (r0 + .5) / 5, name: 'Frontend', col: '#0c7a55' });
      curs.push({ x: w * k1, y: h * (1 - (r1 + .5) / 5), name: 'Backend', col: '#f2622e' });
      curs.push({ x: w * (r2 + .5) / 5, y: h * k2, name: 'Database', col: '#6d3fd6' });
    }
    if (user) curs.push({ x: mouse.x, y: mouse.y, col: '#0038e8', me: true });
    const tw = w / COLS, th = h / ROWS, sw = img.naturalWidth / COLS, sh = img.naturalHeight / ROWS;
    const radius = w * .19, all = ghostT >= 1 || elapsed > 14;
    g.setTransform(dpr, 0, 0, dpr, PAD * dpr, PAD * dpr); g.clearRect(-PAD, -PAD, w + PAD * 2, h + PAD * 2);
    g.strokeStyle = '#0038e833'; g.setLineDash([6, 8]); arch(); g.stroke(); g.setLineDash([]);
    let landed = 0; const flying = [], settled = [];
    for (const t of tiles) {
      const x = (t.c + .5) * tw, y = (t.r + .5) * th;
      if (!t.on && (all || curs.some(c => Math.hypot(c.x - x, c.y - y) < radius))) t.on = true;
      if (t.on) t.p = Math.min(1, t.p + dt * (1.3 + (t.z + 1) * .4));
      if (t.p === 1) { landed++; settled.push(t); } else flying.push(t);
    }
    g.save(); arch(); g.clip();
    for (const t of settled) g.drawImage(img, t.c * sw, t.r * sh, sw, sh, t.c * tw, t.r * th, tw + .6, th + .6);
    g.restore();
    flying.sort((a, b) => a.p - b.p || a.z - b.z);
    for (const t of flying) {
      const e = 1 - Math.pow(1 - t.p, 3), left = 1 - e;
      const bob = Math.sin(now / 900 + t.seed) * 5 * left;
      const depth = 1 + t.z * .8 * left + Math.sin(e * Math.PI) * .9; // nearer the viewer mid-flight
      g.save();
      g.translate((t.c + .5) * tw + t.dx * left, (t.r + .5) * th + t.dy * left + bob);
      g.rotate(t.spin * left);
      g.scale(depth * Math.max(.15, Math.abs(Math.cos(t.spin * left * 1.6))), depth);
      g.globalAlpha = t.on ? .45 + .55 * e : .2;
      g.drawImage(img, t.c * sw, t.r * sh, sw, sh, -tw / 2, -th / 2, tw, th);
      if (t.on) { g.strokeStyle = '#0038e8'; g.lineWidth = 1 / depth; g.strokeRect(-tw / 2, -th / 2, tw, th); }
      g.restore();
    }
    for (const cur of curs) {
      g.save(); g.translate(cur.x, cur.y);
      g.fillStyle = cur.col; g.strokeStyle = '#fff'; g.lineWidth = 2;
      g.beginPath(); [[0, 0], [0, 23], [6, 18], [10, 27], [15, 25], [11, 16], [19, 16]].forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b));
      g.closePath(); g.stroke(); g.fill();
      const text = cur.me ? `Building Josua ${Math.floor(landed / tiles.length * 100)}%` : cur.name;
      g.font = '600 12px system-ui, sans-serif';
      const bw = g.measureText(text).width + 18, bx = cur.x + bw + 20 > w + PAD ? -bw : 18;
      g.fillStyle = cur.col; g.beginPath(); g.roundRect(bx, 28, bw, 24, 12); g.fill();
      g.fillStyle = '#fff'; g.fillText(text, bx + 9, 44);
      g.restore();
    }
    if (landed === tiles.length) finish(); else raf = requestAnimationFrame(frame);
  }
  const point = e => {
    const r = img.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (x > -PAD && x < r.width + PAD && y > -PAD && y < r.height + PAD) { mouse = { x, y }; moved = performance.now(); } else mouse = null;
  };
  const boot = () => {
    fig.append(cv, again); reset();
    hero.addEventListener('pointermove', point, { passive: true });
    hero.addEventListener('pointerdown', point, { passive: true });
    again.addEventListener('click', reset);
    let lw = img.offsetWidth;
    new ResizeObserver(() => { if (img.offsetWidth !== lw) { lw = img.offsetWidth; if (!done) { layout(); } } }).observe(img);
  };
  img.decode().then(boot).catch(() => {});
})();
