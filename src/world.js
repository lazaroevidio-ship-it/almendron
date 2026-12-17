// La ciudad: calles, edificios, Malecón, Prado, Capitolio, Morro, mar y cielo.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// ---------- azar con semilla (la ciudad sale siempre igual) ----------
let seed = 7;
export const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
export const pick = a => a[Math.floor(rnd() * a.length)];
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- trazado: +x = este, +z = sur, el mar queda al norte ----------
export const SX = [-234, -174, -114, -57, 0, 57, 114, 174, 234].map(p => ({ p, hw: p === 0 ? 13 : 6, lane: p === 0 ? 8.6 : 2.6 }));
export const SZ = [0, 66, 126, 186, 246, 306].map(p => ({ p, hw: p === 0 ? 9 : 6, lane: p === 0 ? 4 : 2.6 }));
export const WALL_Z = -14;
export const arena = (x, z) => { const d = -994 + Math.sin(x * .06) * 3 + Math.sin(x * .17) - z; return Math.max(-4, Math.min(d * .22 - 2.9, .02, d * .02 - .1)); };
export function ground(x, z) { if (z < -980) return arena(x, z); // altura del suelo: calle, acera, parque o paseo
  if (z < -9) return z > -14 ? .18 : 0; if (Math.abs(x) < 4.5 && z > 13 && z < 296) { for (const s of SZ) if (Math.abs(z - s.p) < s.hw + 4) return 0; return .34; }
  for (const s of SX) if (Math.abs(x - s.p) < s.hw && z < 312) return 0; for (const s of SZ) if (Math.abs(z - s.p) < s.hw) return 0; return .19;
}
export const solids = [];   // cajas {x0,x1,z0,z1,h}
export const posts = [];    // círculos {x,z,r}
export const blocks = [];   // manzanas con acera, para los peatones
export const lamps = [];
export const bultos = [];  // macetas: no chocan, pero tapan la cámara

const C = h => new THREE.Color(h);
export function paint(g, color) {
  if (g.index) g = g.toNonIndexed();
  const c = C(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
  return g;
}
export const box = (w, h, d, x, y, z, c, ry = 0) => {
  const g = new THREE.BoxGeometry(w, h, d); if (ry) g.rotateY(ry); g.translate(x, y, z); return paint(g, c);
};
export const cyl = (r1, r2, h, x, y, z, c, s = 10) => {
  const g = new THREE.CylinderGeometry(r1, r2, h, s); g.translate(x, y, z); return paint(g, c);
};
export const ball = (r, x, y, z, c, sy = 1, s = 10) => {
  const g = new THREE.SphereGeometry(r, s, Math.ceil(s * .7)); g.scale(1, sy, 1); g.translate(x, y, z); return paint(g, c);
};
export const merge = a => mergeGeometries(a, false);

// ---------- texturas dibujadas por código (cero descargas) ----------
function canvas(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c;
}
function tex(c, rep = true, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8; return t;
}
function stains(g, w, h, n, a) {
  for (let i = 0; i < n; i++) {
    const x = rnd() * w, y = rnd() * h, l = 20 + rnd() * 90, gr = g.createLinearGradient(0, y, 0, y + l);
    gr.addColorStop(0, `rgba(70,55,40,${a * rnd()})`); gr.addColorStop(1, 'rgba(70,55,40,0)');
    g.fillStyle = gr; g.fillRect(x, y, 3 + rnd() * 16, l);
  }
  for (let i = 0; i < n; i++) {
    g.fillStyle = rnd() > .5 ? `rgba(255,255,255,${a * .6})` : `rgba(110,90,70,${a * .5})`;
    g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 4 + rnd() * 22, 3 + rnd() * 12, rnd() * 3, 0, 7); g.fill();
  }
}
const B = 128; // píxeles por vano (4 m)
function facade(style) {
  const lit = canvas(B * 4, B * 2, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); });
  const lg = lit.getContext('2d');
  const day = canvas(B * 4, B * 2, (g, w, h) => {
    g.fillStyle = '#efeae0'; g.fillRect(0, 0, w, h); stains(g, w, h, 46, .28);
    for (let f = 0; f < 2; f++) {
      g.fillStyle = '#fffdf5'; g.fillRect(0, f * B, w, 7); g.fillStyle = 'rgba(60,45,30,.35)'; g.fillRect(0, f * B + 7, w, 4);
      for (let b = 0; b < 4; b++) {
        const x = b * B, y = f * B, ww = style === 2 ? 70 : 50, x0 = x + (B - ww) / 2, y0 = y + 26, hh = style === 2 ? 62 : 92;
        g.fillStyle = '#fffaf0'; g.strokeStyle = 'rgba(80,60,40,.45)'; g.lineWidth = 2;
        if (style === 1) { g.beginPath(); g.moveTo(x0 - 8, y0 + hh); g.lineTo(x0 - 8, y0 + 8); g.arc(x + B / 2, y0 + 10, ww / 2 + 8, Math.PI, 0); g.lineTo(x0 + ww + 8, y0 + hh); g.fill(); g.stroke(); }
        else { g.fillRect(x0 - 8, y0 - 10, ww + 16, hh + 12); g.strokeRect(x0 - 8, y0 - 10, ww + 16, hh + 12); }
        const open = rnd() > .45, sh = pick(['#3f7f78', '#2f6b8f', '#4e7a4a', '#8a6a48', '#5a8fa8']);
        g.fillStyle = open ? '#2a3036' : sh; g.fillRect(x0, y0, ww, hh);
        if (style === 1) { // medio punto de vitral
          for (let k = 0; k < 5; k++) { g.fillStyle = ['#c8443a', '#e7b23c', '#3a78b8', '#e7b23c', '#3f9a62'][k]; g.beginPath(); g.moveTo(x + B / 2, y0 + 10); g.arc(x + B / 2, y0 + 10, ww / 2, Math.PI + k * Math.PI / 5, Math.PI + (k + 1) * Math.PI / 5); g.fill(); }
        }
        const lw = open ? ww * .3 : ww / 2;
        for (const sx of [x0, x0 + ww - lw]) {
          g.fillStyle = sh; g.fillRect(sx, y0 + (style === 1 ? 12 : 0), lw, hh - (style === 1 ? 12 : 0));
          g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1.5;
          for (let yy = y0 + 16; yy < y0 + hh; yy += 5) { g.beginPath(); g.moveTo(sx + 2, yy); g.lineTo(sx + lw - 2, yy); g.stroke(); }
          g.strokeRect(sx, y0, lw, hh);
        }
        if (rnd() > .5) {
          const gr = lg.createRadialGradient(x + B / 2, y0 + hh * .4, 2, x + B / 2, y0 + hh * .4, hh * .8);
          gr.addColorStop(0, pick(['#ffd890', '#ffc26a', '#dfe9ff'])); gr.addColorStop(1, '#6a4418');
          lg.fillStyle = gr; lg.fillRect(open ? x0 + lw : x0, y0, open ? ww - 2 * lw : ww, hh);
          if (!open) { lg.fillStyle = 'rgba(0,0,0,.72)'; lg.fillRect(x0, y0, ww, hh); }
        }
      }
    }
  });
  return { day: tex(day), lit: tex(lit) };
}
function groundFloor() {
  const lit = canvas(B * 4, B, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); }), lg = lit.getContext('2d');
  const signs = ['CAFETERÍA', 'BARBERÍA', 'PALADAR', 'BODEGA'];
  const day = canvas(B * 4, B, (g, w, h) => {
    g.fillStyle = '#e6ddcd'; g.fillRect(0, 0, w, h); stains(g, w, h, 40, .4);
    for (let b = 0; b < 4; b++) {
      const x = b * B;
      g.fillStyle = '#3a3029'; g.beginPath(); g.moveTo(x + 18, h); g.lineTo(x + 18, 56); g.arc(x + 64, 56, 46, Math.PI, 0); g.lineTo(x + 110, h); g.fill();
      const gr = g.createLinearGradient(x + 18, 0, x + 110, 0); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(.4, 'rgba(0,0,0,0)');
      g.fillStyle = pick(['#6d4a2c', '#39614f', '#37597a', '#7a3a30']); g.fillRect(x + 42, 52, 44, h - 52);
      g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 2; g.strokeRect(x + 42, 52, 22, h); g.strokeRect(x + 64, 52, 22, h);
      g.fillStyle = gr; g.fillRect(x + 18, 20, 92, h);
      g.fillStyle = '#f7f1e2'; g.fillRect(x - 12, 44, 24, 10); g.fillRect(x - 12, h - 12, 24, 12);
      g.strokeStyle = 'rgba(90,70,50,.5)'; g.beginPath(); g.arc(x + 64, 56, 50, Math.PI, 0); g.stroke();
      if (b % 2 === 0) {
        g.fillStyle = pick(['#b3261e', '#1d4f91', '#1f6d4a']); g.fillRect(x + 24, 30, 80, 17);
        g.fillStyle = '#fff'; g.font = 'bold 13px Arial'; g.textAlign = 'center'; g.fillText(signs[(b / 2 + (rnd() > .5 ? 2 : 0)) % 4], x + 64, 43);
        lg.fillStyle = '#c98b3a'; lg.fillRect(x + 42, 52, 44, h - 52); lg.fillStyle = '#e8c27a'; lg.fillRect(x + 24, 30, 80, 17);
      }
    }
  });
  { const g = day.getContext('2d'), r = g.createLinearGradient(0, 78, 0, B); r.addColorStop(0, 'rgba(60,45,30,0)'); r.addColorStop(1, 'rgba(50,38,26,.5)'); g.fillStyle = r; g.fillRect(0, 78, B * 4, B); }
  return { day: tex(day), lit: tex(lit) };
}
const railTex = () => tex(canvas(128, 64, (g, w, h) => {
  g.strokeStyle = '#fff'; g.lineWidth = 5; g.strokeRect(0, 4, w, h - 6); g.lineWidth = 3.4;
  for (let x = 8; x < w; x += 16) { g.beginPath(); g.moveTo(x, 4); g.lineTo(x, h); g.stroke(); g.beginPath(); g.arc(x + 8, 32, 6, 0, 7); g.stroke(); }
}));
export const glowTex = () => tex(canvas(64, 64, g => {
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
}), false);

