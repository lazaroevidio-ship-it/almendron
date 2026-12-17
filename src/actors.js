// Carros y gente: modelos hechos con geometría propia, sin archivos externos.
import * as THREE from 'three';
import { box, cyl, ball, paint, merge, pick, rnd, glowTex } from './world.js';

const CHROME = '#dfe3e6', RUB = '#17181a', GLASS = '#1d2a33';
function extrude(pts, width, color, bevel = .07) { // perfil lateral: x = adelante
  const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p)));
  const g = new THREE.ExtrudeGeometry(s, { depth: width - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 4 });
  g.translate(0, 0, -(width - bevel * 2) / 2); g.rotateY(-Math.PI / 2); return paint(g, color);
}
export const TYPES = {
  convertible: { name: 'Chevrolet del 57 descapotable', L: 5.2, W: 1.95, max: 33, acc: 10, open: true },
  almendron: { name: 'Almendrón del 54', L: 5.1, W: 1.95, max: 30, acc: 8.5 },
  lada: { name: 'Lada 2107', L: 4.2, W: 1.65, max: 29, acc: 9 },
  guagua: { name: 'Guagua', L: 10, W: 2.5, max: 20, acc: 4.5 },
  patrulla: { name: 'Patrulla', L: 4.2, W: 1.65, max: 31, acc: 10 }
};
const wheelGeo = (r, w) => merge([paint(new THREE.CylinderGeometry(r, r, w, 18).rotateZ(Math.PI / 2), RUB), paint(new THREE.CylinderGeometry(r * .78, r * .78, w + .02, 18).rotateZ(Math.PI / 2), '#e9e6dd'), paint(new THREE.CylinderGeometry(r * .62, r * .62, w + .04, 18).rotateZ(Math.PI / 2), CHROME), paint(new THREE.CylinderGeometry(r * .2, r * .2, w + .07, 8).rotateZ(Math.PI / 2), '#9aa0a6')]);

