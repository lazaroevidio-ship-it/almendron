// Carros y gente: modelos hechos con geometría propia, sin archivos externos.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { box, cyl, ball, paint, merge, pick, rnd, glowTex } from './world.js';

const CHROME = '#dfe3e6', RUB = '#17181a';
const round = (p, n = 2) => { while (n--) { const o = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; for (const t of [.2, .8]) o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }); p = o; } return p; };
function hull(pts, width, color, bevel = .1, it = 2) { // perfil lateral (x = adelante) con esquinas redondeadas
  const s = new THREE.Shape(round(pts, it).map(p => new THREE.Vector2(...p)));
  const g = new THREE.ExtrudeGeometry(s, { depth: width - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: 3 });
  g.translate(0, 0, -(width - bevel * 2) / 2); g.rotateY(-Math.PI / 2); return paint(toCreasedNormals(g, .8), color);
}
const rbox = (w, h, d, x, y, z, c, r = .06, rx = 0) => paint(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)).rotateX(rx).translate(x, y, z), c);
const bar = (x, y1, z1, y2, z2, c, t = .08) => box(.06, Math.hypot(y2 - y1, z2 - z1), t, 0, 0, 0, c).rotateX(Math.atan2(z2 - z1, y2 - y1)).translate(x, (y1 + y2) / 2, (z1 + z2) / 2);
// sx, sy, sz: dónde va sentado el chofer
export const TYPES = {
  convertible: { name: 'Chevrolet del 57 descapotable', L: 5.2, W: 1.95, max: 33, acc: 10, open: true, sy: .98, sz: .02, sx: .38 },
  almendron: { name: 'Almendrón del 54', L: 5.1, W: 1.95, max: 30, acc: 8.5, sy: 1.0, sz: -.05, sx: .38 },
  lada: { name: 'Lada 2107', L: 4.2, W: 1.65, max: 29, acc: 9, sy: .84, sz: -.02, sx: .34 },
  guagua: { name: 'Guagua', L: 10, W: 2.5, max: 20, acc: 4.5, sy: 1.75, sz: 3.9, sx: .75 },
  bici: { name: 'Bicicleta china', L: 1.8, W: .5, max: 8.5, acc: 3.2, sy: 1.22, sz: -.12, sx: 0 },
  patrulla: { name: 'Patrulla', L: 4.2, W: 1.65, max: 31, acc: 10, sy: .84, sz: -.02, sx: .34 }
};
const ring = (R, r, x, c) => paint(new THREE.TorusGeometry(R, r, 8, 24).rotateY(Math.PI / 2).translate(x, 0, 0), c);
const wheelGeo = (r, w, white) => {
  const g = [paint(new THREE.CylinderGeometry(r * .93, r * .93, w, 24).rotateZ(Math.PI / 2), RUB), ring(r * .86, r * .14, w / 2 - .04, RUB), ring(r * .86, r * .14, .04 - w / 2, RUB)];
  for (const s of [-1, 1]) {
    const d = (R, off, c) => g.push(paint(new THREE.CylinderGeometry(R, R, .02, 24).rotateZ(Math.PI / 2).translate(s * (w / 2 + off), 0, 0), c));
    d(r * .8, .0, white ? '#efeae0' : '#222427'); d(r * .58, .008, '#8d9398');
    g.push(paint(new THREE.SphereGeometry(r * .5, 16, 8).scale(.28, 1, 1).translate(s * (w / 2 + .005), 0, 0), CHROME), paint(new THREE.SphereGeometry(r * .16, 10, 6).scale(.5, 1, 1).translate(s * (w / 2 + .05), 0, 0), '#b3282a'));
  }
  return merge(g);
};

