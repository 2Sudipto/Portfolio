import { THREE, stage, loop, follow, smooth, mix, still, M, add, rb, inst, label as lab, paint } from './scene.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
const canvas = document.getElementById('gl'),
  F = 'Hanken Grotesk';
const fontsReady = Promise.all(['600', '700', '800'].map((w) => document.fonts.load(`${w} 60px "${F}"`))).catch(() => {});
await Promise.race([fontsReady, new Promise((done) => setTimeout(done, 2500))]);
const S = stage(canvas, { fov: 24, env: 0.6, exposure: 1.04, maxDpr: 1.75 }),
  { scene, camera, renderer } = S;
const lamp = (c, p, pos, shadow) => {
  const l = new THREE.DirectionalLight(c, p);
  l.position.set(...pos);
  if (shadow) {
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    Object.assign(l.shadow.camera, { left: -8, right: 8, top: 8, bottom: -6, near: 1, far: 36 });
    l.shadow.radius = 7;
    l.shadow.blurSamples = 18;
    l.shadow.bias = -0.0006;
    l.shadow.normalBias = 0.03;
  }
  scene.add(l);
};
lamp(0xfff8ee, 2.5, [-6, 12, 9], true);
lamp(0xe6efff, 0.7, [9, 4, 7]);
lamp(0xffffff, 0.9, [-4, 5, -9]);

const grain = paint(512, 512, (c, w, h) => {
  const d = c.createImageData(w, h);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = 150 + Math.random() * 105;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
    d.data[i + 3] = 255;
  }
  c.putImageData(d, 0, 0);
});
grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
grain.repeat.set(3, 3);
grain.colorSpace = THREE.NoColorSpace;
const coat = (color, o = {}) => M(color, { roughness: 0.62, roughnessMap: grain, bumpMap: grain, bumpScale: 0.25, ...o });
const frame = coat('#3A414B', { roughness: 0.55, metalness: 0.3 }),
  dark = coat('#5A626E', { metalness: 0.25 }),
  black = coat('#3E454F', { metalness: 0.2, roughness: 0.7 }),
  light = coat('#F5F6F8', { roughness: 0.5 }),
  steel = M('#C2C6CB', { metalness: 1, roughness: 0.32 }),
  zinc = M('#9BA1A8', { metalness: 0.9, roughness: 0.42 }),
  hole = M('#07090B', { roughness: 0.95 }),
  gold = M('#D2A544', { metalness: 1, roughness: 0.35 }),
  rubber = M('#15171A', { roughness: 0.85 }),
  accent = M('#1D4FD7', { roughness: 0.45 }),
  glass = M('#0A0D12', { roughness: 0.08, clearcoat: 1 });
const led = new THREE.MeshBasicMaterial({ color: '#4FD08A' }),
  ledB = new THREE.MeshBasicMaterial({ color: '#E9B24A' });
const label = (p, t, w, h, x, y, z, o = {}) => lab(p, t, w, h, x, y, z, { font: F, weight: 600, ...o });
const Z = (g) => g.rotateX(Math.PI / 2);

const rack = new THREE.Group();
scene.add(rack);
const W = 4.4,
  D = 3.6,
  PX = 2.42,
  Y0 = -3.3,
  Y1 = 2.92;

for (const x of [-PX, PX])
  for (const z of [0, -D]) {
    add(rack, rb(0.19, Y1 - Y0, 0.2, 0.022), frame, x, (Y0 + Y1) / 2, z - 0.05);
    const v = [];
    for (let y = Y0 + 0.24; y < Y1 - 0.15; y += 0.158) v.push([x, y, z + 0.052]);
    inst(rack, new THREE.BoxGeometry(0.066, 0.066, 0.012), hole, v, false);
  }
for (const y of [Y0, Y1]) {
  for (const z of [0, -D]) add(rack, rb(5.03, 0.17, 0.2, 0.022), frame, 0, y, z - 0.05);
  for (const x of [-PX, PX]) add(rack, rb(0.19, 0.17, D, 0.022), frame, x, y, -D / 2 - 0.05);
}
for (const x of [-PX, PX]) add(rack, rb(0.06, 0.12, D - 0.2, 0.015), frame, x, -0.3, -D / 2);

for (const x of [-2.2, 2.2])
  for (const z of [-0.25, -D + 0.15]) {
    add(rack, rb(0.3, 0.05, 0.3, 0.01), zinc, x, Y0 - 0.11, z);
    add(rack, new THREE.CylinderGeometry(0.17, 0.17, 0.11, 36).rotateZ(Math.PI / 2), rubber, x, Y0 - 0.29, z);
    add(rack, new THREE.CylinderGeometry(0.08, 0.08, 0.125, 24).rotateZ(Math.PI / 2), zinc, x, Y0 - 0.29, z);
    for (const s of [-0.085, 0.085]) add(rack, rb(0.025, 0.24, 0.13, 0.01), zinc, x + s, Y0 - 0.2, z);
  }
const FLOOR = Y0 - 0.46;
const floorM = new THREE.ShadowMaterial({ color: '#1B2330', opacity: 0.22 }),
  floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), floorM);
