/* Ask the Archive 3D card stage — bookshelf scene, mounted on [data-archive-3d].
   Rendered pausing off-screen; static frame under prefers-reduced-motion. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

// Drop-in: any element with data-archive-3d gets the scene, sized to that element.
function mountArchive(host) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
  catch { return () => {}; } // no WebGL: leave the element empty
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;pointer-events:none';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const rig = new THREE.Group(); scene.add(rig);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xb9aee0, 1.9));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(-4, 7, 8); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 6;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  scene.add(sun);

  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, ...o });
  const shelfMat = mat(0x3b2f4a), pick = mat(0xf2622e, { roughness: 0.35 });
  const spines = [0x6d3fd6, 0x8b5cf6, 0xa78bfa, 0x3b2f4a, 0xf4efe6].map(c => mat(c));
  const box = (w, h, d, m, parent) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    b.castShadow = b.receiveShadow = true; parent.add(b); return b;
  };

  // curved shelf of volumes (seeded so it looks the same every load)
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const shelf = new THREE.Group(); shelf.position.set(-1.35, 0, 0); rig.add(shelf);
  const R = 9, arc = x => ({ z: R - Math.sqrt(R * R - x * x) - 0.6, ry: -Math.asin(x / R) });
  let hero;
  [-1.55, 0, 1.55].forEach((y, row) => {
    for (let x = -1.9; x <= 1.9; x += 0.3) {
      const plank = box(0.31, 0.09, 0.95, shelfMat, shelf);
      plank.position.set(x, y - 0.6, arc(x).z); plank.rotation.y = arc(x).ry;
    }
    for (let x = -1.85; x < 1.85;) {
      const w = 0.13 + rnd() * 0.13, h = 0.8 + rnd() * 0.4, cx = x + w / 2;
      const isHero = row === 1 && !hero && cx > 0.3;
      const book = box(w, isHero ? 1.15 : h, 0.72, isHero ? pick : spines[Math.floor(rnd() * spines.length)], shelf);
      book.position.set(cx, y - 0.555 + (isHero ? 1.15 : h) / 2, arc(cx).z);
      book.rotation.y = arc(cx).ry;
      if (isHero) hero = book;
      x += w + 0.025;
    }
  });
  const home = hero.position.clone();

  // answer card, drawn on a canvas
  const c = document.createElement('canvas'); c.width = 720; c.height = 900;
  const g = c.getContext('2d');
  const rr = (x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  rr(0, 0, 720, 900, 56, '#ffffff');
  rr(150, 60, 510, 120, 36, '#6d3fd6');
  g.fillStyle = '#fff'; g.font = '600 40px system-ui, sans-serif'; g.fillText('Ask the archive…', 195, 134);
  [560, 600, 480, 590, 370].forEach((w, i) => rr(60, 260 + i * 62, w, 24, 12, i ? '#d9d6e8' : '#17171c'));
  ['Cited page', 'Cited page'].forEach((t, i) => {
    rr(60 + i * 310, 640, 290, 180, 28, '#efeafd');
    rr(90 + i * 310, 670, 46, 58, 8, '#f2622e');
    g.fillStyle = '#17171c'; g.font = '600 34px system-ui, sans-serif'; g.fillText(t, 90 + i * 310, 782);
  });
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const card = new THREE.Group(); rig.add(card);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 3.375),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  face.castShadow = true; card.add(face);

  // loose pages travelling from the volume to the card
  const pageMat = mat(0xffffff, { side: THREE.DoubleSide, roughness: 0.8 });
  const pages = Array.from({ length: 7 }, () => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.44), pageMat);
    p.castShadow = true; rig.add(p); return p;
  });

  let mx = 0, my = 0, raf = 0, visible = true;
  const move = e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; };
  addEventListener('pointermove', move, { passive: true });

  function draw(ms) {
    const t = still ? 2.6 : ms / 1000;
    rig.rotation.y += (-0.12 + mx * 0.35 - rig.rotation.y) * (still ? 1 : 0.06);
    rig.rotation.x += (0.06 + my * 0.2 - rig.rotation.x) * (still ? 1 : 0.06);
    const out = THREE.MathUtils.smoothstep(Math.sin(t * 0.9), -0.6, 0.6);
    hero.position.set(home.x, home.y + out * 0.08, home.z + 0.2 + out * 0.85);
    card.position.set(1.95, Math.sin(t * 1.1) * 0.08 - 0.1, 1.25);
    card.rotation.set(0, -0.3, Math.sin(t * 0.7) * 0.015);
    const from = hero.position.clone().add(shelf.position), to = card.position;
    pages.forEach((p, i) => {
      const k = (t * 0.22 + i / pages.length) % 1;
      p.position.lerpVectors(from, to, k);
      p.position.y += Math.sin(k * Math.PI) * (0.9 + (i % 3) * 0.3);
      p.position.z += Math.sin(k * Math.PI) * 0.7;
      p.rotation.set(k * 2 + i, k * 3, i * 0.5);
      p.scale.setScalar(Math.min(1, Math.sin(k * Math.PI) * 2));
    });
    renderer.render(scene, camera);
    if (!still && visible) raf = requestAnimationFrame(draw);
  }

  const size = () => {
    const w = host.clientWidth || 600, h = host.clientHeight || 460;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // pull back on narrow boxes so nothing is cropped
    camera.position.set(0, 0.2, Math.max(13, 7.8 / (2 * Math.tan(THREE.MathUtils.degToRad(15)) * camera.aspect)));
    camera.updateProjectionMatrix();
    cancelAnimationFrame(raf); draw(performance.now());
  };
  const ro = new ResizeObserver(size); ro.observe(host);
  // stop rendering when scrolled out of view
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting; cancelAnimationFrame(raf); if (visible) draw(performance.now());
  });
  io.observe(host);

  return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener('pointermove', move); renderer.dispose(); renderer.domElement.remove(); };
}

document.querySelectorAll('[data-archive-3d]').forEach(mountArchive);