// ---------- chofer y pasajeros dentro del carro ----------
const SKIN = ['#8d5a3a', '#6b4128', '#c68e66', '#e0ac85', '#4e2f1e', '#a86f48'], SHIRT = ['#fff', '#e8463c', '#f2c12e', '#2f8fd0', '#3aa76a', '#f28bb0', '#f5f1e6', '#7a4fb0', '#ff8a3c', '#1d2b48'], PANT = ['#2d3c5a', '#4a4a4a', '#c9b48a', '#7a6248', '#1c1c22', '#dcd6c8'], HAIR = ['#16100c', '#2a1a10', '#0d0d0d', '#5a3a1c', '#b9b4aa'];
const any = a => a[Math.floor(Math.random() * a.length)];
export function bust(x, y, z, o = {}) { // y = centro del torso
  const skin = o.skin || any(SKIN), shirt = o.shirt || any(SHIRT), hair = o.hair || any(HAIR), g = [], put = (q, c) => g.push(paint(q.translate(x, y, z), c));
  put(new THREE.CapsuleGeometry(.17, .26, 4, 12).scale(1.2, 1, .8), shirt); put(new THREE.CylinderGeometry(.06, .07, .12, 10).translate(0, .27, 0), skin); put(new THREE.SphereGeometry(.13, 14, 12).scale(.92, 1.14, 1).translate(0, .4, .01), skin); put(new THREE.SphereGeometry(.03, 8, 6).translate(0, .39, .14), skin);
  for (const s of [-1, 1]) put(new THREE.SphereGeometry(.02, 8, 6).translate(s * .045, .425, .125), '#14100e');
  if (o.hat) { put(new THREE.CylinderGeometry(.25, .25, .025, 20).translate(0, .48, 0), '#e9d8a8'); put(new THREE.CylinderGeometry(.115, .145, .11, 16).translate(0, .53, 0), '#e9d8a8'); }
  else if (o.cap) { put(new THREE.CylinderGeometry(.16, .135, .08, 16).translate(0, .5, 0), o.cap); put(new THREE.BoxGeometry(.2, .02, .12).translate(0, .465, .14), '#111'); }
  else { put(new THREE.SphereGeometry(.142, 14, 8, 0, 7, 0, 1.75).scale(.96, 1.1, 1.04).rotateX(-.35).translate(0, .42, -.01), hair); if (o.long ?? Math.random() > .6) put(new THREE.CapsuleGeometry(.1, .18, 3, 10).scale(1.15, 1, .6).translate(0, .28, -.1), hair); }
  if (o.arms !== false) for (const s of [-1, 1]) { put(new THREE.CapsuleGeometry(.05, .4, 3, 8).rotateX(Math.PI / 2 + .12).rotateY(-s * .18).translate(s * .2, .04, .27), skin); put(new THREE.CapsuleGeometry(.07, .1, 3, 8).translate(s * .22, .12, .03), shirt); }
  return merge(g);
}
function seat(z, y, w, c, c2, n = 2) { // asiento acolchado a dos tonos
  const g = [rbox(w, .2, .62, 0, y, z + .12, c, .09)], b = [rbox(w, .56, .2, 0, .3, 0, c, .09)], pw = w / n;
  for (let i = 0; i < n; i++) {
    const x = (i + .5) * pw - w / 2; g.push(rbox(pw * .78, .08, .5, x, y + .085, z + .14, c2, .04)); b.push(rbox(pw * .78, .4, .08, x, .31, .085, c2, .04));
    for (let k = -2; k <= 2; k++) { b.push(box(.012, .36, .01, x + k * pw * .14, .31, .126, c)); g.push(box(.012, .01, .44, x + k * pw * .14, y + .126, z + .14, c)); }
  }
  for (const q of b) g.push(q.rotateX(-.2).translate(0, y, z - .2)); return g;
}
function model(type, c1, c2) {
  const g = [], l = [], inn = [], gl = [], T = TYPES[type], W = T.W, lite = (r, x, y, z, c) => l.push(ball(r, x, y, z, c, 1, 12));
  const wheelArc = (s, z, r, c) => g.push(paint(new THREE.CylinderGeometry(r + .06, r + .06, .03, 24).rotateZ(Math.PI / 2).translate(s * (W / 2 - .006), r + .02, z), '#0b0c0d'), paint(new THREE.TorusGeometry(r + .075, .028, 6, 20, Math.PI).rotateY(Math.PI / 2).translate(s * (W / 2 + .002), r + .02, z), c));
  const steer = (x, y, z) => inn.push(paint(new THREE.TorusGeometry(.18, .018, 8, 24).rotateX(-.5).translate(x, y, z), '#f0ead8'), paint(new THREE.CylinderGeometry(.02, .025, .34, 8).rotateX(1.07).translate(x, y - .07, z + .14), '#33302c'), paint(new THREE.SphereGeometry(.045, 10, 8).translate(x, y, z), CHROME));
  if (type === 'bici') {
    const T3 = (a, b, r, c) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), q = new THREE.CylinderGeometry(r, r, d.length(), 8).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())).translate(...A.add(B).multiplyScalar(.5).toArray()); g.push(paint(q, c)); };
    for (const [a, b] of [[[0, .34, -.54], [0, .3, 0]], [[0, .34, -.54], [0, .8, -.18]], [[0, .3, 0], [0, .92, -.2]], [[0, .3, 0], [0, .78, .38]], [[0, .8, -.16], [0, .82, .38]], [[0, .34, .54], [0, 1.0, .34]]]) T3(a, b, .022, c1);
    T3([-.28, 1.06, .28], [.28, 1.06, .28], .016, CHROME); T3([-.14, .3, 0], [.14, .3, 0], .03, '#333'); g.push(rbox(.2, .07, .26, 0, .95, -.2, '#1c1c1e', .03), box(.2, .02, .4, 0, .74, -.55, '#555')); l.push(ball(.03, 0, .62, -.78, '#ff2a1c', 1, 8)); inn.push(box(.3, .18, .3, 0, .85, -.56, '#9a7a52')); gl.push(box(.001, .001, .001, 0, .5, 0, '#fff'));
  } else if (type === 'convertible' || type === 'almendron') {
    const fin = T.open, up = c2 === '#fff' ? '#f4efe4' : c2, sc = fin ? '#b5202a' : pick(['#7a4a2a', '#b5202a', '#2c5f78']);
    g.push(hull([[.7, .4], [2.4, .4], [2.64, .56], [2.62, .88], [2.3, 1.0], [1.4, 1.07], [.7, 1.06]], W, c1, .13));
    g.push(hull(fin ? [[-1.3, 1.04], [-1.9, 1.05], [-2.78, 1.2], [-2.6, .9], [-2.66, .55], [-2.45, .4], [-1.3, .4]] : [[-1.3, 1.04], [-1.9, 1.05], [-2.5, .98], [-2.7, .8], [-2.66, .55], [-2.45, .4], [-1.3, .4]], W, c1, .13));
    for (const s of [-1, 1]) {
      const X = s * (W / 2);
      g.push(hull([[-1.75, .38], [1.1, .38], [1.1, 1.05], [-1.75, 1.05]], .16, c1, .06, 1).translate(X - s * .077, 0, 0));
      g.push(hull([[.2, .64], [-2.5, .72], [-2.58, .98], [-1.4, .92]], .05, up, .015, 1).translate(X + s * .006, 0, 0), rbox(.035, .045, 4.7, X + s * .012, .655, 0, CHROME, .015), rbox(.04, .07, 2.0, X, .42, 0, CHROME, .02), rbox(.05, .035, .2, X + s * .03, .86, -.3, CHROME, .015));
      wheelArc(s, 1.55, .36, c1); wheelArc(s, -1.5, .36, c1);
      if (fin) g.push(hull([[-1.35, 1.0], [-2.75, 1.34], [-2.82, 1.22], [-2.6, .9], [-1.5, .9]], .1, c1, .04, 1).translate(s * (W / 2 - .1), 0, 0), bar(s * (W / 2 - .1), 1.06, -1.45, 1.33, -2.72, CHROME, .03));
      g.push(paint(new THREE.TorusGeometry(.145, .035, 8, 20).translate(s * .7, .8, 2.6), CHROME), paint(new THREE.SphereGeometry(.17, 14, 10).scale(1, 1, .9).translate(s * .7, .8, 2.47), c1)); lite(.125, s * .7, .8, 2.57, '#fff2c4');
      g.push(paint(new THREE.TorusGeometry(.1, .025, 6, 16).translate(s * .74, .8, -2.65), CHROME)); lite(.09, s * .74, .8, -2.63, '#ff2a1c');
      g.push(ball(.13, s * .36, .5, 2.74, CHROME, 1, 12), cyl(.015, .015, .16, s * (W / 2 - .02), 1.12, .78, CHROME, 6), paint(new THREE.SphereGeometry(.085, 12, 8).scale(1, .8, .5).translate(s * (W / 2 + .02), 1.21, .78), CHROME));
      for (const z of [2.68, -2.72]) g.push(paint(new THREE.CapsuleGeometry(.1, W / 2 - .25, 5, 12).rotateZ(Math.PI / 2).translate(s * (W / 4 - .04), .46, z), CHROME), ball(.11, s * (W / 2 - .12), .48, z - Math.sign(z) * .08, CHROME, 1, 12));
      for (let k = 0; k < 3; k++) g.push(rbox(.02, .02, .16, X + s * .012, .8, 1.15 - k * .24, CHROME, .008));
    }
    g.push(rbox(1.16, .24, .06, 0, .74, 2.6, '#1c1e21', .03), rbox(1.2, .04, .08, 0, .87, 2.6, CHROME, .02), rbox(1.2, .04, .08, 0, .62, 2.62, CHROME, .02), rbox(1.16, .03, .06, 0, .745, 2.635, CHROME, .012)); for (let i = -9; i <= 9; i++) g.push(box(.014, .22, .03, i * .058, .745, 2.63, CHROME));
    g.push(hull([[.95, 1.02], [2.2, .97], [2.2, 1.04], [.95, 1.11]], 1.0, c1, .03, 1), paint(new THREE.CapsuleGeometry(.025, .3, 4, 8).rotateX(Math.PI / 2 - .06).translate(0, 1.13, 1.85), CHROME), box(.5, .14, .02, 0, .64, -2.69, '#f2f2ee'), box(.42, .07, .01, 0, .64, -2.702, '#1c4fa8'));
    inn.push(box(W - .28, .05, 2.5, 0, .45, -.3, '#2b211d'), ...seat(-.12, .62, 1.56, sc, up), ...seat(-1.08, .62, 1.56, sc, up), rbox(1.64, .24, .26, 0, .98, .74, c1, .08), rbox(1.5, .06, .02, 0, .96, .605, CHROME, .01)); steer(.38, 1.03, .46);
    if (fin) {
      gl.push(paint(new RoundedBoxGeometry(1.56, .46, .02, 2, .009).rotateX(-.42).translate(0, 1.29, .82), '#fff')); g.push(rbox(1.64, .05, .05, 0, 1.5, .72, CHROME, .02), rbox(.16, .07, .02, 0, 1.43, .7, '#333', .009)); for (const s of [-1, 1]) g.push(bar(s * .8, 1.06, .93, 1.5, .72, CHROME, .05));
      g.push(rbox(1.66, .14, .34, 0, 1.06, -1.5, up, .065), rbox(1.62, .08, .2, 0, 1.13, -1.46, up, .035)); // capota plegada
    } else {
      gl.push(hull([[.98, 1.02], [.45, 1.58], [-1.02, 1.58], [-1.6, 1.02]], 1.6, '#fff', .05, 1)); g.push(hull([[.58, 1.54], [.4, 1.64], [0, 1.69], [-.6, 1.69], [-1.0, 1.63], [-1.2, 1.54]], 1.7, up, .06, 2));
      for (const s of [-1, 1]) g.push(bar(s * .79, 1.04, .97, 1.58, .47, c1, .07), bar(s * .8, 1.04, -.3, 1.58, -.28, c1, .07), bar(s * .78, 1.04, -1.5, 1.58, -1.02, c1, .2), rbox(.03, .03, 2.4, s * .83, 1.06, -.3, CHROME, .012));
    }
  } else if (type === 'guagua') {
    g.push(rbox(2.5, 1.25, 10, 0, .98, 0, c1, .16), rbox(2.5, .34, 10, 0, 2.86, 0, c2, .15), rbox(2.53, .12, 9.9, 0, 1.2, 0, c2, .03), rbox(2.3, .22, .16, 0, .46, 5.0, '#555b61', .06), rbox(2.3, .22, .16, 0, .46, -5.0, '#555b61', .06), box(2.3, .04, 9.7, 0, 1.6, 0, '#3a3d42'));
    gl.push(paint(new THREE.BoxGeometry(2.42, 1.14, 9.86).translate(0, 2.16, 0), '#fff'));
    for (const s of [-1, 1]) {
      for (let z = -4.85; z <= 4.9; z += 1.385) g.push(rbox(.07, 1.2, z > 4.7 || z < -4.7 ? .16 : .1, s * 1.2, 2.15, z, c1, .02)); lite(.14, s * .9, .85, 4.97, '#fff2c4'); lite(.11, s * 1, .95, -4.97, '#ff2a1c');
      g.push(rbox(.07, .34, .2, s * 1.36, 2.2, 5.05, '#222', .03)); wheelArc(s, 3.1, .5, '#1a1a1a'); wheelArc(s, -3, .5, '#1a1a1a');
    }
    for (const z of [4.1, -1]) g.push(rbox(.03, 1.9, .9, -1.252, 1.65, z, '#30363c', .01));
    g.push(rbox(1.7, .26, .05, 0, 2.86, 5.0, '#111', .02)); l.push(box(1.2, .12, .02, 0, 2.86, 5.035, '#ffb030')); steer(.75, 1.82, 4.4);
    for (let z = 2.2; z > -4.6; z -= 1.15) for (const s of [-1, 1]) { inn.push(rbox(.9, .5, .12, s * .68, 1.86, z - .25, '#2f6fb5', .05)); if (rnd() > .4) inn.push(bust(s * (.5 + rnd() * .35), 1.75, z, { arms: false })); }
  } else {
    const pol = type === 'patrulla';
    g.push(hull([[2.0, .33], [2.1, .46], [2.06, .83], [.95, .91], [-1.1, .91], [-2.06, .88], [-2.1, .45], [-2.0, .33]], W, c1, .06, 1));
    gl.push(hull([[1.0, .9], [.4, 1.4], [-.9, 1.4], [-1.42, .9]], 1.42, '#fff', .04, 1)); g.push(hull([[.5, 1.36], [.32, 1.45], [-.82, 1.45], [-1.02, 1.36]], 1.48, c1, .035, 2));
    for (const s of [-1, 1]) {
      g.push(bar(s * .7, .9, 1.0, 1.4, .42, c1, .06), bar(s * .71, .9, -.22, 1.4, -.2, c1, .07), bar(s * .7, .9, -1.36, 1.4, -.9, c1, .15), rbox(.03, .05, 3.7, s * (W / 2 + .004), .56, 0, '#26282b', .01), rbox(.09, .1, .14, s * (W / 2 + .05), .95, .72, '#222', .03)); wheelArc(s, 1.3, .33, '#1a1a1a'); wheelArc(s, -1.25, .33, '#1a1a1a');
      for (const z of [.12, -.85]) g.push(rbox(.03, .03, .15, s * (W / 2 + .01), .8, z, CHROME, .01)); if (pol) g.push(box(.012, .2, 3.9, s * (W / 2 + .006), .7, 0, c2));
      g.push(rbox(.38, .21, .04, s * .58, .68, 2.06, CHROME, .018)); l.push(rbox(.32, .16, .04, s * .58, .68, 2.08, '#fff2c4', .018), rbox(.3, .17, .04, s * .6, .7, -2.085, '#ff2a1c', .018));
    }
    g.push(rbox(.76, .19, .04, 0, .68, 2.07, '#1c1e21', .018)); for (let i = -6; i <= 6; i++) g.push(box(.012, .16, .02, i * .055, .68, 2.092, CHROME)); for (const z of [2.12, -2.12]) g.push(rbox(1.72, .13, .13, 0, .43, z, '#5a5f66', .05)); g.push(box(.46, .12, .02, 0, .62, -2.1, '#f2f2ee'));
    inn.push(box(1.4, .02, 2.2, 0, .915, -.2, '#1b1c1e'), rbox(1.34, .12, .22, 0, .95, .72, '#26282b', .05)); steer(.34, 1.0, .46); for (const s of [-1, 1]) inn.push(rbox(.5, .34, .12, s * .34, 1.05, -.28, '#3a3836', .05, -.15)); inn.push(rbox(1.24, .26, .12, 0, 1.0, -1.05, '#3a3836', .05, -.15));
  }
  // la carrocería se estrecha un poco hacia la trompa, la cola y el techo
  const ss = t => t * t * (3 - 2 * t), hl = T.L / 2, bent = a => { const m = merge(a), p = m.attributes.position; if (type !== 'guagua' && type !== 'bici') for (let i = 0; i < p.count; i++) { const t = ss(Math.min(1, Math.max(0, (Math.abs(p.getZ(i)) / hl - .72) / .32))); p.setX(i, p.getX(i) * (1 - t * .1) * (1 - Math.max(0, p.getY(i) - .95) * .1)); } return m; };
  return { body: bent(g), lite: bent(l), inn: merge(inn), glass: bent(gl) };
}