floor.rotation.x = -Math.PI / 2;
floor.position.y = FLOOR;
floor.receiveShadow = true;
scene.add(floor);
const pool = new THREE.Mesh(
  new THREE.PlaneGeometry(8.2, 6.8),
  new THREE.MeshBasicMaterial({
    color: '#1B2330',
    transparent: true,
    depthWrite: false,
    opacity: 0.5,
    alphaMap: paint(256, 256, (c, w, h) => {
      const g = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
      g.addColorStop(0, '#fff');
      g.addColorStop(0.45, '#999');
      g.addColorStop(1, '#000');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    }),
  }),
);
pool.rotation.x = -Math.PI / 2;
pool.position.set(0, FLOOR + 0.004, -D / 2);
scene.add(pool);

const perf = (g, x0, y0, nx, ny, s = 0.062, r = 0.02, z = 0.136) => {
  const v = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) v.push([x0 + i * s + ((j % 2) * s) / 2, y0 + j * s * 0.87, z]);
  return inst(g, Z(new THREE.CylinderGeometry(r, r, 0.006, 10)), hole, v, false);
};

const U = 0.459,
  INK = '#16181C';

const silk = (g, w, h, x, y, z, draw, px = 860) => {
  const t = paint(Math.round(w * px), Math.round(h * px), (c, W, H) => {
    c.translate(W / 2, H / 2);
    c.scale(px, px);
    const T = (s, X, Y, size, { fill = '#fff', align = 'left', weight = 600, font = F, space = 0, italic = false } = {}) => {
      c.save();
      c.translate(X, -Y);
      c.scale(0.01, 0.01);
      c.fillStyle = fill;
      c.textAlign = align;
      c.textBaseline = 'middle';
      c.letterSpacing = space + 'px';
      c.font = `${italic ? 'italic ' : ''}${weight} ${size * 100}px "${font}"`;
      c.fillText(s, 0, 0);
      c.restore();
    };
    const R = (X, Y, W2, H2, fill, r = 0) => {
      c.fillStyle = fill;
      c.beginPath();
      c.roundRect(X - W2 / 2, -Y - H2 / 2, W2, H2, r);
      c.fill();
    };
    draw(T, R, c);
  });
  const o = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }),
  );
  o.position.set(x, y, z);
  g.add(o);
  return o;
};

const tapeM = M('#1D4FD7', { roughness: 0.4 });
const tape = (g, t, w, x, y, z) => {
  add(g, rb(w, 0.165, 0.008, 0.004), tapeM, x, y, z);
  label(g, t, w, 0.165, x, y, z + 0.0055, { align: 'center', size: 0.74, weight: 700 });
};

function chassis(y, u, face, body, depth, { ear = black, fw = 4.42 } = {}) {
  const h = u * U - 0.025,
    g = new THREE.Group();
  g.position.y = y;
  rack.add(g);
  add(g, rb(4.4, h - 0.02, depth, 0.012), body, 0, 0, 0.06 - depth / 2);
  add(g, rb(fw, h, 0.07, 0.014), face, 0, 0, 0.1);
  for (const s of [-1, 1]) {
    add(g, rb(0.29, h - 0.01, 0.03, 0.008), ear, s * 2.355, 0, 0.085);
    add(g, rb(0.025, h - 0.05, 0.5, 0.006), ear, s * 2.215, 0, -0.16);
  }
  const e = u > 1 ? h * 0.33 : h * 0.3,
    P = [
      [-PX, e],
      [-PX, -e],
      [PX, e],
      [PX, -e],
    ];
  inst(
    g,
    Z(new THREE.CylinderGeometry(0.046, 0.046, 0.03, 24)),
    steel,
    P.map((p) => [p[0], p[1], 0.108]),
  );
  for (const b of [
    [0.052, 0.01, 0.008],
    [0.01, 0.052, 0.008],
  ])
    inst(
      g,
      new THREE.BoxGeometry(...b),
      hole,
      P.map((p) => [p[0], p[1], 0.123]),
      false,
    );
  const q = [];
  for (const s of [-1, 1])
    for (let i = 0; i < Math.floor((depth - 1) / 0.075); i++)
      for (let r = 0; r < (u > 1 ? 5 : 3); r++) q.push([s * 2.2005, (r - (u > 1 ? 2 : 1)) * 0.095, -0.6 - i * 0.075]);
  inst(g, new THREE.CylinderGeometry(0.021, 0.021, 0.008, 8).rotateZ(Math.PI / 2), hole, q, false);
  return g;
}

function rj(g, xs, ys, { bez = black, w = 0.128, h = 0.118, z = 0.136 } = {}) {
  const f = [],
    o = [],
    n = [],
    p = [],
    pos = [];
  for (const x of xs)
    ys.forEach((y, r) => {
      const s = ys.length > 1 && r === 1 ? -1 : 1;
      f.push([x, y, z]);
      o.push([x, y, z + 0.0075]);
      n.push([x, y + s * 0.043, z + 0.0076]);
      for (let k = 0; k < 8; k++) p.push([x - 0.0315 + k * 0.009, y - s * 0.024, z + 0.0125]);
      pos.push([x, y]);
    });
  inst(g, rb(w, h, 0.014, 0.004), bez, f, false);
  inst(g, new THREE.BoxGeometry(0.092, 0.066, 0.003), hole, o, false);
  inst(g, new THREE.BoxGeometry(0.04, 0.022, 0.003), hole, n, false);
  inst(g, new THREE.BoxGeometry(0.0045, 0.02, 0.002), gold, p, false);
  return pos;
}
const cage = (g, xs, ys) => {
  const a = [],
    b = [],
    l = [];
  for (const x of xs)
    for (const y of ys) {
      a.push([x, y, 0.138]);
      b.push([x, y, 0.1465]);
      l.push([x, y - 0.036, 0.149]);
    }
  inst(g, rb(0.142, 0.1, 0.016, 0.004), steel, a, false);
  inst(g, new THREE.BoxGeometry(0.118, 0.07, 0.003), hole, b, false);
  inst(g, new THREE.BoxGeometry(0.05, 0.01, 0.004), steel, l, false);
};
const row = (x0, n, p) => Array.from({ length: n }, (_, i) => x0 + i * p);
const dots = (g, list, m = led, r = 0.0105) => inst(g, Z(new THREE.CylinderGeometry(r, r, 0.006, 12)), m, list, false);