// ---------- acumulador de caras por material ----------
class Faces {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; }
  quad(a, b, c, d, n, u0, v0, u1, v1, col) { // a abajo-izq, b abajo-der, c arriba-der, d arriba-izq
    for (const [v, u] of [[a, [u0, v0]], [b, [u1, v0]], [c, [u1, v1]], [a, [u0, v0]], [c, [u1, v1]], [d, [u0, v1]]]) {
      this.p.push(...v); this.n.push(...n); this.u.push(...u); this.c.push(col.r, col.g, col.b);
    }
  }
  flat(x0, z0, x1, z1, y, col, s = 1) { this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [0, 1, 0], x0 / s, z1 / s, x1 / s, z0 / s, col); }
  geo() {
    const g = new THREE.BufferGeometry(), f = (a, k) => new THREE.Float32BufferAttribute(a, k);
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('uv', f(this.u, 2)); g.setAttribute('color', f(this.c, 3)); return g;
  }
}
const PAINTS = ['#f2b8a0', '#f5d27a', '#9fd3c7', '#e98f7c', '#a9c9e8', '#f7e3b5', '#d9a6c2', '#b7d69b', '#f0a35e', '#e8e0d0', '#7fb8c4', '#e7c1a0', '#f49a9a', '#c6b8e0'];