let carMat, litMat, wheelMat, beamMat, inMat, glassMat, blobMat, wheels;
export function initCars(env) {
  carMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .2, metalness: .3, envMap: env, envMapIntensity: .9 }); inMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: 2 });
  glassMat = new THREE.MeshStandardMaterial({ color: '#8fb0b8', roughness: .05, metalness: .5, envMap: env, transparent: true, opacity: .3, depthWrite: false });
  wheelMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .1, envMap: env, envMapIntensity: .6 }); litMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  beamMat = new THREE.MeshBasicMaterial({ map: glowTex(), color: '#ffe2a0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  blobMat = new THREE.MeshBasicMaterial({ map: glowTex(), color: '#000', transparent: true, opacity: .85, depthWrite: false });
  wheels = { f: merge([paint(new THREE.TorusGeometry(.32, .024, 8, 26).rotateY(Math.PI / 2), RUB), ...Array.from({ length: 8 }, (_, i) => box(.006, .62, .006, 0, 0, 0, CHROME).rotateX(i * Math.PI / 8)), cyl(.035, .035, .1, 0, 0, 0, '#777', 8).rotateZ(Math.PI / 2)]), s: wheelGeo(.36, .24, true), m: wheelGeo(.33, .2, false), b: wheelGeo(.5, .34, false) }; return { carMat, beamMat, glassMat };
}
const CC = [['#e83e8c', '#fff'], ['#1fa5a0', '#f5f1e6'], ['#d8322a', '#fff'], ['#3a7bd0', '#fff'], ['#f2c12e', '#f7f3e8'], ['#7a4fb0', '#fff'], ['#2f8f55', '#f5f1e6'], ['#f07f3c', '#fff'], ['#1d2430', '#d8322a'], ['#8fc8e8', '#fff']];
const LC = ['#d9d4c4', '#b8362c', '#4a7fb5', '#e3b23c', '#5f8f6a', '#f0f0ee', '#8a4a38'];
const rider = (T, type, o) => { const b = bust(T.sx, T.sy, T.sz, o); if (type !== 'bici') return b; const g = [b], c = any(PANT); for (const s of [-1, 1]) { const u = (y1, z1, y2, z2, r) => g.push(paint(new THREE.CapsuleGeometry(r, Math.hypot(y2 - y1, z2 - z1), 3, 8).rotateX(Math.atan2(z2 - z1, y2 - y1)).translate(s * .11, (y1 + y2) / 2, (z1 + z2) / 2), c)); u(.98, -.14, .72 + s * .06, .22, .075); u(.72 + s * .06, .22, .3 + s * .1, .04, .06); } return merge(g); };
export function setDriver(c, o) { c.driver.geometry.dispose(); c.driver.geometry = rider(c.T, c.type, o); }
export function makeCar(scene, type, color) {
  const T = TYPES[type], [c1, c2] = type === 'lada' ? [color || pick(LC), '#333'] : type === 'guagua' ? [pick(['#2f6fb5', '#d8443a', '#e9b92f']), '#f4f1e8'] : type === 'patrulla' ? ['#f4f5f6', '#1c4fa8'] : color || pick(CC);
  const G = model(type, c1, c2), grp = new THREE.Group(), tilt = new THREE.Group(); grp.add(tilt);
  const b = new THREE.Mesh(G.body, carMat); b.castShadow = b.receiveShadow = true; const inn = new THREE.Mesh(G.inn, inMat), glass = new THREE.Mesh(G.glass, glassMat); inn.receiveShadow = inn.castShadow = !!T.open; glass.renderOrder = 4; glass.castShadow = !T.open;
  const driver = new THREE.Mesh(rider(T, type, type === 'patrulla' ? { shirt: '#3d5f9e', cap: '#23407a' } : type === 'guagua' ? { shirt: '#f4f1e8' } : { hat: T.open && Math.random() > .7 }), inMat); driver.castShadow = !!T.open; tilt.add(b, new THREE.Mesh(G.lite, litMat), inn, glass, driver);
  const big = type === 'guagua', cls = T.L > 5 && !big, wr = big ? .5 : cls ? .36 : .33, wb = big ? [3.1, -3.0] : cls ? [1.55, -1.5] : [1.3, -1.25], ws = [];
  if (type === 'bici') for (const z of [.54, -.54]) { const p = new THREE.Group(), w = new THREE.Mesh(wheels.f, wheelMat); p.position.set(0, .34, z); p.add(w); grp.add(p); ws.push({ p, w, front: z > 0 }); } else for (const z of wb) for (const s of [-1, 1]) { const p = new THREE.Group(), w = new THREE.Mesh(big ? wheels.b : cls ? wheels.s : wheels.m, wheelMat); p.position.set(s * (T.W / 2 - .105), wr, z); p.add(w); grp.add(p); ws.push({ p, w, front: z > 0 }); }
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(7, 15).rotateX(-Math.PI / 2).translate(0, .24, T.L / 2 + 6.4), beamMat); beam.renderOrder = 3; if (type !== 'bici') grp.add(beam);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(T.W * 2, T.L * 1.5).rotateX(-Math.PI / 2).translate(0, .03, 0), blobMat); blob.renderOrder = 2; grp.add(blob);
  let siren = null;
  if (type === 'patrulla') { tilt.add(new THREE.Mesh(rbox(1, .07, .24, 0, 1.49, -.25, '#333', .02), carMat)); siren = [-1, 1].map(s => { const m = new THREE.Mesh(new RoundedBoxGeometry(.44, .14, .22, 2, .05), new THREE.MeshBasicMaterial({ color: s < 0 ? '#1346ff' : '#ff1a1a' })); m.material.color.multiplyScalar(2.5); m.position.set(s * .25, 1.57, -.25); tilt.add(m); return m; }); }
  scene.add(grp);
  return { type, T, grp, tilt, ws, wr, beam, siren, driver, x: 0, z: 0, h: 0, v: 0, lat: 0, yaw: 0, steer: 0, mode: 'parked', stuck: 0, r: T.W / 2 + .1, half: T.L / 2 - T.W / 2, off: big ? [-3.8, -1.3, 1.3, 3.8] : [-(T.L / 2 - T.W / 2), 0, T.L / 2 - T.W / 2] };
}
export function syncCar(c, dt) {
  c.driver.visible = c.mode === 'player' ? !c.T.open : c.mode !== 'parked' && !c.empty;
  c.grp.position.set(c.x, 0, c.z); c.grp.rotation.y = c.h;
  for (const w of c.ws) { w.w.rotation.x += c.v * dt / c.wr; if (w.front) w.p.rotation.y = c.steer * .55; }
  const tr = THREE.MathUtils.clamp(c.yaw * c.v * .004, -.07, .07), tp = THREE.MathUtils.clamp(-(c.acc || 0) * .004, -.04, .04);
  c.tilt.rotation.z += (tr - c.tilt.rotation.z) * Math.min(1, dt * 8); c.tilt.rotation.x += (tp - c.tilt.rotation.x) * Math.min(1, dt * 6);
}