const slate = M('#33434D', { roughness: 0.6, metalness: 0.2, bumpMap: grain, bumpScale: 0.2 }),
  slateF = M('#2B3841', { roughness: 0.55, metalness: 0.15, bumpMap: grain, bumpScale: 0.15 }),
  isrB = M('#26282B', { roughness: 0.6, metalness: 0.3, bumpMap: grain, bumpScale: 0.2 }),
  isrF = M('#1C1E20', { roughness: 0.5 }),
  fgW = M('#ECEDEE', { roughness: 0.42, bumpMap: grain, bumpScale: 0.12 }),
  jet = M('#141517', { roughness: 0.5 }),
  jet2 = M('#1D1F22', { roughness: 0.62, bumpMap: grain, bumpScale: 0.2 }),
  usb = M('#1F5FC4', { roughness: 0.5 });

for (const s of [-1, 1]) add(rack, rb(0.3, 4.1, 0.03, 0.006), M('#17191C', { roughness: 0.7 }), s * 2.3, -1.15, 0.035);

const shelf = new THREE.Group();
shelf.position.y = 1.14;
rack.add(shelf);
add(shelf, rb(W, 0.05, D - 0.1, 0.012), light, 0, -0.2, -D / 2 + 0.1);
add(shelf, rb(5, 0.25, 0.05, 0.014), light, 0, -0.12, 0.1);
{
  const P = [
    [-PX, -0.12],
    [PX, -0.12],
  ];
  inst(
    shelf,
    Z(new THREE.CylinderGeometry(0.046, 0.046, 0.03, 24)),
    steel,
    P.map((p) => [p[0], p[1], 0.13]),
  );
  inst(
    shelf,
    new THREE.BoxGeometry(0.052, 0.01, 0.008),
    hole,
    P.map((p) => [p[0], p[1], 0.146]),
    false,
  );
  inst(
    shelf,
    new THREE.BoxGeometry(0.01, 0.052, 0.008),
    hole,
    P.map((p) => [p[0], p[1], 0.146]),
    false,
  );
}
tape(shelf, 'Work', 0.52, -1.9, -0.12, 0.129);
{
  const v = [];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 26; i++) v.push([-1.88 + i * 0.15, -0.173, -0.22 - r * 0.09]);
  inst(shelf, rb(0.1, 0.005, 0.035, 0.002), hole, v, false);
}
const tpB = M('#1B1C1E', { roughness: 0.72, bumpMap: grain, bumpScale: 0.12 }),
  tpK = M('#101113', { roughness: 0.55 }),
  tpWell = M('#0C0D0E', { roughness: 0.8 }),
  tpRed = M('#D3121B', { roughness: 0.6 });
