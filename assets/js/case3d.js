/* MOJ Case Tracking 3D card stage — one case file moving across the four
   statuses in the app: Open, Active, Pending, Closed. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

function mountCase(host) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
  catch { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;pointer-events:none';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);
  const pill = document.createElement('div');
  pill.style.cssText = 'position:absolute;left:50%;bottom:24px;transform:translateX(-50%);white-space:nowrap;background:#fff;border-radius:99px;padding:10px 18px;font:600 14px system-ui,sans-serif;color:#17140c;box-shadow:0 8px 24px #6b4f0022';
  pill.setAttribute('aria-hidden', 'true'); host.appendChild(pill);

  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-5, 5, 4, -4, 0.1, 100);
  camera.position.set(6, 9, 13); camera.lookAt(0, 0.4, 0);
  const rig = new THREE.Group(); scene.add(rig);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xcbb477, 1.9));
  const sun = new THREE.DirectionalLight(0xffffff, 2); sun.position.set(-3, 10, 6); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 }); scene.add(sun);
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o });
  const box = (w, h, d, m, x, y, z, parent = rig) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true; parent.add(o); return o;
  };
  const label = (text, w, h) => {
    const c = document.createElement('canvas'); c.width = w * 200; c.height = h * 200;
    const g = c.getContext('2d'); g.fillStyle = '#17140c'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `700 ${c.height * 0.55}px system-ui, sans-serif`; g.fillText(text, c.width / 2, c.height / 2);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
    m.rotation.x = -Math.PI / 2; rig.add(m); return m;
  };

  const states = ['Open', 'Active', 'Pending', 'Closed'], colors = ['#2457c5', '#c99a14', '#d9601f', '#2f7d55'];
  const xs = [-3.3, -1.1, 1.1, 3.3];
  const wood = mat(0x2a2418);
  const lamps = xs.map((x, i) => {
    box(1.9, 0.14, 2.5, mat(0xfffaf0), x, 0, 0);
    for (const dx of [-0.92, 0.92]) box(0.07, 0.34, 2.5, wood, x + dx, 0.17, 0);
    box(1.9, 0.34, 0.07, wood, x, 0.17, -1.22);
    for (let k = 0; k < [3, 2, 1, 4][i]; k++) // older files already in each tray
      box(1.45, 0.09, 1.85, mat(k % 2 ? 0xd9c28a : 0xe6d3a3), x + (k % 2) * 0.05, 0.12 + k * 0.095, 0);
    label(states[i], 1.7, 0.5).position.set(x, 0.02, 1.75);
    return box(1.2, 0.08, 0.12, mat(0xd8cfb6), x, 0.02, 2.15);
  });

  const file = new THREE.Group(); rig.add(file);
  const gold = mat(0xd4a017, { roughness: 0.5 });
  box(1.55, 0.07, 1.95, gold, 0, 0, 0, file);
  box(0.6, 0.07, 0.22, gold, -0.4, 0, -1.08, file);
  box(1.4, 0.05, 1.75, mat(0xffffff), 0, 0.06, 0.03, file);
  box(1.55, 0.05, 1.95, gold, 0, 0.11, 0, file);
  box(1.0, 0.01, 0.55, mat(0xfffaf0), 0, 0.14, -0.25, file);
  for (const [w, z] of [[0.75, -0.37], [0.55, -0.13]]) box(w, 0.01, 0.08, wood, 0, 0.15, z, file);

  let mx = 0, raf = 0, visible = true, shown = -1;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - 0.5; }, { passive: true });
  const rest = i => 0.15 + [3, 2, 1, 4][i] * 0.095;
  function draw(ms) {
    const t = still ? 1 : (ms / 1000) % 8, i = Math.floor(t / 2), f = t % 2;
    const j = Math.min(i + 1, 3), k = i < 3 ? THREE.MathUtils.smoothstep(f, 1.25, 2) : 0;
    file.position.set(THREE.MathUtils.lerp(xs[i], xs[j], k), THREE.MathUtils.lerp(rest(i), rest(j), k) + Math.sin(k * Math.PI) * 1.5, 0);
    file.rotation.z = -Math.sin(k * Math.PI) * 0.18;
    // drop a fresh file into Open when the loop restarts
    if (i === 0 && f < 0.5) file.position.y += (1 - THREE.MathUtils.smoothstep(f, 0, 0.5)) * 2;
    const at = k > 0.5 ? j : i;
    if (at !== shown) {
      shown = at;
      lamps.forEach((l, n) => l.material.color.set(n === at ? colors[n] : '#d8cfb6'));
      pill.innerHTML = `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:8px;background:${colors[at]}"></span>Sample case: ${states[at]}`;
    }
    rig.rotation.y += (mx * 0.25 - rig.rotation.y) * (still ? 1 : 0.05);
    renderer.render(scene, camera);
    if (!still && visible) raf = requestAnimationFrame(draw);
  }
  const size = () => {
    const w = host.clientWidth || 600, h = host.clientHeight || 460, a = w / h;
    renderer.setSize(w, h, false);
    const half = Math.max(3.2, 5.1 / a);
    Object.assign(camera, { left: -half * a, right: half * a, top: half, bottom: -half });
    camera.updateProjectionMatrix(); cancelAnimationFrame(raf); draw(performance.now());
  };
  new ResizeObserver(size).observe(host);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; cancelAnimationFrame(raf); if (visible) draw(performance.now()); }).observe(host);
}
document.querySelectorAll('[data-case-3d]').forEach(mountCase);