function body(type, c1, c2) {
  const g = [], l = [], T = TYPES[type];
  const lite = (r, x, y, z, c) => l.push(ball(r, x, y, z, c, 1, 8));
  if (type === 'convertible' || type === 'almendron') {
    const W = T.W, fin = type === 'convertible';
    g.push(extrude([[2.42, .42], [2.55, .62], [2.5, .88], [2.2, .97], [.95, 1.03], [-.95, 1.0], [-1.6, 1.02], fin ? [-2.62, 1.2] : [-2.3, .98], [-2.5, .8], [-2.55, .55], [-2.4, .42]], W, c1));
    g.push(box(1.25, .1, 1.3, 0, 1.03, 1.55, c1), box(.06, .06, 1.2, 0, 1.12, 1.6, CHROME));
    for (const s of [-1, 1]) {
      g.push(extrude([[-.4, .62], [-2.5, .72], [-2.52, .95], [-1.5, .9]], .06, c2, .015).translate(s * (W / 2 + .005), 0, 0), box(.05, .05, 4.5, s * (W / 2 + .02), .66, 0, CHROME));
      for (const z of [1.55, -1.5]) g.push(paint(new THREE.CylinderGeometry(.43, .43, .03, 20).rotateZ(Math.PI / 2).translate(s * (W / 2 - .008), .4, z), '#0d0e10'));
      if (fin) g.push(box(.1, .16, 1.3, s * (W / 2 - .1), 1.14, -1.95, c1), box(.04, .04, 1.3, s * (W / 2 - .1), 1.24, -1.95, CHROME));
      g.push(cyl(.17, .17, .1, 0, 0, 0, CHROME, 14).rotateX(Math.PI / 2).translate(s * .7, .82, 2.54)); lite(.13, s * .7, .82, 2.56, '#fff2c4'); lite(.11, s * .78, .86, -2.56, '#ff2a1c');
      g.push(ball(.12, s * .35, .52, 2.66, CHROME), box(.1, .16, .1, s * (W / 2 + .12), 1.12, .85, CHROME));
    }
    g.push(paint(new THREE.CapsuleGeometry(.1, W - .1, 4, 8).rotateZ(Math.PI / 2).translate(0, .5, 2.6), CHROME), paint(new THREE.CapsuleGeometry(.1, W - .1, 4, 8).rotateZ(Math.PI / 2).translate(0, .5, -2.6), CHROME));
    g.push(box(1.1, .2, .05, 0, .74, 2.56, '#2a2d31')); for (let i = -5; i <= 5; i++) g.push(box(.03, .2, .03, i * .1, .74, 2.59, CHROME));
    g.push(box(.5, .14, .02, 0, .62, -2.63, '#f2f2ee'));
    if (T.open) {
      g.push(box(1.5, .06, 2.2, 0, .99, -.15, '#2a1512'), box(1.45, .18, .55, 0, 1.06, .05, '#a5231c'), box(1.45, .42, .16, 0, 1.22, -.28, '#a5231c'), box(1.45, .16, .5, 0, 1.06, -.85, '#a5231c'), box(1.45, .38, .16, 0, 1.2, -1.16, '#a5231c'), box(1.5, .14, .3, 0, 1.1, .82, c1));
      g.push(box(1.5, .05, .05, 0, 1.52, .72, CHROME)); for (const s of [-1, 1]) g.push(box(.05, .5, .05, s * .74, 1.28, .82, CHROME)); g.push(paint(new THREE.TorusGeometry(.17, .022, 5, 14).translate(-.0, 0, 0).rotateX(-.4).translate(.38, 1.22, .55), '#f0ead8'));
    } else {
      g.push(extrude([[.85, .98], [.4, 1.5], [-.95, 1.5], [-1.5, 1.0]], 1.62, GLASS, .05), extrude([[.48, 1.46], [.3, 1.58], [-.9, 1.58], [-1.1, 1.46]], 1.66, c2, .06));
      for (const s of [-1, 1]) for (const [z, r] of [[.64, -.72], [-.25, 0], [-1.28, .8]]) { const p = box(.06, .62, .09, 0, 0, 0, c2); p.rotateX(r); p.translate(s * .8, 1.24, z); g.push(p); }
    }
  } else if (type === 'guagua') {
    g.push(box(2.5, 1.2, 10, 0, 1.0, 0, c1), box(2.44, 1.15, 9.9, 0, 2.15, 0, GLASS), box(2.5, .35, 10, 0, 2.85, 0, c2), box(2.52, .14, 10.02, 0, 1.15, 0, c2));
    for (const s of [-1, 1]) { for (let z = -4.9; z <= 4.9; z += 1.4) g.push(box(.05, 1.15, .14, s * 1.23, 2.15, z, c1)); lite(.14, s * .9, .85, 5.02, '#fff2c4'); lite(.12, s * 1, .95, -5.02, '#ff2a1c'); g.push(box(.04, 1.9, .9, s * 1.25, 1.5, 3.9, '#30363c')); }
    g.push(box(1.6, .26, .05, 0, 2.86, 5.02, '#111')); l.push(box(1.2, .13, .02, 0, 2.86, 5.06, '#ffb030'));
  } else {
    const pol = type === 'patrulla';
    g.push(extrude([[2.0, .35], [2.08, .5], [2.05, .82], [.95, .9], [-1.0, .9], [-2.05, .88], [-2.08, .45], [-2.0, .35]], T.W, c1, .04));
    g.push(extrude([[.95, .88], [.35, 1.38], [-.85, 1.38], [-1.35, .88]], 1.42, GLASS, .04), extrude([[.4, 1.35], [.3, 1.43], [-.82, 1.43], [-.92, 1.35]], 1.46, c1, .04));
    for (const s of [-1, 1]) { for (const [z, r] of [[.64, -.86], [-.2, 0], [-1.1, .78]]) { const p = box(.05, .58, .08, 0, 0, 0, c1); p.rotateX(r); p.translate(s * .71, 1.13, z); g.push(p); } if (pol) g.push(box(.02, .22, 4, s * (T.W / 2 + .01), .64, 0, c2)); l.push(box(.34, .17, .04, s * .58, .68, 2.1, '#fff2c4'), box(.3, .17, .04, s * .6, .7, -2.1, '#ff2a1c')); }
    g.push(box(.7, .16, .04, 0, .68, 2.1, '#22252a'), box(1.7, .12, .12, 0, .44, 2.1, '#5a5f66'), box(1.7, .12, .12, 0, .44, -2.1, '#5a5f66'));
  }
  return [merge(g), merge(l)];
}