const lap = new THREE.Group();
lap.position.set(0.12, -0.12, -1.2);
shelf.add(lap);
add(lap, rb(2.7, 0.085, 1.84, 0.03), tpB);
add(lap, rb(2.42, 0.004, 0.86, 0.002), tpWell, 0, 0.043, -0.36);
{
  const L = [
    ['Esc', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12', 'Home', 'End', 'Del'],
    ['`', ...'1234567890-=', 'Backspace'],
    ['Tab', ...'QWERTYUIOP[]', '\\'],
    ['Caps', ..."ASDFGHJKL;'", 'Enter'],
    ['Shift', ...'ZXCVBNM,./', 'Shift'],
    ['Fn', 'Ctrl', 'Win', 'Alt', ' ', 'Alt', 'PrtSc', 'Ctrl', '<', '^', '>'],
  ];
  const K = { Backspace: 1.95, Tab: 1.45, '\\': 1.5, Caps: 1.75, Enter: 2.2, Shift: 2.45, ' ': 4.9, Fn: 1, Ctrl: 1.1 };
  const legends = [],
    TW = 2.38;
  let zz = -0.765;
  L.forEach((r, ri) => {
    const h = ri ? 0.138 : 0.082,
      ws = r.map((k) => (ri ? K[k] || 1 : 1)),
      sum = ws.reduce((a, b) => a + b),
      u = TW / sum;
    let x = -TW / 2;
    zz += ri === 0 ? h / 2 : 0;
    r.forEach((k, i) => {
      const w = ws[i] * u;
      const m = new THREE.Mesh(rb(w - 0.018, 0.022, h - 0.018, 0.009), tpK);
      m.position.set(x + w / 2, 0.053, zz);
      m.receiveShadow = true;
      lap.add(m);
      legends.push([k, x + w / 2, zz]);
      x += w;
    });
    zz += h / 2 + (ri === 0 ? 0.072 : 0.069);
  });
  const s = silk(
    lap,
    2.42,
    0.9,
    0,
    0.0655,
    -0.36,
    (T) => {
      for (const [k, x, z] of legends) {
        if (k === ' ') continue;
        const y = -(z + 0.36);
        k.length > 1
          ? T(k, x, y, 0.03, { align: 'center', fill: '#C9CCD0' })
          : T(k, x - 0.03, y + 0.018, 0.052, { align: 'center', fill: '#E6E8EA' });
      }
    },
    900,
  );
  s.rotation.x = -Math.PI / 2;
  add(lap, new THREE.CylinderGeometry(0.03, 0.036, 0.022, 28), tpRed, 0.0, 0.071, -0.315);
  for (const [x, w] of [
    [-0.36, 0.36],
    [0, 0.3],
    [0.36, 0.36],
  ]) {
    add(lap, rb(w, 0.016, 0.1, 0.006), tpK, x, 0.047, 0.165);
    add(lap, rb(w - 0.05, 0.004, 0.01, 0.002), tpRed, x, 0.0555, 0.128);
  }
  add(lap, rb(1.1, 0.006, 0.56, 0.003), M('#222326', { roughness: 0.5 }), 0, 0.043, 0.52);
  add(lap, rb(0.13, 0.006, 0.13, 0.003), glass, 0.92, 0.043, 0.28);
  const lg = silk(
    lap,
    0.62,
    0.2,
    0.98,
    0.0455,
    0.68,
    (T, R) => {
      T('ThinkPad', -0.27, 0, 0.125, { weight: 700, fill: '#BFC3C8' });
      R(-0.116, 0.052, 0.017, 0.017, '#FF2A2A', 0.009);
    },
    900,
  );
  lg.rotation.set(-Math.PI / 2, 0, 0.62);
}
const lid = new THREE.Group();
lid.position.set(0, 0.045, -0.9);
lap.add(lid);
add(lid, rb(2.7, 1.62, 0.055, 0.024), tpB, 0, 0.82, 0);
add(lid, rb(2.62, 1.54, 0.008, 0.003), M('#0B0C0D', { roughness: 0.55 }), 0, 0.82, 0.027);
for (const x of [-0.95, 0.95])
  add(lid, new THREE.CylinderGeometry(0.034, 0.034, 0.3, 20).rotateZ(Math.PI / 2), jet, x, 0.0, 0.012);
add(lid, Z(new THREE.CylinderGeometry(0.013, 0.013, 0.006, 16)), glass, 0, 1.555, 0.031);
silk(
  lid,
  0.5,
  0.09,
  1.0,
  0.085,
  0.0325,
  (T, R) => {
    T('ThinkPad', 0.22, 0, 0.06, { align: 'right', weight: 700, fill: '#9AA0A6' });
  },
  900,
);
const screen = paint(1280, 720, (c) => {
  c.fillStyle = '#1B2E5E';
  c.fillRect(0, 0, 1280, 720);
  c.fillStyle = '#fff';
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + i * 0.52;
    c.globalAlpha = 1 - i * 0.13;
    c.beginPath();
    c.arc(640 + Math.cos(a) * 42, 250 + Math.sin(a) * 42, 7, 0, 7);
    c.fill();
  }
  c.globalAlpha = 1;
  c.textAlign = 'center';
  c.font = `600 50px "${F}"`;
  c.fillText('Working on updates', 640, 400);
  c.fillText('72% complete', 640, 466);
  c.font = `600 32px "${F}"`;
  c.globalAlpha = 0.8;
  c.fillText("Don't turn off your computer", 640, 540);
});
const display = new THREE.Mesh(
  new THREE.PlaneGeometry(2.42, 1.36),
  new THREE.MeshBasicMaterial({ map: screen, toneMapped: false }),
);
display.position.set(0, 0.835, 0.0325);
lid.add(display);
lid.rotation.x = -0.27;

const isr = chassis(0.712, 1, isrF, isrB, 3.3);
{
  const xs = [-1.93, -1.75];
  rj(isr, xs, [0.075, -0.075], { bez: zinc });
  const v = [];
  for (let i = 0; i < 40; i++) {
    const x = -1.45 + i * 0.0745;
    if (x > -0.12 && x < 0.62) continue;
    for (const y of [0.09, -0.09]) v.push([x, y, 0.1365]);
  }
  inst(isr, rb(0.042, 0.135, 0.006, 0.003), hole, v, false);
  add(isr, rb(0.66, 0.15, 0.012, 0.006), jet, 0.25, 0.09, 0.137);
  dots(
    isr,
    row(0.04, 6, 0.085).map((x) => [x, 0.115, 0.146]),
  );
  add(isr, rb(0.3, 0.24, 0.03, 0.01), jet, 1.78, 0, 0.14);
  inst(
    isr,
    new THREE.BoxGeometry(0.03, 0.075, 0.004),
    steel,
    [
      [1.72, 0.03, 0.156],
      [1.84, 0.03, 0.156],
      [1.78, -0.05, 0.156],
    ],
    false,
  );
  add(isr, rb(0.1, 0.17, 0.02, 0.006), hole, 2.06, 0, 0.14);
  silk(isr, 4.4, 0.42, 0, 0, 0.1375, (T) => {
    T('CISCO', 0.25, -0.075, 0.085, { align: 'center', weight: 800, space: 3 });
    T('ISR 4331', 0.25, -0.155, 0.05, { align: 'center', fill: '#AEB4BA' });
    ['PWR', 'STAT', 'SSD', 'TEMP', 'FAN', 'PSU'].forEach((s, i) =>
      T(s, 0.04 + i * 0.085, 0.075, 0.024, { align: 'center', fill: '#AEB4BA' }),
    );
    T('GE 0/0/0', -1.84, 0.158, 0.03, { align: 'center', fill: '#D8C93A' });
    T('GE 0/0/1', -1.84, -0.162, 0.03, { align: 'center', fill: '#D8C93A' });
  });
  const l = silk(
    isr,
    1.5,
    0.5,
    0,
    0.208,
    -1.1,
    (T) => T('CISCO', 0, 0, 0.26, { align: 'center', weight: 800, space: 9, fill: '#5C6166' }),
    500,
  );
  l.rotation.x = -Math.PI / 2;
}

