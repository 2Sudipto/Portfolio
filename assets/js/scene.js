import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
export { THREE };
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const mix = (a, b, t) => a + (b - a) * t;
export function stage(canvas, { fov = 30, env = 0.6, exposure = 1, maxDpr = 2 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 120);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = env;
  pm.dispose();
  const onSize = [];
  const size = () => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(
      w < 800 ? Math.min(devicePixelRatio, 2) : Math.min(maxDpr, Math.max(devicePixelRatio, w > 1700 ? 1.3 : 1.6)),
    );
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    onSize.forEach((f) => f(w, h));
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(size).observe(canvas);
  return { renderer, scene, camera, size, onSize };
}
export function loop(canvas, frame) {
  let on = true,
    last = performance.now();
  new IntersectionObserver((e) => (on = e[0].isIntersecting)).observe(canvas);
  const tick = (now) => {
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (on && !document.hidden) frame(dt, now / 1000);
  };
  requestAnimationFrame(tick);
}

export function follow(get) {
  let v = get();
  return (dt) => {
    const t = get();
    v = still ? t : v + (t - v) * (1 - Math.exp(-dt * 7));
    if (Math.abs(t - v) < 1e-4) v = t;
    return v;
  };
}

export const M = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, metalness: 0, ...o });
export const add = (p, g, m, x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(g, m);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  p.add(o);
  return o;
};
export const rb = (w, h, d, r = 0.03) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
export const inst = (p, g, m, list, shadow = true) => {
  const o = new THREE.InstancedMesh(g, m, list.length),
    t = new THREE.Matrix4();
  list.forEach((v, i) => o.setMatrixAt(i, t.makeTranslation(...v)));
  o.castShadow = shadow;
  o.receiveShadow = true;
  p.add(o);
  return o;
};
export const paint = (w, h, draw) => {
  const k = document.createElement('canvas');
  k.width = w;
  k.height = h;
  draw(k.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(k);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
};
export const label = (
  p,
  txt,
  w,
  h,
  x,
  y,
  z,
  { font = 'Hanken Grotesk', fg = '#fff', size = 0.62, align = 'left', weight = 700 } = {},
) => {
  const t = paint(1024, Math.round((1024 * h) / w), (c, W, H) => {
    c.fillStyle = fg;
    c.font = `${weight} ${H * size}px "${font}"`;
    c.textBaseline = 'middle';
    c.textAlign = align;
    c.fillText(txt, align === 'left' ? 4 : W / 2, H * 0.54);
  });
  const o = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }),
  );
  o.position.set(x, y, z);
  p.add(o);
  return o;
};
