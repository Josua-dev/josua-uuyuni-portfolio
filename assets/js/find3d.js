import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

// Abstract scene: a phone over search ripples, selection moving down a list. No product details.
export function mountFind(host) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
  catch { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;pointer-events:none';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const rig = new THREE.Group(); scene.add(rig);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x6fb59a, 2));
  const sun = new THREE.DirectionalLight(0xffffff, 2); sun.position.set(-4, 6, 8); scene.add(sun);
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.4, ...o });

  const rounded = (w, h, r) => {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
  };
  const phone = new THREE.Group(); rig.add(phone);
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(rounded(2.3, 4.6, 0.34), { depth: 0.2, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3, curveSegments: 16 }), mat(0x121916, { metalness: 0.3 }));
  body.position.z = -0.24; phone.add(body);

  const c = document.createElement('canvas'); c.width = 512; c.height = 1064;
  const g = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const rr = (x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  let shown = -1;
  const paint = n => {
    if (n === shown) return; shown = n;
    g.clearRect(0, 0, 512, 1064); rr(0, 0, 512, 1064, 68, '#ffffff');
    rr(176, 26, 160, 34, 17, '#121916'); rr(44, 112, 270, 34, 12, '#121916'); rr(44, 166, 340, 18, 9, '#cfd8d4');
    rr(36, 226, 440, 82, 41, '#eef3f1'); g.strokeStyle = '#7d8c85'; g.lineWidth = 7;
    g.beginPath(); g.arc(86, 264, 17, 0, 7); g.moveTo(98, 277); g.lineTo(112, 291); g.stroke();
    for (let i = 0; i < 4; i++) {
      const y = 340 + i * 138, on = i === n;
      rr(36, y, 440, 118, 30, on ? '#0c7a55' : '#f2f5f4');
      g.fillStyle = on ? '#fff' : '#cfd8d4'; g.beginPath(); g.arc(94, y + 59, 27, 0, 7); g.fill();
      rr(142, y + 34, 200, 20, 10, on ? '#fff' : '#9aa9a2'); rr(142, y + 70, 130, 16, 8, on ? '#a9dcc8' : '#cfd8d4');
      if (on) { g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); g.moveTo(398, y + 60); g.lineTo(415, y + 77); g.lineTo(446, y + 42); g.stroke(); }
    }
    rr(36, 920, 440, 94, 47, '#121916'); rr(176, 959, 160, 16, 8, '#fff');
    tex.needsUpdate = true;
  };
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.14, 4.45), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  screen.position.z = 0.012; phone.add(screen);

  // ripples and floating markers
  const ripples = [0, 1, 2].map(() => {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.985, 1, 96), new THREE.MeshBasicMaterial({ color: 0x0c7a55, transparent: true, depthWrite: false }));
    m.position.z = -0.9; rig.add(m); return m;
  });
  const dots = [[-2.5, 1.4, 0.3, 0.3], [2.4, 1.9, -0.4, 0.22], [-2.1, -1.5, -0.2, 0.2], [2.6, -0.8, 0.6, 0.36]].map(([x, y, z, r], i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 32), mat(i === 3 ? 0xf2b134 : 0x0c7a55, { roughness: 0.25 }));
    m.position.set(x, y, z); rig.add(m); return { m, y, i };
  });

  let mx = 0, my = 0, raf = 0, visible = true;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
  function draw(ms) {
    const t = still ? 2 : ms / 1000;
    paint(Math.floor(t / 1.4) % 4);
    phone.rotation.set(0.04 + my * 0.2, -0.34 + mx * 0.45 + Math.sin(t * 0.6) * 0.08, 0.1);
    phone.position.y = Math.sin(t * 1.1) * 0.08;
    ripples.forEach((r, i) => { const k = (t * 0.22 + i / 3) % 1; r.scale.setScalar(1.2 + k * 2.4); r.material.opacity = (1 - k) * 0.55; });
    dots.forEach(d => d.m.position.y = d.y + Math.sin(t * 1.3 + d.i * 2) * 0.14);
    renderer.render(scene, camera);
    if (!still && visible) raf = requestAnimationFrame(draw);
  }
  const size = () => {
    const w = host.clientWidth || 600, h = host.clientHeight || 460;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    const tan = Math.tan(THREE.MathUtils.degToRad(15));
    camera.position.z = Math.max(5.6 / (2 * tan), 6.4 / (2 * tan * camera.aspect));
    camera.updateProjectionMatrix(); cancelAnimationFrame(raf); draw(performance.now());
  };
  new ResizeObserver(size).observe(host);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; cancelAnimationFrame(raf); if (visible) draw(performance.now()); }).observe(host);
}
document.querySelectorAll('[data-find-3d]').forEach(mountFind);