let carMat, litMat, wheelMat, beamMat, wheels;
export function initCars(env) {
  carMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .28, metalness: .25, envMap: env, envMapIntensity: .9 });
  wheelMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6 }); litMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  beamMat = new THREE.MeshBasicMaterial({ map: glowTex(), color: '#ffe2a0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  wheels = { s: wheelGeo(.36, .24), b: wheelGeo(.5, .34) };
  return { carMat, beamMat };
}
const CC = [['#e83e8c', '#fff'], ['#1fa5a0', '#f5f1e6'], ['#d8322a', '#fff'], ['#3a7bd0', '#fff'], ['#f2c12e', '#1d1d1d'], ['#7a4fb0', '#fff'], ['#2f8f55', '#f5f1e6'], ['#f07f3c', '#fff'], ['#1d2430', '#d8322a'], ['#8fc8e8', '#fff']];
const LC = ['#d9d4c4', '#b8362c', '#4a7fb5', '#e3b23c', '#5f8f6a', '#f0f0ee', '#8a4a38'];
export function makeCar(scene, type, color) {
  const T = TYPES[type], [c1, c2] = type === 'lada' ? [color || pick(LC), '#333'] : type === 'guagua' ? [pick(['#2f6fb5', '#d8443a', '#e9b92f']), '#f4f1e8'] : type === 'patrulla' ? ['#f4f5f6', '#1c4fa8'] : color || pick(CC);
  const [bg, lg] = body(type, c1, c2), grp = new THREE.Group(), tilt = new THREE.Group(); grp.add(tilt);
  const b = new THREE.Mesh(bg, carMat); b.castShadow = b.receiveShadow = true; tilt.add(b, new THREE.Mesh(lg, litMat));
  const big = type === 'guagua', wr = big ? .5 : .36, wb = big ? [3.1, -3.0] : T.L > 5 ? [1.55, -1.5] : [1.3, -1.25], ws = [];
  for (const z of wb) for (const s of [-1, 1]) { const p = new THREE.Group(), w = new THREE.Mesh(big ? wheels.b : wheels.s, wheelMat); p.position.set(s * (T.W / 2 - .095), wr, z); p.add(w); grp.add(p); ws.push({ p, w, front: z > 0 }); }
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(7, 15).rotateX(-Math.PI / 2).translate(0, .24, T.L / 2 + 6.4), beamMat); beam.renderOrder = 3; grp.add(beam);
  let siren = null;
  if (type === 'patrulla') { tilt.add(new THREE.Mesh(box(1, .07, .22, 0, 1.49, -.25, '#333'), carMat)); siren = [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.BoxGeometry(.44, .14, .22), new THREE.MeshBasicMaterial({ color: s < 0 ? '#1346ff' : '#ff1a1a' })); m.position.set(s * .25, 1.57, -.25); tilt.add(m); return m; }); }
  scene.add(grp);
  return { type, T, grp, tilt, ws, wr, beam, siren, x: 0, z: 0, h: 0, v: 0, lat: 0, yaw: 0, steer: 0, mode: 'parked', hp: 100, stuck: 0, r: T.W / 2 + .1, half: T.L / 2 - T.W / 2, off: big ? [-3.8, -1.3, 1.3, 3.8] : [-(T.L / 2 - T.W / 2), 0, T.L / 2 - T.W / 2] };
}
export function syncCar(c, dt) {
  c.grp.position.set(c.x, 0, c.z); c.grp.rotation.y = c.h;
  for (const w of c.ws) { w.w.rotation.x += c.v * dt / c.wr; if (w.front) w.p.rotation.y = c.steer * .55; }
  const tr = THREE.MathUtils.clamp(c.yaw * c.v * .004, -.07, .07), tp = THREE.MathUtils.clamp(-(c.acc || 0) * .004, -.04, .04);
  c.tilt.rotation.z += (tr - c.tilt.rotation.z) * Math.min(1, dt * 8); c.tilt.rotation.x += (tp - c.tilt.rotation.x) * Math.min(1, dt * 6);
}