const sw = chassis(0.253, 1, slateF, slate, 2.45, { ear: slate });
const colA = row(-0.36, 6, 0.146),
  colB = row(0.64, 6, 0.146),
  swP = [];
{
  for (const c of [colA, colB]) {
    add(sw, rb(0.9, 0.27, 0.008, 0.003), jet, c[0] + 0.365, -0.045, 0.134);
    swP.push(...rj(sw, c, [0.018, -0.108], { w: 0.134, h: 0.12 }));
  }
  add(sw, rb(0.42, 0.2, 0.008, 0.003), jet, 1.93, -0.075, 0.134);
  const yel = M('#E3C71E', { roughness: 0.5 });
  add(sw, rb(0.9, 0.022, 0.006, 0.002), yel, 0.005, 0.112, 0.137);
  add(sw, rb(0.9, 0.022, 0.006, 0.002), yel, 1.005, 0.112, 0.137);
  inst(
    sw,
    rb(0.152, 0.14, 0.006, 0.003),
    yel,
    [
      [1.835, -0.075, 0.1365],
      [2.02, -0.075, 0.1365],
    ],
    false,
  );
  sw.up = rj(sw, [1.835, 2.02], [-0.075], { w: 0.13, h: 0.118, z: 0.139 });
  dots(
    sw,
    [...colA, ...colB].flatMap((x, i) =>
      i % 4 === 3
        ? [[x - 0.03, 0.142, 0.137]]
        : [
            [x - 0.03, 0.142, 0.137],
            [x + 0.03, 0.142, 0.137],
          ],
    ),
    led,
    0.0085,
  );
  dots(
    sw,
    [colA[3] + 0.03, colB[1] + 0.03].map((x) => [x, 0.142, 0.137]),
    ledB,
    0.0085,
  );
  add(sw, rb(0.17, 0.36, 0.006, 0.003), jet, -2.08, 0, 0.134);
  dots(
    sw,
    [0.1, 0.055, 0.01].map((y) => [-2.135, y, 0.14]),
  );
  dots(
    sw,
    [
      [-2.135, -0.035, 0.14],
      [-2.135, -0.08, 0.14],
    ],
    zinc,
  );
  add(sw, rb(0.07, 0.035, 0.014, 0.006), zinc, -2.08, -0.14, 0.138);
  silk(sw, 4.4, 0.42, 0, 0, 0.1378, (T) => {
    ['SYST', 'RPS', 'STAT', 'DUPLX', 'SPEED'].forEach((s, i) => T(s, -2.112, 0.1 - i * 0.045, 0.027, { fill: '#D5DADD' }));
    T('CISCO', -1.94, 0.12, 0.085, { weight: 800, space: 3, fill: '#E9EDEF' });
    T('Catalyst 2960 Series', 2.13, 0.155, 0.054, { align: 'right', fill: '#DCE1E4' });
    T('1X', colA[0] - 0.055, 0.178, 0.03);
    T('11X', colA[5] + 0.055, 0.178, 0.03, { align: 'right' });
    T('13X', colB[0] - 0.055, 0.178, 0.03);
    T('23X', colB[5] + 0.055, 0.178, 0.03, { align: 'right' });
    T('1', 1.835, 0.035, 0.036, { align: 'center' });
    T('2', 2.02, 0.035, 0.036, { align: 'center' });
  });
  const l = silk(
    sw,
    1.4,
    0.5,
    0,
    0.208,
    -1.1,
    (T) => T('CISCO', 0, 0, 0.24, { align: 'center', weight: 800, space: 9, fill: '#5E707B' }),
    500,
  );
  l.rotation.x = -Math.PI / 2;
}
tape(sw, 'Labs', 0.5, -1.69, -0.085, 0.138);

const pp = chassis(-0.206, 1, black, black, 0.5, { fw: 4.42 });
const ppX = [0, 1, 2, 3].flatMap((b) => row(-1.93 + b * 1.02, 6, 0.152)),
  ppP = rj(pp, ppX, [0.02], { bez: jet, w: 0.136, h: 0.14 });
add(pp, rb(4.0, 0.06, 0.006, 0.003), light, 0, 0.135, 0.137);
silk(pp, 4.4, 0.42, 0, 0, 0.1412, (T) =>
  ppX.forEach((x, i) => T(String(i + 1), x, 0.135, 0.046, { align: 'center', weight: 700, fill: INK })),
);

const br = chassis(-0.665, 1, black, black, 0.4);
add(br, rb(3.9, 0.2, 0.012, 0.006), hole, 0, 0, 0.134);
{
  const v = [];
  for (let i = 0; i < 300; i++) v.push([-1.93 + i * 0.0129, ((i % 3) - 1) * 0.006, 0.143 + (i % 2) * 0.006]);
  inst(br, new THREE.BoxGeometry(0.0075, 0.19, 0.008), M('#2A2C30', { roughness: 1 }), v, false);
}

