import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

// A slice of road: pothole reported, coned off, patched. Loops every 9 seconds.
export function mountRoad(host) {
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
  pill.style.cssText = 'position:absolute;left:50%;bottom:24px;transform:translateX(-50%);white-space:nowrap;background:#fff;border-radius:99px;padding:10px 18px;font:600 14px system-ui,sans-serif;color:#17120f;box-shadow:0 8px 24px #7a2e1022';
  pill.setAttribute('aria-hidden', 'true');
  host.appendChild(pill);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-5, 5, 4, -4, 0.1, 100);
  camera.position.set(10, 9, 12); camera.lookAt(0, 0, 0);
  const rig = new THREE.Group(); scene.add(rig);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xc98f70, 1.9));
  const sun = new THREE.DirectionalLight(0xffffff, 2.1); sun.position.set(2, 10, 6); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 });
  scene.add(sun);

  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
  const add = (geo, m, x = 0, y = 0, z = 0, parent = rig) => {
    const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o;
  };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

  // irregular pothole outline, shared by the hole and the patch
  const outline = [1, .78, 1.08, .86, .95, 1.15, .8, 1.02, .9, 1.1, .82].map((r, i, a) => {
    const t = i / a.length * Math.PI * 2; return new THREE.Vector2(Math.cos(t) * r * 1.1, Math.sin(t) * r * 0.8);
  });
  const flat = (shape, depth) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }).rotateX(-Math.PI / 2);

  // road layers
  add(box(8, 0.7, 4.6), mat(0x8a4f32), 0, -1.15, 0);
  add(box(8, 0.35, 4.6), mat(0xc9ab87), 0, -0.625, 0);
  const slab = new THREE.Shape([[-4, -2.3], [4, -2.3], [4, 2.3], [-4, 2.3]].map(([x, y]) => new THREE.Vector2(x, y)));
  slab.holes.push(new THREE.Path(outline));
  add(flat(slab, 0.45), mat(0x34333a), 0, -0.45, 0);
  for (const z of [-2.05, 2.05]) add(box(8, 0.012, 0.09), mat(0xffffff), 0, 0.007, z);
  for (const x of [-3.2, -1.9, 1.9, 3.2]) add(box(0.7, 0.012, 0.11), mat(0xf2b134), x, 0.007, -1.1);
  for (let i = 0; i < 9; i++) { // loose rubble inside the hole
    const a = i * 2.4, r = 0.15 + (i % 4) * 0.12;
    add(new THREE.DodecahedronGeometry(0.07 + (i % 3) * 0.025), mat(0x55504d), Math.cos(a) * r, -0.4, Math.sin(a) * r * 0.7);
  }

  // fresh asphalt that rises to fill the hole
  const patch = add(flat(new THREE.Shape(outline), 1), mat(0x66636d, { roughness: 0.7 }), 0, -0.45, 0);

  const cones = [[-1.35, 0.75], [-0.55, 1.15], [0.75, 1.1], [1.4, -0.45], [-1.25, -0.7]].map(([x, z]) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); rig.add(g);
    const orange = mat(0xee5a1e, { roughness: 0.5 });
    add(box(0.38, 0.06, 0.38), orange, 0, 0.03, 0, g);
    add(new THREE.CylinderGeometry(0.045, 0.15, 0.55, 24), orange, 0, 0.33, 0, g);
    add(new THREE.CylinderGeometry(0.082, 0.106, 0.13, 24), mat(0xffffff), 0, 0.34, 0, g);
    return g;
  });

  const pinMat = mat(0xe4521f, { roughness: 0.35 });
  const pin = new THREE.Group(); rig.add(pin);
  add(new THREE.ConeGeometry(0.27, 0.75, 32), pinMat, 0, 0.37, 0, pin).rotation.x = Math.PI;
  add(new THREE.SphereGeometry(0.34, 32, 24), pinMat, 0, 0.9, 0, pin);
  add(new THREE.SphereGeometry(0.13, 24, 16), mat(0xffffff), 0.17, 0.97, 0.21, pin);

  const states = [['Reported', '#e4521f'], ['In progress', '#d99a12'], ['Completed', '#2f7d55']];
  const ease = (v, a, b) => THREE.MathUtils.smoothstep(v, a, b);
  let mx = 0, raf = 0, visible = true, shown = -1;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - 0.5; }, { passive: true });

  function draw(ms) {
    const t = still ? 4.3 : (ms / 1000) % 9;
    const n = t < 3 ? 0 : t < 6 ? 1 : 2;
    if (n !== shown) {
      shown = n; pinMat.color.set(states[n][1]);
      pill.innerHTML = `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:8px;background:${states[n][1]}"></span>Pothole report: ${states[n][0]}`;
    }
    cones.forEach((c, i) => {
      const down = ease(t, 2.6 + i * 0.12, 3.3 + i * 0.12), up = ease(t, 6.2 + i * 0.1, 6.9 + i * 0.1);
      c.visible = down > 0 && up < 1;
      c.position.y = (1 - down) * 3 + up * 3;
      c.scale.setScalar(Math.max(0.001, 1 - up));
    });
    const fill = ease(t, 3.6, 5.8) * (1 - ease(t, 8.5, 9));
    patch.visible = fill > 0.01; patch.scale.y = Math.max(0.001, fill * 0.455);
    pin.position.y = 0.55 + Math.abs(Math.sin(t * 2.6)) * (n === 0 ? 0.35 : 0.1);
    rig.rotation.y += (mx * 0.35 - rig.rotation.y) * (still ? 1 : 0.05);
    renderer.render(scene, camera);
    if (!still && visible) raf = requestAnimationFrame(draw);
  }

  const size = () => {
    const w = host.clientWidth || 600, h = host.clientHeight || 460, a = w / h;
    renderer.setSize(w, h, false);
    const half = Math.max(3.9, 5.5 / a); // keep the whole block in frame
    Object.assign(camera, { left: -half * a, right: half * a, top: half, bottom: -half });
    camera.updateProjectionMatrix(); cancelAnimationFrame(raf); draw(performance.now());
  };
  new ResizeObserver(size).observe(host);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; cancelAnimationFrame(raf); if (visible) draw(performance.now()); }).observe(host);
}
document.querySelectorAll('[data-road-3d]').forEach(mountRoad);