// ---------- gente: todas las partes en InstancedMesh (12 llamadas de dibujo para todos) ----------
const cap = (r, l, y) => new THREE.CapsuleGeometry(r, l, 3, 8).translate(0, y, 0);
const PARTS = {
  torso: cap(.19, .34, .28).scale(1.12, 1, .78), hips: cap(.17, .08, .0).scale(1.1, .9, .85), head: new THREE.SphereGeometry(.135, 12, 10).scale(.92, 1.12, 1).translate(0, .16, 0), hair: new THREE.SphereGeometry(.148, 12, 8, 0, 7, 0, 1.75).scale(.95, 1.1, 1.04).rotateX(-.35).translate(0, .18, -.012),
  hat: merge([cyl(.27, .27, .025, 0, .25, 0, '#fff', 18), cyl(.12, .15, .13, 0, .32, 0, '#fff', 14), cyl(.152, .155, .035, 0, .275, 0, '#333', 14)]),
  armL: cap(.052, .46, -.27), armR: null, slvL: cap(.072, .17, -.1), slvR: null, legL: cap(.085, .62, -.38), legR: null, shoL: new THREE.BoxGeometry(.12, .09, .27).translate(0, -.8, .05), shoR: null
};
for (const k of ['arm', 'slv', 'leg', 'sho']) PARTS[k + 'R'] = PARTS[k + 'L'];
const SKIN = ['#8d5a3a', '#6b4128', '#c68e66', '#e0ac85', '#4e2f1e', '#a86f48'], SHIRT = ['#fff', '#e8463c', '#f2c12e', '#2f8fd0', '#3aa76a', '#f28bb0', '#f5f1e6', '#7a4fb0', '#ff8a3c', '#1d2b48'], PANT = ['#2d3c5a', '#4a4a4a', '#c9b48a', '#7a6248', '#1c1c22', '#dcd6c8'], HAIR = ['#16100c', '#2a1a10', '#0d0d0d', '#5a3a1c', '#b9b4aa'];
export class People {
  constructor(scene, n) {
    this.list = []; this.m = {}; this.n = n;
    for (const k in PARTS) { const m = this.m[k] = new THREE.InstancedMesh(PARTS[k], new THREE.MeshLambertMaterial({ vertexColors: k === 'hat' }), n); m.castShadow = true; m.frustumCulled = false; scene.add(m); }
  }
  add(o = {}) {
    const pick = a => a[Math.floor(Math.random() * a.length)], i = this.list.length, p = { i, x: 0, y: 0, z: 0, h: 0, v: 0, ph: rnd() * 6, s: .93 + rnd() * .14, pose: 'walk', hat: rnd() > .78, fall: 0, show: true, ...o }; this.list.push(p);
    const c = { torso: o.shirt || pick(SHIRT), hips: o.pant || pick(PANT), head: o.skin || pick(SKIN), hair: o.hair || pick(HAIR), hat: '#e9d8a8' }; c.armL = c.armR = c.head; c.slvL = c.slvR = c.torso; c.legL = c.legR = c.hips; c.shoL = c.shoR = '#2a211b';
    for (const k in this.m) this.m[k].setColorAt(i, new THREE.Color(c[k])); return p;
  }
  update(dt) {
    const R = new THREE.Matrix4(), M = new THREE.Matrix4(), Q = new THREE.Matrix4(), E = new THREE.Euler(), zero = new THREE.Matrix4().makeScale(0, 0, 0);
    for (const p of this.list) {
      if (!p.show) { for (const k in this.m) this.m[k].setMatrixAt(p.i, zero); continue; }
      p.ph += dt * (2.2 + p.v * 2.1) * (p.v > .1 ? 1 : .3);
      const run = Math.min(1, p.v / 6), a = p.v > .1 ? .45 + run * .5 : 0, s = Math.sin(p.ph) * a, sit = p.pose === 'sit', air = p.pose === 'air', down = p.fall;
      R.makeRotationFromEuler(E.set(-down * Math.PI / 2, p.h, 0, 'YXZ')).setPosition(p.x, p.y + (sit ? .42 : .86 * p.s) * (1 - down) + down * .2 + Math.abs(Math.cos(p.ph)) * a * .06, p.z); R.scale(new THREE.Vector3(p.s, p.s, p.s));
      const set = (k, x, y, z, rx, rz = 0) => { Q.makeRotationFromEuler(E.set(rx, 0, rz, 'XYZ')).setPosition(x, y, z); this.m[k].setMatrixAt(p.i, M.multiplyMatrices(R, Q)); };
      const lean = run * .16, breathe = p.v < .1 ? Math.sin(p.ph) * .02 : 0;
      set('torso', 0, .04, 0, lean); set('hips', 0, .02, 0, 0); set('head', 0, .6, lean * .55, 0); set('hair', 0, .6, lean * .55, 0);
      if (p.hat) set('hat', 0, .6, lean * .55, 0); else this.m.hat.setMatrixAt(p.i, zero);
      const la = p.wave ? -2.8 + Math.sin(p.ph * 6) * .3 : sit ? -.55 : air ? -1.1 : -s * 1.05, ra = sit ? -.55 : air ? -1.1 : s * 1.05;
      for (const k of ['arm', 'slv']) { set(k + 'L', .25, .5, lean * .4, la, .1 + breathe); set(k + 'R', -.25, .5, lean * .4, ra, -.1 - breathe); }
      const ll = sit ? -1.45 : air ? -.6 : s, lr = sit ? -1.45 : air ? .5 : -s;
      for (const k of ['leg', 'sho']) { set(k + 'L', .1, 0, 0, ll); set(k + 'R', -.1, 0, 0, lr); }
    }
    for (const k in this.m) { this.m[k].count = this.list.length; this.m[k].instanceMatrix.needsUpdate = true; }
  }
}