const fg = chassis(-1.124, 1, fgW, fgW, 2.7, { ear: fgW });
{
  const y = [0.062, -0.07];
  add(fg, rb(0.1, 0.055, 0.012, 0.004), hole, -1.04, -0.07, 0.137);
  add(fg, rb(0.075, 0.018, 0.006, 0.002), usb, -1.04, -0.074, 0.144);
  rj(fg, [-0.86], [-0.07], { bez: zinc });
  const gr = [row(-0.64, 1, 0.146), row(-0.42, 2, 0.146), row(-0.02, 6, 0.146)];
  const P = gr.map((c) => rj(fg, c, y, { bez: jet, w: 0.142, h: 0.13 }));
  fg.lan = P[2];
  cage(fg, [0.98], y);
  cage(fg, row(1.17, 4, 0.152), y);
  rj(fg, [1.86, 2.01], y, { bez: jet, w: 0.142, h: 0.13 });
  dots(fg, [
    [-1.22, 0.1, 0.137],
    [-1.22, 0.045, 0.137],
    [-1.22, -0.01, 0.137],
  ]);
  dots(
    fg,
    gr[2].filter((_, i) => i % 5 !== 2).map((x) => [x - 0.03, 0.147, 0.137]),
    led,
    0.0085,
  );
  dots(
    fg,
    row(1.17, 3, 0.152).map((x) => [x, 0.13, 0.137]),
    led,
    0.0085,
  );
  const logo = (T, R, x, Y, s, c = '#1C1D1F') => {
    T('F', x, Y, s, { weight: 800, fill: c });
    const q = s * 0.2,
      ox = x + s * 0.86;
    for (const a of [-1, 0, 1])
      for (const b of [-1, 0, 1]) if (a || b) R(ox + a * q * 1.12, Y + b * q * 1.12 + s * 0.02, q, q, '#DA291C', q * 0.15);
    T('RTINET', x + s * 1.3, Y, s, { weight: 800, fill: c });
  };
  silk(fg, 4.4, 0.42, 0, 0, 0.1378, (T, R) => {
    logo(T, R, -2.14, 0.125, 0.115);
    T('FortiGate 100F', -2.14, 0.035, 0.06, { fill: '#4F8F2F', weight: 700 });
    T('STATUS', -1.2, 0.1, 0.025, { fill: '#444' });
    T('ALARM', -1.2, 0.045, 0.025, { fill: '#444' });
    T('HA', -1.2, -0.01, 0.025, { fill: '#444' });
    T('USB', -1.04, -0.008, 0.026, { fill: '#444', align: 'center' });
    T('CONSOLE', -0.86, 0.012, 0.026, { fill: '#444', align: 'center' });
    [
      ['DMZ', -0.64],
      ['WAN1', -0.42],
      ['WAN2', -0.274],
      ['X1', 0.98],
      ['HA1', 1.86],
      ['MGMT', 2.01],
    ].forEach(([s, x]) => T(s, x, 0.172, 0.027, { fill: '#333', align: 'center' }));
    gr[2].forEach((x, i) => T(String(i * 2 + 1), x + 0.03, 0.158, 0.03, { fill: '#333', align: 'center' }));
  });
  const l = silk(fg, 2.4, 0.6, 0, 0.208, -0.95, (T, R) => logo(T, R, -0.93, 0, 0.34), 500);
  l.rotation.x = -Math.PI / 2;
}
tape(fg, 'Competitions', 1.0, -1.66, -0.108, 0.138);

const sv = chassis(-1.812, 2, dark, dark, 3.4, { ear: dark });
tape(sv, 'Certifications', 1.12, -1.58, 0.33, 0.138);
perf(sv, 0.0, 0.255, 33, 3, 0.062, 0.018);
add(sv, rb(4.36, 0.56, 0.012, 0.006), hole, 0, -0.13, 0.132);
const drives = ['Cisco CCST', 'Network Security', 'Networking', 'CompTIA Tech+', 'Pre Security'].map((n, i) => {
  const g = new THREE.Group();
  g.position.set(-1.73 + i * 0.865, -0.13, 0.12);
  sv.add(g);
  add(g, rb(0.82, 0.5, 0.6, 0.012), zinc, 0, 0, -0.24);
  add(g, rb(0.835, 0.52, 0.05, 0.014), light, 0, 0, 0.07);
  label(g, n, 0.76, 0.15, 0, 0.15, 0.097, { fg: INK, size: 0.64, align: 'center', weight: 800 });
  perf(g, -0.33, -0.17, 8, 4, 0.058, 0.019, 0.096);
  add(g, rb(0.11, 0.33, 0.03, 0.01), accent, 0.33, -0.075, 0.105);
  dots(
    g,
    [
      [0.2, -0.02, 0.097],
      [0.2, -0.08, 0.097],
    ],
    led,
    0.013,
  );
  return g;
});