// ---------- gente: todas las partes en InstancedMesh (12 llamadas de dibujo para todos) ----------
const cap = (r, l, y) => new THREE.CapsuleGeometry(r, l, 3, 8).translate(0, y, 0);
const PARTS = {
  torso: cap(.19, .34, .28).scale(1.12, 1, .78), hips: cap(.17, .08, .0).scale(1.1, .9, .85), head: merge([paint(new THREE.SphereGeometry(.135, 14, 12).scale(.92, 1.12, 1).translate(0, .16, 0), '#fff'), paint(new THREE.CylinderGeometry(.06, .07, .14, 10).translate(0, .01, 0), '#fff'), ball(.03, 0, .15, .135, '#fff', 1, 8), ball(.032, .125, .16, 0, '#eee', 1, 8), ball(.032, -.125, .16, 0, '#eee', 1, 8)]),
  face: merge([-1, 1].flatMap(s => [ball(.026, s * .048, .185, .112, '#fff', 1, 8), ball(.015, s * .048, .185, .133, '#14100e', 1, 8), box(.05, .012, .012, s * .048, .225, .125, '#1a1210')]).concat(box(.06, .014, .012, 0, .085, .118, '#7a2f2a'))), lhair: new THREE.CapsuleGeometry(.1, .2, 3, 10).scale(1.2, 1, .6).translate(0, .04, -.1), skirt: new THREE.CylinderGeometry(.18, .31, .46, 16, 1, true).translate(0, -.2, 0), hair: new THREE.SphereGeometry(.148, 12, 8, 0, 7, 0, 1.75).scale(.95, 1.1, 1.04).rotateX(-.35).translate(0, .18, -.012),
  hat: merge([cyl(.27, .27, .025, 0, .25, 0, '#fff', 18), cyl(.12, .15, .13, 0, .32, 0, '#fff', 14), cyl(.152, .155, .035, 0, .275, 0, '#333', 14)]),
  armL: merge([paint(cap(.05, .46, -.27), '#fff'), ball(.062, 0, -.57, 0, '#fff', 1.2, 8)]), armR: null, slvL: cap(.072, .17, -.1), slvR: null, legL: cap(.085, .62, -.38), legR: null, shoL: new THREE.BoxGeometry(.12, .09, .27).translate(0, -.8, .05), shoR: null
};
for (const k of ['arm', 'slv', 'leg', 'sho']) PARTS[k + 'R'] = PARTS[k + 'L'];
export class People {
  constructor(scene, n) {
    this.list = []; this.m = {}; this.n = n;
    for (const k in PARTS) { const m = this.m[k] = new THREE.InstancedMesh(PARTS[k], new THREE.MeshLambertMaterial({ vertexColors: ['hat', 'head', 'face', 'armL', 'armR'].includes(k), side: k === 'skirt' ? 2 : 0 }), n); m.castShadow = true; m.frustumCulled = false; scene.add(m); }
  }
  add(o = {}) {
    const pick = a => a[Math.floor(Math.random() * a.length)], i = this.list.length, p = { i, x: 0, y: 0, z: 0, h: 0, v: 0, ph: rnd() * 6, s: .93 + rnd() * .14, pose: 'walk', hat: rnd() > .78, fem: rnd() > .55, fall: 0, show: true, ...o }; this.list.push(p);
    const c = { torso: o.shirt || pick(SHIRT), hips: o.pant || pick(PANT), head: o.skin || pick(SKIN), hair: o.hair || pick(HAIR), hat: '#e9d8a8' }; c.face = '#fff'; c.lhair = c.hair; c.skirt = any(SHIRT); c.armL = c.armR = c.head; if (p.fem) c.hips = c.head; c.slvL = c.slvR = c.torso; c.legL = c.legR = c.hips; c.shoL = c.shoR = '#2a211b';
    for (const k in this.m) this.m[k].setColorAt(i, new THREE.Color(c[k])); return p;
  }
  look(p, o) { // cambia de aspecto a alguien
    Object.assign(p, { hat: !!o.hat, fem: !!o.fem }); const c = { torso: o.shirt, slvL: o.shirt, slvR: o.shirt, skirt: o.pant, head: o.skin, armL: o.skin, armR: o.skin, hair: o.hair, lhair: o.hair, hips: o.fem ? o.skin : o.pant, legL: o.fem ? o.skin : o.pant, legR: o.fem ? o.skin : o.pant };
    for (const k in c) { this.m[k].setColorAt(p.i, new THREE.Color(c[k])); this.m[k].instanceColor.needsUpdate = true; }
  }
  update(dt) {
    const R = new THREE.Matrix4(), M = new THREE.Matrix4(), Q = new THREE.Matrix4(), E = new THREE.Euler(), zero = new THREE.Matrix4().makeScale(0, 0, 0);
    let n = 0; for (const p of this.list) if (p.show) n = p.i + 1;
    for (const p of this.list) { if (p.i >= n) break;
      if (!p.show) { for (const k in this.m) this.m[k].setMatrixAt(p.i, zero); continue; }
      p.ph += dt * (2.2 + p.v * 2.1) * (p.v > .1 ? 1 : .3);
      const run = Math.min(1, p.v / 6), a = p.v > .1 ? .45 + run * .5 : 0, s = Math.sin(p.ph) * a, sit = p.pose === 'sit', air = p.pose === 'air', down = p.fall;
      R.makeRotationFromEuler(E.set(-down * Math.PI / 2, p.h, 0, 'YXZ')).setPosition(p.x, p.y + (p.gy || 0) + (sit ? .42 : .86 * p.s) * (1 - down) + down * .2 + Math.abs(Math.cos(p.ph)) * a * .06, p.z); R.scale(new THREE.Vector3(p.s, p.s, p.s));
      const set = (k, x, y, z, rx, rz = 0) => { Q.makeRotationFromEuler(E.set(rx, 0, rz, 'XYZ')).setPosition(x, y, z); this.m[k].setMatrixAt(p.i, M.multiplyMatrices(R, Q)); };
      const off = k => this.m[k].setMatrixAt(p.i, zero), lean = run * .16, breathe = p.v < .1 ? Math.sin(p.ph) * .02 : 0;
      set('torso', 0, .04, 0, lean); set('hips', 0, .02, 0, 0); set('head', 0, .6, lean * .55, 0); set('hair', 0, .6, lean * .55, 0); set('face', 0, .6, lean * .55, 0); if (p.fem) { set('lhair', 0, .6, lean * .55, 0); sit ? off('skirt') : set('skirt', 0, .02, 0, 0); } else { off('lhair'); off('skirt'); }
      if (p.hat) set('hat', 0, .6, lean * .55, 0); else this.m.hat.setMatrixAt(p.i, zero);
      const la = p.wave ? -2.8 + Math.sin(p.ph * 6) * .3 : sit ? -.55 : air ? -1.1 : -s * 1.05, ra = sit ? -.55 : air ? -1.1 : s * 1.05;
      for (const k of ['arm', 'slv']) { set(k + 'L', .25, .5, lean * .4, la, .1 + breathe); set(k + 'R', -.25, .5, lean * .4, ra, -.1 - breathe); }
      const ll = sit ? -1.45 : air ? -.6 : s, lr = sit ? -1.45 : air ? .5 : -s;
      for (const k of ['leg', 'sho']) { set(k + 'L', .1, 0, 0, ll); set(k + 'R', -.1, 0, 0, lr); }
    }
    for (const k in this.m) { this.m[k].count = n; this.m[k].instanceMatrix.needsUpdate = true; }
  }
}