export function buildWorld(scene) {
  const F = { w0: new Faces(), w1: new Faces(), w2: new Faces(), gf: new Faces(), rail: new Faces(), plain: new Faces(), mark: new Faces(), road: new Faces(), leaf: new Faces(), tile: new Faces() }, fronds = [];
  const S = []; // sólidos sueltos con color por vértice
  const white = C('#fff');

  function building(x0, z0, x1, z1, floors, st, col) { // st = lados a la calle {n,s,e,w}
    const gh = 4.6, fh = 4, H = gh + floors * fh, win = F['w' + Math.floor(rnd() * 3)], o = Math.floor(rnd() * 4), ov = Math.floor(rnd() * 2);
    const sides = [['n', [x1, z0], [x0, z0], [0, 0, -1]], ['s', [x0, z1], [x1, z1], [0, 0, 1]], ['e', [x1, z1], [x1, z0], [1, 0, 0]], ['w', [x0, z0], [x0, z1], [-1, 0, 0]]];
    const trim = col.clone().lerp(white, .55), useRail = rnd() > .3;
    for (const [k, a, b, n] of sides) {
      const len = Math.hypot(a[0] - b[0], a[1] - b[1]), bays = Math.max(1, Math.round(len / 4));
      const P = (q, y, off = 0) => [q[0] + n[0] * off, y, q[1] + n[2] * off];
      if (st[k]) {
        F.gf.quad(P(a, 0), P(b, 0), P(b, gh), P(a, gh), n, o, 0, o + bays, 1, col);
        F.gf.u.splice(-12, 12, ...F.gf.u.slice(-12).map((v, i) => i % 2 ? v : v / 4));
        win.quad(P(a, gh), P(b, gh), P(b, H), P(a, H), n, o / 4, ov / 2, (o + bays) / 4, (ov + floors) / 2, col);
        // cornisa y balcones con volumen
        const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, alongX = n[0] === 0;
        const slab = (y, t, d, L = len) => S.push(box(alongX ? L : d, t, alongX ? d : L, mx + n[0] * d / 2, y, mz + n[2] * d / 2, trim));
        slab(H + .1, .5, .7); slab(H - .35, .18, .4); slab(gh, .3, .35);
        const ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len, bw = len / bays; // pilastras, toldos y macetas
        const At = (s, y, d, w, h, e, c, rx = 0) => { const g = new THREE.BoxGeometry(w, h, e); if (rx) g.rotateX(rx); g.rotateY(Math.atan2(n[0], n[2])); g.translate(a[0] + ux * s + n[0] * d, y, a[1] + uz * s + n[2] * d); S.push(paint(g, c)); };
        for (let q = 0; q <= bays; q++) { At(clamp(q * bw, .3, len - .3), gh / 2, .1, .55, gh, .22, trim); At(clamp(q * bw, .35, len - .35), gh - .45, .14, .7, .22, .34, trim); } for (const e of [.2, len - .2]) At(e, (gh + H) / 2, .07, .4, H - gh, .16, trim);
        for (let q = 0; q < bays; q++) {
          const s = (q + .5) * bw; if (rnd() > .72) { const t = pick(['#c8372d', '#1f7a5a', '#2462a8', '#e0a02c']); for (let k = -3; k <= 3; k++) At(s + k * .42, 3.05, .72, .42, .05, 1.35, k % 2 ? '#f6f1e4' : t, .42); }
          if (rnd() > .8) { At(s + 1.5, .45, .55, .42, .5, .42, '#a5532f'); bultos.push({ x: a[0] + ux * (s + 1.5) + n[0] * .55, z: a[1] + uz * (s + 1.5) + n[2] * .55, r: .45 }); for (let k = 0; k < 3; k++) S.push(ball(.26, a[0] + ux * (s + 1.5) + n[0] * .55 + (rnd() - .5) * .25, .9 + k * .16, a[1] + uz * (s + 1.5) + n[2] * .55 + (rnd() - .5) * .25, pick(['#3f7a36', '#4d8a3f', '#5d9a48']), 1, 7)); }
        }
        if (useRail) for (let f = 0; f < floors; f++) if (rnd() > .25) {
          const y = gh + f * fh + .12, d = 1.05, i0 = rnd() > .5 ? 0 : 1, L = len - i0 * 4; if (L < 3) continue;
          slab(y, .2, d, L);
          const t = L / len / 2, la = [mx + (a[0] - mx) * 2 * t, mz + (a[1] - mz) * 2 * t], lb = [mx + (b[0] - mx) * 2 * t, mz + (b[1] - mz) * 2 * t], rc = C('#4a4f55');
          F.rail.quad(P(la, y, d), P(lb, y, d), P(lb, y + 1.05, d), P(la, y + 1.05, d), n, 0, 0, L / 2, 1, rc);
          for (const e of [la, lb]) F.rail.quad(P(e, y), P(e, y, d), P(e, y + 1.05, d), P(e, y + 1.05), n, 0, 0, .5, 1, rc);
          if (rnd() > .6) for (let q = 0; q < 4; q++) { // ropa tendida
            const w = .5 + rnd() * .4, s = (rnd() - .5) * (L - 1.5);
            S.push(box(alongX ? w : .04, .8, alongX ? .04 : w, mx + (alongX ? s : n[0] * (d + .06)), y + .75, mz + (alongX ? n[2] * (d + .06) : s), pick(['#fff', '#e8554a', '#3f7fc0', '#f4c542', '#e9e9e9'])));
          }
        }
      } else F.plain.quad(P(a, 0), P(b, 0), P(b, H), P(a, H), n, 0, 0, len / 8, H / 8, col.clone().multiplyScalar(.86));
    }
    F.plain.flat(x0, z0, x1, z1, H, C('#a89a8a'), 8);
    if (rnd() > .35) { const tx = x0 + 2 + rnd() * (x1 - x0 - 4), tz = z0 + 2 + rnd() * (z1 - z0 - 4); S.push(cyl(.9, .9, 1.6, tx, H + 1.3, tz, pick(['#3b78b5', '#2b2f36', '#cfcfcf'])), box(2, .5, 2, tx, H + .25, tz, '#8c8075')); }
    if (rnd() > .7) S.push(box(3.4, 2.6, 3, (x0 + x1) / 2, H + 1.3, (z0 + z1) / 2, col));
  }
  function row(x0, z0, x1, z1, alongX, st, tall) {
    let p = alongX ? x0 : z0; const e = alongX ? x1 : z1;
    while (p < e - .1) {
      let w = 8 + Math.floor(rnd() * 3) * 4; if (e - p - w < 8) w = e - p;
      const q = p + w, s = { ...st };
      if (alongX) { s.w = st.w && p === x0; s.e = st.e && Math.abs(q - x1) < .1; } else { s.n = st.n && p === z0; s.s = st.s && Math.abs(q - z1) < .1; }
      building(alongX ? p : x0, alongX ? z0 : p, alongX ? q : x1, alongX ? z1 : q, (tall ? 2 : 1) + Math.floor(rnd() * (tall ? 5 : 3)), s, C(pick(PAINTS))); p = q;
    }
  }
  const walk = (x0, z0, x1, z1, c = '#b9b2a6') => { F.tile.flat(x0 + .25, z0 + .25, x1 - .25, z1 - .25, .184, C(c).lerp(white, .25), 4); S.push(box(x1 - x0, .18, z1 - z0, (x0 + x1) / 2, .09, (z0 + z1) / 2, c)); };

  function palm(x, z, h = 7 + rnd() * 3) {
    S.push(cyl(.16, .28, h, x, h / 2, z, '#b9aa92', 7), cyl(.17, .2, 1.1, x, h + .3, z, '#6f9a4c', 7)); posts.push({ x, z, r: .35 });
    for (let i = 0; i < 15; i++) {
      const g = new THREE.PlaneGeometry(1.5, 3.4, 2, 5); g.translate(0, 1.7, 0);
      const p = g.attributes.position; for (let j = 0; j < p.count; j++) { const t = p.getY(j) / 3.4; p.setZ(j, -t * t * 1.9 * (i % 3 === 0 ? .4 : 1.1) - Math.abs(p.getX(j)) * .45); }
      g.rotateX(1.05); g.rotateY(i * 2.399); g.translate(x, h + .8, z); g.computeVertexNormals(); fronds.push(paint(g, i % 2 ? '#fff' : '#d5e0c0'));
    }
  }
  function tree(x, z, s = 1) {
    S.push(cyl(.2 * s, .32 * s, 3.2 * s, x, 1.6 * s, z, '#6b5540', 7)); posts.push({ x, z, r: .4 });
    for (let i = 0; i < 4; i++) { const g = new THREE.IcosahedronGeometry((1 + rnd() * .4) * s, 1); g.scale(1, .75, 1); g.translate(x + (rnd() - .5) * 1.6 * s, (3.9 + rnd() * .8) * s, z + (rnd() - .5) * 1.6 * s); S.push(paint(g, '#24461f')); }
    for (let i = 0; i < 46; i++) { // ramos de hojas mirando hacia fuera de la copa
      const u = clamp(rnd() * 2 - .75, -.7, 1), th = i * 2.399, q = Math.sqrt(1 - u * u), n = new THREE.Vector3(Math.cos(th) * q, u, Math.sin(th) * q), c = new THREE.Vector3(x + n.x * 2.15 * s, (4.1 + n.y * 1.5) * s, z + n.z * 2.15 * s);
      const f = n.clone().add(new THREE.Vector3(rnd() - .5, rnd() - .3, rnd() - .5).multiplyScalar(1.1)).normalize(), a = new THREE.Vector3(0, 1, 0).cross(f).normalize(), b = f.clone().cross(a), z0 = (1 + rnd() * .45) * s, P = (m, o) => c.clone().addScaledVector(a, m * z0).addScaledVector(b, o * z0).toArray();
      const nn = n.clone().add(new THREE.Vector3(0, .5, 0)).normalize().toArray(); F.leaf.quad(P(-1, -1), P(1, -1), P(1, 1), P(-1, 1), nn, 0, 0, 1, 1, C('#fff').multiplyScalar(.62 + .4 * (n.y + .7) / 1.7 + rnd() * .12));
    }
  }
  function lamp(x, z, h = 5.2) {
    S.push(cyl(.07, .12, h, x, h / 2, z, '#2b3a35', 6), ball(.3, x, h + .2, z, '#fff3d0', 1, 8), cyl(.22, .26, .4, x, .2, z, '#2b3a35', 8)); lamps.push([x, h + .2, z]);
  }
  const bench = (x, z, ry) => { S.push(box(2, .12, .55, x, .6, z, '#d9d2c2', ry), box(1.7, .42, .4, x, .36, z, '#bfb6a5', ry)); };

  // ---------- calles ----------
  F.road.flat(-300, -10, 300, 440, 0, white, 10);
  const yl = C('#e8c24a'), wh = C('#e9e6dd');
  const dash = (x, z, w, d, c) => F.mark.flat(x - w / 2, z - d / 2, x + w / 2, z + d / 2, .015, c);
  for (let i = 0; i < SX.length; i++) for (let j = 0; j < SZ.length; j++) {
    const a = SX[i], b = SZ[j];
    if (i < SX.length - 1) { const q = SX[i + 1]; for (let x = a.p + a.hw + 5; x < q.p - q.hw - 4; x += 5) { dash(x, b.p, 2.4, .18, yl); if (j === 0) { dash(x, 8.6, 3, .12, wh); dash(x, -8.6, 3, .12, wh); } } }
    if (j < SZ.length - 1 && i !== 4) { const q = SZ[j + 1]; for (let z = b.p + b.hw + 5; z < q.p - q.hw - 4; z += 5) dash(a.p, z, .18, 2.4, yl); }
    for (const s of [-1, 1]) { // pasos de cebra
      if (!(i === 0 && s < 0) && !(i === SX.length - 1 && s > 0)) for (let z = b.p - b.hw + 1; z < b.p + b.hw - .5; z += 1.3) dash(a.p + s * (a.hw + 2), z, 2.2, .6, wh);
      if (!(j === 0 && s < 0) && !(j === SZ.length - 1 && s > 0)) for (let x = a.p - a.hw + 1; x < a.p + a.hw - .5; x += 1.3) if (i !== 4 || Math.abs(x) > 5) dash(x, b.p + s * (b.hw + 2), .6, 2.2, wh);
    }
  }
  // ---------- manzanas ----------
  const ex = [-300, ...SX.map(s => s.p), 300], ez = [...SZ.map(s => s.p), 380];
  for (let i = 0; i < ex.length - 1; i++) for (let j = 0; j < ez.length - 1; j++) {
    const L = SX[i - 1], R = SX[i], T = SZ[j], Bt = SZ[j + 1];
    const x0 = L ? L.p + L.hw : ex[i], x1 = R ? R.p - R.hw : ex[i + 1], z0 = (!L || !R) && j === 0 ? WALL_Z : T.p + T.hw, z1 = Bt ? Bt.p - Bt.hw : ez[j + 1];
    if (!Bt && (i === 4 || i === 5)) continue; // aquí va el Capitolio
    const edge = !L || !R || !Bt, w = 3.2;
    walk(x0, z0, x1, z1);
    if (!edge) blocks.push({ x0: x0 + 1.5, x1: x1 - 1.5, z0: z0 + 1.5, z1: z1 - 1.5 });
    const bx0 = x0 + (L ? w : 0), bx1 = x1 - (R ? w : 0), bz0 = z0 + w, bz1 = z1 - (Bt ? w : 0);
    const park = !edge && ((i === 5 && j === 4) || (i === 2 && j === 2) || (i === 7 && j === 1));
    if (park) {
      S.push(box(bx1 - bx0, .06, bz1 - bz0, (bx0 + bx1) / 2, .2, (bz0 + bz1) / 2, '#6f9a52'));
      const cx = (bx0 + bx1) / 2, cz = (bz0 + bz1) / 2;
      S.push(box(bx1 - bx0, .06, 3, cx, .23, cz, '#d8cdb6'), box(3, .06, bz1 - bz0, cx, .23, cz, '#d8cdb6'), cyl(6, 6, .08, cx, .24, cz, '#d8cdb6', 24));
      S.push(box(3.2, 1, 3.2, cx, .7, cz, '#eee9dd'), box(2, 2.6, 2, cx, 2.4, cz, '#f5f1e8'), cyl(.28, .42, 1.7, cx, 4.5, cz, '#f8f6f0'), ball(.3, cx, 5.6, cz, '#f8f6f0')); posts.push({ x: cx, z: cz, r: 2 });
      for (let k = 0; k < 14; k++) { const x = bx0 + 3 + rnd() * (bx1 - bx0 - 6), z = bz0 + 3 + rnd() * (bz1 - bz0 - 6); if (Math.abs(x - cx) < 4 || Math.abs(z - cz) < 4) continue; k % 3 ? tree(x, z, 1.1) : palm(x, z); }
      for (const s of [-1, 1]) { bench(cx + s * 4, cz + 6.5, 0); bench(cx + s * 4, cz - 6.5, 0); lamp(cx + s * 7, cz + 2.5); lamp(cx + s * 7, cz - 2.5); }
      continue;
    }
    const st = { n: true, s: !!Bt, e: !!R, w: !!L }, D = 13, sea = j === 0;
    if (bx1 - bx0 < 30 || bz1 - bz0 < 30) row(bx0, bz0, bx1, bz1, bx1 - bx0 > bz1 - bz0, st, sea);
    else {
      row(bx0, bz0, bx1, bz0 + D, true, { n: 1, s: 0, e: st.e, w: st.w }, sea); row(bx0, bz1 - D, bx1, bz1, true, { n: 0, s: st.s, e: st.e, w: st.w });
      row(bx0, bz0 + D, bx0 + D, bz1 - D, false, { w: st.w, n: 0, s: 0, e: 0 }); row(bx1 - D, bz0 + D, bx1, bz1 - D, false, { e: st.e, n: 0, s: 0, w: 0 });
    }
    solids.push({ x0: bx0, x1: bx1, z0: bz0, z1: bz1, h: 16 });
    if (!edge) for (let x = x0 + 8; x < x1 - 6; x += 18) { lamp(x, z0 + .7); lamp(x + 6, z1 - .7); }
  }
  // ---------- Paseo del Prado ----------
  for (let j = 0; j < SZ.length - 1; j++) {
    const a = SZ[j].p + SZ[j].hw + 4, b = SZ[j + 1].p - SZ[j + 1].hw - 4;
    S.push(box(9, .34, b - a, 0, .17, (a + b) / 2, '#d9cdb8'));
    for (let z = a + 1.5; z < b - 1; z += 3) S.push(box(1.7, .03, 1.7, ((z / 3) | 0) % 2 ? 1 : -1, .355, z, '#a9866a', Math.PI / 4));
    for (const s of [-1, 1]) { S.push(box(.35, .6, b - a, s * 4.3, .62, (a + b) / 2, '#e6dcc8')); for (let z = a + 4; z < b - 2; z += 9) { tree(s * 3.4, z, 1); if (z + 4 < b) lamp(s * 3.9, z + 4.5, 4.4); } }
    for (let z = a + 8; z < b - 4; z += 18) { bench(-2.4, z, Math.PI / 2); bench(2.4, z, Math.PI / 2); }
    for (const z of [a + .8, b - .8]) for (const s of [-1, 1]) S.push(box(1.5, 1.3, 1.2, s * 3.6, 1, z, '#e6dcc8'), ball(.55, s * 3.6, 2.1, z, '#5d4a35', .8), ball(.33, s * 3.6, 2.5, z + .5, '#5d4a35')); // leones
  }
  // ---------- Malecón ----------
  walk(-234, WALL_Z, 234, -9, '#c3baa9'); S.push(box(480, 1.25, 1.1, 0, .6, WALL_Z - .5, '#cfc5b2'), box(480, 4, 1.2, 0, -2, WALL_Z - .6, '#8f8676'));
  solids.push({ x0: -300, x1: 300, z0: WALL_Z - 60, z1: WALL_Z + .1, h: 1 });
  for (let x = -225; x <= 225; x += 18) lamp(x, -9.7, 6.4);
  for (let x = -240; x < 240; x += 5) { const g = new THREE.DodecahedronGeometry(.9 + rnd() * 1.3, 0); g.translate(x + rnd() * 4, -2.6, WALL_Z - 3 - rnd() * 3); S.push(paint(g, pick(['#5c564d', '#6a6357', '#4b463f']))); }
  // ---------- Capitolio ----------
  (() => {
    const z = 350, c = '#efe8d8', d = '#ddd3bf';
    walk(-51, 312, 51, 380, '#cfc6b4');
    for (let k = 0; k < 9; k++) S.push(box(28 - k * .5, .35, 11 - k * 1.1, 0, .3 + k * .35, 331 + k * .55, d));
    S.push(box(88, 13, 22, 0, 6.5 + .2, z, c), box(90, .9, 24, 0, 13.4, z, d), box(26, 16, 26, 0, 8, z - 2, c), box(28, 1, 27, 0, 16.2, z - 2, d), box(86, 1.2, 21, 0, 14.4, z, c));
    for (let x = -42; x <= 42; x += 4.2) if (Math.abs(x) > 13.5) { S.push(cyl(.5, .58, 9.6, x, 7.6, z - 12, c, 10), box(1.7, 4.6, .3, x + 2.1, 7, z - 11.05, '#4a4238')); }
    for (const s of [-1, 1]) S.push(box(30, 2.7, 3, s * 29, 1.4, z - 12, d));
    for (let x = -11; x <= 11; x += 3.66) S.push(cyl(.75, .85, 12, x, 9.4, z - 17, '#f6f0e2', 12));
    S.push(box(26, 1.8, 5, 0, 16.2, z - 16, d)); const ped = new THREE.CylinderGeometry(13.5, 13.5, 4.6, 3, 1); ped.rotateX(-Math.PI / 2); ped.rotateY(0); ped.scale(1, .28, 1); ped.translate(0, 18.6, z - 16); S.push(paint(ped, c));
    S.push(cyl(11, 11.6, 3.4, 0, 18.4, z - 2, c, 28), cyl(7.6, 7.6, 8, 0, 24, z - 2, c, 28), cyl(9.9, 9.9, .8, 0, 28.6, z - 2, d, 28), cyl(8.2, 8.6, 2.6, 0, 30, z - 2, c, 28));
    for (let k = 0; k < 20; k++) { const t = k / 20 * Math.PI * 2; S.push(cyl(.42, .46, 8, Math.cos(t) * 9, 24.2, z - 2 + Math.sin(t) * 9, '#f6f0e2', 8)); }
    const dome = new THREE.SphereGeometry(8.1, 32, 14, 0, 7, 0, Math.PI / 2); dome.scale(1, 1.2, 1); dome.translate(0, 31.2, z - 2); S.push(paint(dome, '#d9a93c'));
    for (let k = 0; k < 16; k++) { const g = new THREE.TorusGeometry(8.2, .13, 5, 14, Math.PI / 2); g.scale(1, 1.2, 1); g.rotateY(k / 16 * Math.PI * 2); g.translate(0, 31.2, z - 2); S.push(paint(g, '#f3d27a')); }
    S.push(cyl(1.5, 1.8, 3.2, 0, 42, z - 2, c, 12), cyl(.1, 1.6, 2.6, 0, 44.8, z - 2, '#d9a93c', 12));
    solids.push({ x0: -45, x1: 45, z0: 337.5, z1: 380, h: 18 }, { x0: -13, x1: 13, z0: 333.5, z1: 340, h: 18 });
    for (const x of [-40, -32, -24, 24, 32, 40]) palm(x, 321, 11); for (const x of [-46, -20, 20, 46]) lamp(x, 315);
    S.push(box(101, .05, 14, 0, .2, 320, '#c9bfa9'));
  })();
  // ---------- El Morro, al otro lado de la bahía ----------
  const X = 150, Z = -190;
  for (let k = 0; k < 26; k++) { const g = new THREE.DodecahedronGeometry(9 + rnd() * 9, 0); g.scale(1, .5, 1); g.translate(X - 70 + k * 7 + rnd() * 6, -2, Z + rnd() * 20); S.push(paint(g, pick(['#7b7263', '#8a806f', '#6b6355']))); }
  for (const [w, h, d, x, y, zz] of [[110, 13, 26, 10, 8, 0], [40, 18, 22, -35, 10, 2], [30, 9, 18, 60, 15, 4]]) { const g = new THREE.CylinderGeometry(.46, .6, 1, 4); g.rotateY(Math.PI / 4); g.scale(w * 1.4, h, d * 1.4); g.translate(X + x, y, Z + zz); S.push(paint(g.toNonIndexed(), '#b39f80')); }
  S.push(cyl(2.4, 3.4, 26, X - 42, 31, Z, '#e9e2d2', 16), cyl(3.2, 3.2, .8, X - 42, 44, Z, '#c9bfa9', 16), cyl(1.6, 1.6, 3, X - 42, 46, Z, '#f9e9a8', 10), cyl(.1, 2, 2, X - 42, 48.4, Z, '#9c3b2e', 10));
  const beam = new THREE.Mesh(new THREE.ConeGeometry(9, 150, 16, 1, true).rotateZ(Math.PI / 2).translate(75, 0, 0), new THREE.MeshBasicMaterial({ alphaMap: tex(canvas(4, 128, (g, w, h) => { const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, '#fff'); r.addColorStop(.9, '#000'); g.fillStyle = r; g.fillRect(0, 0, w, h); }), false, false), color: '#ffe9a8', transparent: true, opacity: 0, side: 2, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  beam.position.set(X - 42, 46, Z); scene.add(beam);

  // ---------- mallas ----------
  const add = (g, m, cast = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; o.matrixAutoUpdate = false; scene.add(o); return o; };
  const litMats = [];
  ['w0', 'w1', 'w2'].forEach((k, i) => { const t = facade(i), m = new THREE.MeshLambertMaterial({ map: t.day, bumpMap: t.day, bumpScale: 3, emissiveMap: t.lit, emissive: '#fff', emissiveIntensity: 0, vertexColors: true }); litMats.push(m); add(F[k].geo(), m); });
  const gt = groundFloor(), gm = new THREE.MeshLambertMaterial({ map: gt.day, bumpMap: gt.day, bumpScale: 3, emissiveMap: gt.lit, emissive: '#fff', emissiveIntensity: 0, vertexColors: true }); litMats.push(gm); add(F.gf.geo(), gm);
  const plainT = tex(canvas(256, 256, (g, w, h) => { g.fillStyle = '#ece6da'; g.fillRect(0, 0, w, h); stains(g, w, h, 60, .3); }));
  add(F.plain.geo(), new THREE.MeshLambertMaterial({ map: plainT, vertexColors: true }));
  const leafT = tex(canvas(256, 256, (g, w, h) => { for (let i = 0; i < 190; i++) { const a = rnd() * 7, r = Math.sqrt(rnd()) * 108; g.save(); g.translate(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); g.rotate(rnd() * 7); g.fillStyle = pick(['#4f8f3c', '#3f7a31', '#66a648', '#2f6428', '#78b552']); g.beginPath(); g.ellipse(0, 0, 15, 6.5, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(20,50,15,.35)'; g.beginPath(); g.moveTo(-14, 0); g.lineTo(14, 0); g.stroke(); g.restore(); } }));
  const frT = tex(canvas(128, 256, (g, w, h) => { g.lineCap = 'round'; for (let y = 6; y < 250; y += 4.5) { const L = 60 * Math.sin(.35 + (1 - y / 256) * 2.5); for (const s of [-1, 1]) { g.strokeStyle = pick(['#4f8a3a', '#3d7433', '#6ba04a']); g.lineWidth = 3.6; g.beginPath(); g.moveTo(64, y); g.quadraticCurveTo(64 + s * L * .5, y - 12, 64 + s * L, y - 4); g.stroke(); } } g.strokeStyle = '#8a9a52'; g.lineWidth = 5; g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 256); g.stroke(); }), false);
  add(F.leaf.geo(), new THREE.MeshLambertMaterial({ map: leafT, alphaTest: .45, vertexColors: true, side: 2 })); add(merge(fronds), new THREE.MeshLambertMaterial({ map: frT, alphaTest: .4, vertexColors: true, side: 2 }));
  const tileT = tex(canvas(256, 256, (g, w, h) => { for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) { const v = 205 + rnd() * 35; g.fillStyle = `rgb(${v},${v - 4},${v - 12})`; g.fillRect(x * 64, y * 64, 64, 64); } stains(g, w, h, 26, .22); g.strokeStyle = 'rgba(70,62,52,.55)'; g.lineWidth = 2.5; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 64, 0); g.lineTo(k * 64, h); g.moveTo(0, k * 64); g.lineTo(w, k * 64); g.stroke(); } }));
  add(F.tile.geo(), new THREE.MeshLambertMaterial({ map: tileT, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), false);
  add(F.rail.geo(), new THREE.MeshLambertMaterial({ map: railTex(), alphaTest: .4, side: 2, vertexColors: true }), false);
  const sm = new THREE.MeshLambertMaterial({ vertexColors: true, side: 2 }), cells = {}; // por zonas, para no dibujar lo que no se ve
  for (const g of S) { g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()), k = Math.round(c.x / 80) + '_' + Math.round(c.z / 80); (cells[k] = cells[k] || []).push(g); }
  for (const k in cells) add(merge(cells[k]), sm);
  const asphalt = tex(canvas(512, 512, (g, w, h) => {
    g.fillStyle = '#63615f'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const v = 70 + rnd() * 65; g.fillStyle = `rgba(${v},${v},${v},.35)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
    for (let i = 0; i < 4; i++) { g.fillStyle = `rgba(50,49,48,${.07 + rnd() * .1})`; g.fillRect(rnd() * w, rnd() * h, 40 + rnd() * 110, 30 + rnd() * 60); }
    g.strokeStyle = 'rgba(40,38,36,.32)'; for (let i = 0; i < 9; i++) { let x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) g.lineTo(x += (rnd() - .5) * 50, y += (rnd() - .5) * 50); g.stroke(); }
  }));
  const road = add(F.road.geo(), new THREE.MeshStandardMaterial({ map: asphalt, roughness: .85, vertexColors: true }), false);
  add(F.mark.geo(), new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), false);

  // luces de las farolas: halo + charco de luz en el suelo
  const gl = glowTex(), lp = new THREE.BufferGeometry(); lp.setAttribute('position', new THREE.Float32BufferAttribute(lamps.flat(), 3));
  const halo = new THREE.PointsMaterial({ map: gl, color: '#ffc873', size: 4.5, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }); scene.add(new THREE.Points(lp, halo));
  const pools = new Faces(); for (const [x, , z] of lamps) pools.quad([x - 7, .22, z + 7], [x + 7, .22, z + 7], [x + 7, .22, z - 7], [x - 7, .22, z - 7], [0, 1, 0], 0, 0, 1, 1, white);
  const pool = new THREE.MeshBasicMaterial({ map: gl, color: '#ffab4d', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }); const pm = new THREE.Mesh(pools.geo(), pool); pm.renderOrder = 2; scene.add(pm);

  // ---------- mar ----------
  const U = { amp: { value: 0 }, t: { value: 0 }, sun: { value: new THREE.Vector3(0, 1, 0) }, sunC: { value: C('#fff') }, top: { value: C('#4a90d9') }, hor: { value: C('#cfe6f5') }, night: { value: 0 }, deep: { value: C('#0b5a78') } };
  const seaM = new THREE.Mesh((() => { const g = new THREE.PlaneGeometry(2, 2, 130, 130).rotateX(-Math.PI / 2), p = g.attributes.position, f = v => Math.sign(v) * Math.pow(Math.abs(v), 2.3) * 1200; for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i)), -2.4, f(p.getZ(i))); return g; })(), new THREE.ShaderMaterial({
    uniforms: U, vertexShader: 'uniform float t,amp;varying vec3 w;varying float H;void main(){w=(modelMatrix*vec4(position,1.)).xyz;H=(sin(w.x*.09+t*1.1)*.5+sin(w.z*.13+t*1.4+w.x*.04)*.5)*(1.-smoothstep(150.,600.,length(position.xz)));w.y+=H*amp;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: `uniform float t,night,amp;uniform vec3 sun,sunC,top,hor,deep;varying vec3 w;varying float H;
    vec2 g(vec2 p,vec2 d,float f,float s){return d*cos(dot(p,d)*f+t*s)*f;}
    void main(){vec2 p=w.xz;float dist=length(cameraPosition-w);float k=1./(1.+dist*.012);
    vec2 n=g(p,vec2(.6,.8),.35,1.1)*.22+g(p,vec2(-.8,.6),.8,1.6)*.1+g(p,vec2(.2,.98),1.7,2.3)*.05+g(p,vec2(.95,-.3),3.1,3.)*.025+g(p,vec2(-.4,-.9),5.3,4.)*.012;
    float c2=cos(w.z*.13+t*1.4+w.x*.04)*.5;n+=amp*k*1.6*vec2(cos(w.x*.09+t*1.1)*.045+c2*.04,c2*.13);
    vec3 N=normalize(vec3(-n.x*(k+.25),1.,-n.y*(k+.25)));vec3 V=normalize(cameraPosition-w);
    float f=.04+.96*pow(1.-max(dot(N,V),0.),5.);vec3 R=reflect(-V,N);vec3 sky=mix(hor,top,clamp(R.y*1.6,0.,1.));
    vec3 c=mix(mix(deep,vec3(.1,.62,.62),smoothstep(-90.,-14.,w.z)*.55)*(1.-night*.85),sky,f);
    c+=sunC*pow(max(dot(R,sun),0.),180.)*2.2*step(0.,sun.y+.05);
    float foam=smoothstep(-20.,-15.,w.z+sin(w.x*.35+t)*1.4+sin(w.x*.9-t*1.7)*.8);c=mix(c,vec3(.95)*(1.-night*.8),foam*.7);
    c=mix(c,vec3(.8)*(1.-night*.75),smoothstep(.45,1.,H+n.x*.7)*.45*smoothstep(.8,1.5,amp));
    c=mix(c,hor,1.-exp(-dist*(.0011+.006*smoothstep(.8,1.6,amp))));gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); seaM.frustumCulled = false; scene.add(seaM);
  // ---------- cielo con nubes ----------
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), new THREE.ShaderMaterial({
    side: 1, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float t,night;uniform vec3 sun,sunC,top,hor;varying vec3 d;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p*=2.1;a*=.5;}return s;}
    void main(){vec3 D=normalize(d);float y=max(D.y,0.);vec3 c=mix(hor,top,pow(y,.55));
    float s=max(dot(D,sun),0.);c+=sunC*(pow(s,900.)*6.+pow(s,24.)*.28+pow(s,5.)*.12);
    if(D.y>.01){vec2 q=D.xz/(D.y+.12)*1.5+t*.006;float k=smoothstep(.48,.82,fb(q));vec3 cc=mix(sunC*1.05+.08,hor*.8,smoothstep(.5,1.,fb(q+.25)));c=mix(c,cc*(1.-night*.88),k*.8*smoothstep(.01,.16,D.y));
    float st=step(.9975,h(floor(D.xz/(D.y+.3)*170.)));c+=st*night*(1.-k)*.8;}
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); sky.frustumCulled = false; sky.renderOrder = 1; scene.add(sky);

  // ---------- hora del día ----------
  const sun = new THREE.DirectionalLight('#fff', 3), hemi = new THREE.HemisphereLight('#bcd8f0', '#a58d6e', 1.2);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 1, far: 420 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .06;
  scene.add(sun, sun.target, hemi); scene.fog = new THREE.Fog('#cfe6f5', 130, 720);
  const K = [ // elevación del sol → paleta
    [-.35, '#081230', '#1c2c52', '#8ea4e0', .75, '#4a5f9a', 1.5], [-.08, '#16234c', '#b0563f', '#ff8a50', .5, '#6f6f9c', 1.5],
    [.1, '#3a6ab0', '#ffb27a', '#ffa860', 2.1, '#b8aabf', 1.7], [.35, '#2f7fd0', '#d8e8ee', '#ffe2b8', 3.0, '#c4d8ea', 2.0], [1, '#2272cc', '#c4e2f4', '#fff4e0', 3.3, '#cfe2f2', 2.1]].map(r => r.map(v => typeof v === 'string' ? C(v) : v));
  const dir = new THREE.Vector3();
  return {
    U, sky, sun, road,
    mar(a, at) { U.amp.value = a; seaM.position.set(at ? at[0] : 0, 0, at ? at[1] : -1214); },
    update(hour, t, fx, fz, dark, storm, flash) {
      const a = (hour - 6) / 12 * Math.PI, el = Math.sin(a); dir.set(Math.cos(a) * .8, el, -.38).normalize();
      let i = 0; while (i < K.length - 2 && el > K[i + 1][0]) i++; const p = K[i], q = K[i + 1], f = clamp((el - p[0]) / (q[0] - p[0]), 0, 1), mx = k => p[k].clone().lerp(q[k], f), ml = k => p[k] + (q[k] - p[k]) * f;
      const night = clamp((.06 - el) / .22, 0, 1);
      U.t.value = t; U.sun.value.copy(dir); U.top.value.copy(mx(1)); U.hor.value.copy(mx(2)); U.sunC.value.copy(mx(3)).multiplyScalar(1 - night * .9); U.night.value = night;
      const l = el > -.06 ? dir : new THREE.Vector3(.4, .8, -.45).normalize(); // de noche, la luna
      sun.color.copy(mx(3)); sun.intensity = ml(4) * (el > -.06 ? clamp((el + .06) * 9, .12, 1) : clamp((-.06 - el) * 9, .12, 1)); hemi.color.copy(mx(5)); hemi.intensity = ml(6) + night * .75;
      const sx = Math.round(fx / 2) * 2, sz = Math.round(fz / 2) * 2; sun.target.position.set(sx, 0, sz); sun.position.set(sx + l.x * 190, Math.max(l.y, .16) * 190, sz + l.z * 190);
      if (storm) { const g = C('#2a323e').lerp(C('#aebbd0'), (flash || 0) * .7); U.top.value.lerp(g, .85); U.hor.value.lerp(g, .9); hemi.intensity = hemi.intensity * .8 + (flash || 0) * 3; sun.intensity *= .35; } scene.fog.near = storm ? 12 : 130; scene.fog.far = storm ? 210 : 720;
      scene.fog.color.copy(U.hor.value); for (const m of litMats) m.emissiveIntensity = night * (dark ? 0 : .95); halo.opacity = dark ? 0 : night; pool.opacity = dark ? 0 : night * .6;
      beam.material.opacity = dark ? 0 : night * .13; beam.rotation.y = t * .5; return night;
    }
  };
}