const ups = chassis(-2.73, 2, jet, jet2, 3.3, { ear: jet });
{
  const v = [];
  for (let r = 0; r < 11; r++) for (const x of [-1.17, 0.42]) v.push([x, -0.34 + r * 0.068, 0.142]);
  inst(ups, rb(1.52, 0.036, 0.03, 0.008), jet2, v);
  add(ups, rb(3.2, 0.8, 0.008, 0.003), hole, -0.375, 0, 0.134);
  add(ups, rb(0.92, 0.72, 0.03, 0.014), jet2, 1.7, 0, 0.142);
  add(ups, rb(0.6, 0.3, 0.01, 0.005), glass, 1.62, 0.13, 0.16);
  const lcd = new THREE.Mesh(
    new THREE.PlaneGeometry(0.54, 0.24),
    new THREE.MeshBasicMaterial({
      map: paint(540, 240, (c) => {
        c.fillStyle = '#9CC7DE';
        c.fillRect(0, 0, 540, 240);
        c.fillStyle = '#10242F';
        c.font = `700 58px "${F}"`;
        c.fillText('On Line', 26, 78);
        c.font = `600 40px "${F}"`;
        c.fillText('Batt', 26, 150);
        c.fillText('Load', 26, 206);
        for (let i = 0; i < 10; i++) {
          c.globalAlpha = 1;
          c.fillRect(140 + i * 37, 120, 28, 32);
          c.globalAlpha = i < 3 ? 1 : 0.2;
          c.fillRect(140 + i * 37, 176, 28, 32);
        }
      }),
    }),
  );
  lcd.position.set(1.62, 0.13, 0.1665);
  ups.add(lcd);
  inst(ups, rb(0.09, 0.055, 0.014, 0.006), zinc, [
    [1.4, -0.12, 0.16],
    [1.52, -0.12, 0.16],
    [1.64, -0.12, 0.16],
    [1.76, -0.12, 0.16],
  ]);
  dots(
    ups,
    [
      [2.04, 0.22, 0.16],
      [2.04, 0.14, 0.16],
    ],
    led,
    0.016,
  );
  dots(
    ups,
    [
      [2.04, 0.06, 0.16],
      [2.04, -0.02, 0.16],
    ],
    zinc,
    0.016,
  );
  add(ups, Z(new THREE.CylinderGeometry(0.052, 0.052, 0.02, 30)), steel, 2.03, -0.2, 0.16);
  add(ups, rb(0.44, 0.2, 0.04, 0.01), jet, -1.62, 0.23, 0.152);
  silk(ups, 0.4, 0.18, -1.62, 0.23, 0.174, (T) => T('APC', 0, 0, 0.15, { align: 'center', weight: 800, italic: true }));
  silk(ups, 0.8, 0.1, 1.7, -0.29, 0.1585, (T) => T('Smart-UPS 1500', 0, 0, 0.062, { align: 'center', fill: '#C9CDD2' }));
}
tape(ups, 'Skills', 0.52, -1.62, -0.28, 0.162);

const cabM = ['#1D4FD7', '#EDF0F3', '#1D4FD7', '#98A2B0'].map((color) => M(color, { roughness: 0.48, clearcoat: 0.25 }));
for (let k = 0; k < 7; k++) {
  const a = (k / 7) * 6.28,
    x = 2.05 + Math.cos(a) * 0.09,
    z = -D + 0.22 + Math.sin(a) * 0.09;
  add(
    rack,
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(
        [
          [1.5, 0.6 - k * 0.02, -D + 0.3],
          [x - 0.1, 0.45, z - 0.02],
          [x, 0.1, z],
          [x, -1.4, z],
          [x, -2.9, z],
          [x - 0.3, Y0 + 0.15, z + 0.1],
        ].map((p) => new THREE.Vector3(...p)),
      ),
      70,
      0.034,
      8,
    ),
    cabM[k % 4],
  );
}

const plugM = M('#DDE3E8', { roughness: 0.25, transparent: true, opacity: 0.75 });
const cable = (n, ga, s, gb, p, bulge, side = 0) => {
  const m = cabM[n % 4],
    o = new THREE.Mesh(new THREE.BufferGeometry(), m);
  o.castShadow = o.receiveShadow = true;
  rack.add(o);
  const end = () => {
    const g = new THREE.Group();
    rack.add(g);
    add(g, rb(0.084, 0.066, 0.13, 0.008), plugM, 0, 0, -0.05);
    add(g, rb(0.096, 0.08, 0.12, 0.018), m, 0, 0, 0.05);
    add(g, Z(new THREE.CylinderGeometry(0.03, 0.04, 0.12, 16)), m, 0, 0, 0.16);
    return g;
  };
  return { o, a: end(), b: end(), ga, gb, s, p, bulge, side };
};
const cables = [1, 3, 6, 7, 10, 13, 16, 19, 22].map((i, n) =>
  cable(n, sw, swP[i], pp, ppP[Math.min(23, Math.round(((swP[i][0] + 1.93) / 4.0) * 23) + (n % 2))], 0.34 + 0.09 * (n % 3)),
);
cables.push(cable(4, sw, sw.up[0], fg, fg.lan[10], 0.5, 0.1));
let lastC = '';
function wire() {
  const k = [sw, pp, fg].map((g) => g.position.z.toFixed(3)).join();
  if (k === lastC) return;
  lastC = k;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  for (const c of cables) {
    const A = V(c.s[0], c.ga.position.y + c.s[1], c.ga.position.z + 0.2),
      B = V(c.p[0], c.gb.position.y + c.p[1], c.gb.position.z + 0.2);
    c.a.position.copy(A);
    c.b.position.copy(B);
    const mz = Math.max(A.z, B.z) + c.bulge + 0.12;
    const cv = new THREE.CatmullRomCurve3([
      V(A.x, A.y, A.z + 0.15),
      V(A.x, A.y, A.z + 0.29),
      V(mix(A.x, B.x, 0.5) + c.side, (A.y + B.y) / 2 - 0.08, mz),
      V(B.x, B.y, B.z + 0.29),
      V(B.x, B.y, B.z + 0.15),
    ]);
    c.o.geometry.dispose();
    c.o.geometry = new THREE.TubeGeometry(cv, 52, 0.03, 12);
  }
}

let dirty = 30;
canvas.addEventListener('webglcontextrestored', () => {
  dirty = 30;
});

const views = [
  { az: 0.5, el: 0.16, d: 20.6, y: -0.4, o: 0.2, open: [] },
  { az: -0.16, el: 0.2, d: 13.2, y: 0.0, o: 0.25, open: [sw, pp] },
  { az: -0.16, el: 0.24, d: 13, y: -1.0, o: 0.25, open: [fg] },
  { az: -0.2, el: 0.24, d: 13.2, y: -1.5, o: 0.25, open: [sv] },
  { az: -0.16, el: 0.12, d: 13.2, y: -1.95, o: 0.25, open: [ups] },
  { az: -0.3, el: 0.33, d: 13.4, y: 1.35, o: 0.26, open: [shelf] },
  { az: -0.5, el: 0.15, d: 20.6, y: -0.4, o: 0.22, open: [] },
];
const movers = [shelf, sw, pp, fg, sv, ups],
  secs = [...document.querySelectorAll('[data-view]')];
const get = () => {
  const m = innerHeight * 0.5;
  let v = 0;
  for (let i = 0; i < secs.length; i++) {
    const r = secs[i].getBoundingClientRect();
    if (r.top <= m) {
      v = i;
      const n = secs[i + 1];
      if (n) v = i + smooth(innerHeight * 1.02, m, n.getBoundingClientRect().top) * 0.9999;
    }
  }
  return v;
};
const prog = follow(get);
let mob = false,
  vw = 1,
  vh = 1,
  fit = 1,
  comp = null,
  ao = null;
S.onSize.push((w, h) => {
  mob = innerWidth < 900;
  camera.fov = mob ? 27 : 24;
  vw = w;
  vh = h;
  fit = mob ? 1 : Math.max(1, 1.6 / (w / h));
  if (mob) camera.setViewOffset(w, h, 0, -h * 0.06, w, h);
  dirty = 30;
  if (!mob) {
    if (!comp) {
      const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 });
      comp = new EffectComposer(renderer, rt);
      comp.addPass(new RenderPass(scene, camera));
      ao = new GTAOPass(scene, camera, w, h);
      ao.updateGtaoMaterial({ radius: 0.42, distanceExponent: 1.4, thickness: 1.2, scale: 1.15, samples: 12 });
      ao.updatePdMaterial({ radius: 6, samples: 12, rings: 2 });
      ao.blendIntensity = 0.9;
      comp.addPass(ao);
      comp.addPass(new OutputPass());
    }
    comp.setPixelRatio(renderer.getPixelRatio());
    comp.setSize(w, h);
  }
});
const mouse = { x: 0, y: 0 };
if (!still)
  addEventListener(
    'pointermove',
    (e) => {
      mouse.x = e.clientX / innerWidth - 0.5;
      mouse.y = e.clientY / innerHeight - 0.5;
    },
    { passive: true },
  );
const look = new THREE.Vector3();
S.size();
let mx = 0,
  my = 0,
  last = -1;
loop(canvas, (dt) => {
  const v = prog(dt),
    dx = (mouse.x - mx) * 0.06,
    dy = (mouse.y - my) * 0.06;
  mx += dx;
  my += dy;

  if (v === last && Math.abs(dx) + Math.abs(dy) < 2e-4 && dirty <= 0) return;
  dirty--;
  last = v;
  const i = Math.min(views.length - 2, Math.floor(v)),
    f = smooth(0, 1, v - i),
    a = views[i],
    b = views[i + 1];
  const az = mix(a.az, b.az, f) + mx * 0.16,
    el = mix(a.el, b.el, f) + my * 0.08,
    d = mix(a.d, b.d, f) * (mob ? 1.12 : fit) + Math.sin(f * Math.PI) * 1.5,
    y = mix(a.y, b.y, f);
  if (!mob) camera.setViewOffset(vw, vh, -vw * mix(a.o, b.o, f), 0, vw, vh);
  look.set(0, y, mix(a.open.length ? 0.35 : -1.2, b.open.length ? 0.35 : -1.2, f));
  camera.position.set(
    look.x + Math.sin(az) * Math.cos(el) * d,
    look.y + Math.sin(el) * d,
    look.z + Math.cos(az) * Math.cos(el) * d,
  );
  camera.lookAt(look);
  for (const m of movers) {
    const o = (a.open.includes(m) ? 1 - f : 0) + (b.open.includes(m) ? f : 0);
    m.position.z = o * (m === pp ? 0.85 : 1.35);
  }
  const cert = (a.open.includes(sv) ? 1 - f : 0) + (b.open.includes(sv) ? f : 0);
  drives.forEach((g, n) => (g.position.z = 0.12 + smooth(0.5 + n * 0.08, 0.75 + n * 0.06, cert) * 0.26 * (1 - n * 0.12)));
  wire();
  if (mob || !comp) renderer.render(scene, camera);
  else comp.render();
});
