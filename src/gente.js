// Gente: cuerpos articulados (codos, rodillas, pies, cuello, boca y ojos) dibujados con InstancedMesh.
import * as THREE from 'three';
import { box, cyl, ball, paint, merge, rnd } from './world.js';
const any = a => a[Math.floor(Math.random() * a.length)], { sin, cos, max, min, abs, exp, PI } = Math;
export const SKIN = ['#8d5a3a', '#6b4128', '#c68e66', '#e0ac85', '#4e2f1e', '#a86f48'], SHIRT = ['#fff', '#e8463c', '#f2c12e', '#2f8fd0', '#3aa76a', '#f28bb0', '#f5f1e6', '#7a4fb0', '#ff8a3c', '#1d2b48'], PANT = ['#2d3c5a', '#4a4a4a', '#c9b48a', '#7a6248', '#1c1c22', '#dcd6c8'], HAIR = ['#16100c', '#2a1a10', '#0d0d0d', '#5a3a1c', '#b9b4aa'];
const V2 = (x, y) => new THREE.Vector2(x, y), giro = (pts, seg = 14) => new THREE.LatheGeometry(pts.map(p => V2(...p)), seg), W = '#fff';
const hueso = (r1, r2, l, s = 10) => merge([paint(new THREE.CylinderGeometry(r1, r2, l, s, 1, true).translate(0, -l / 2, 0), W), ball(r1, 0, 0, 0, W, 1, s), ball(r2, 0, -l, 0, W, 1, s)]);
const T1 = .41, T2 = .41; // muslo y pierna
const craneo = (() => { const g = new THREE.SphereGeometry(.125, 20, 16), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let [x, y, z] = [p.getX(i), p.getY(i) * 1.18, p.getZ(i) * 1.06]; const k = max(0, -y) / .147; x *= .94 - k * .26; z = z * (1 - k * .16) + k * .018; p.setXYZ(i, x, y, z); } g.computeVertexNormals(); return g.translate(0, .17, 0); })();
const LADOS = [1, -1], PARTS = { // [geometría, piezas por persona]
  pecho: [giro([[.001, -.06], [.135, -.05], [.14, .04], [.158, .16], [.185, .28], [.197, .36], [.18, .43], [.12, .485], [.06, .51], [.001, .515]], 18).scale(1, 1, .64), 1],
  cadera: [merge([paint(giro([[.001, -.13], [.09, -.12], [.15, -.06], [.163, .0], [.15, .07], [.142, .1], [.001, .1]], 18).scale(1, 1, .78), W), paint(giro([[.146, .055], [.153, .06], [.15, .09], [.14, .095]], 18).scale(1, 1, .8), '#4a3a2c')]), 1],
  cabeza: [merge([paint(craneo, W), paint(new THREE.CylinderGeometry(.052, .064, .16, 12).translate(0, .02, -.008), W), paint(new THREE.SphereGeometry(.021, 8, 8).scale(.85, 1.5, 1).rotateX(-.25).translate(0, .163, .134), W), paint(new THREE.SphereGeometry(.02, 8, 6).scale(1.1, .7, .8).translate(0, .145, .139), '#eee'), ...LADOS.map(s => paint(new THREE.SphereGeometry(.03, 8, 8).scale(.45, 1.1, .8).translate(s * .117, .17, -.005), '#eadcd4'))]), 1],
  ojos: [merge(LADOS.flatMap(s => [paint(new THREE.SphereGeometry(.0205, 10, 8).scale(1, .74, .6).translate(s * .04, 0, .1095), '#f7f3ee'), paint(new THREE.SphereGeometry(.0105, 8, 8).scale(1, 1, .5).translate(s * .039, 0, .1195), '#1d120c')])), 1],
  cejas: [merge(LADOS.map(s => paint(new THREE.CapsuleGeometry(.0055, .034, 3, 6).rotateZ(PI / 2 - s * .14).rotateY(s * .3).translate(s * .042, 0, .1165), '#1a1210'))), 1],
  boca: [merge([paint(new THREE.SphereGeometry(.026, 10, 8).scale(1, .5, .38).translate(0, 0, .116), '#5c211d'), paint(new THREE.TorusGeometry(.021, .0055, 6, 14).scale(1.15, .62, .9).translate(0, 0, .122), '#a5564a')]), 1],
  pelo: [merge([paint(new THREE.SphereGeometry(.137, 18, 10, 0, 7, 0, 1.5).scale(.985, 1.17, 1.05).rotateX(-.42).translate(0, .176, -.006), W), paint(new THREE.SphereGeometry(.1355, 14, 8, PI + .2, PI - .4, .8, 1.32).scale(.97, 1.16, 1.07).translate(0, .172, -.004), W)]), 1],
  melena: [merge([paint(new THREE.CapsuleGeometry(.1, .2, 4, 12).scale(1.2, 1, .62).translate(0, .05, -.075), W), ...LADOS.map(s => paint(new THREE.CapsuleGeometry(.034, .16, 3, 8).scale(.8, 1, 1.2).translate(s * .112, .1, -.02), W))]), 1],
  saya: [giro([[.001, .112], [.15, .112], [.164, .085], [.178, .0], [.205, -.16], [.25, -.4], [.262, -.47]], 20).scale(1, 1, .84), 1],
  sombrero: [merge([cyl(.27, .27, .018, 0, .25, 0, W, 22), cyl(.118, .146, .13, 0, .315, 0, W, 16), cyl(.149, .152, .035, 0, .272, 0, '#333', 16)]), 1],
  brazo: [hueso(.05, .041, .27), 2], manga: [giro([[.001, .062], [.045, .052], [.07, .012], [.071, -.07], [.074, -.19], [.062, -.195]], 12), 2],
  ante: [merge([hueso(.041, .031, .235), paint(new THREE.SphereGeometry(.043, 10, 8).scale(.55, 1.05, .95).translate(0, -.285, .002), W), paint(new THREE.CapsuleGeometry(.02, .05, 3, 8).scale(.85, 1, 1.75).rotateX(-.2).translate(0, -.338, .008), W), paint(new THREE.CapsuleGeometry(.0115, .042, 3, 6).rotateX(-.65).translate(0, -.285, .046), W)]), 2],
  muslo: [hueso(.088, .062, T1, 12), 2], pierna: [merge([hueso(.06, .041, T2, 12), paint(new THREE.SphereGeometry(.052, 10, 8).scale(.9, 2.1, .95).translate(0, -.13, -.014), W)]), 2],
  zapato: [merge([paint(new THREE.CapsuleGeometry(.047, .13, 4, 10).rotateX(PI / 2).scale(1, .78, 1).translate(0, -.012, .048), W), paint(new THREE.BoxGeometry(.09, .022, .235).translate(0, -.04, .045), '#777')]), 2]
};
const tubo = (a, b, l) => new THREE.CylinderGeometry(a, b, l, 6, 1, true).translate(0, -l / 2, 0), LEJOS = {
  pecho: giro([[.135, -.05], [.16, .17], [.196, .35], [.16, .45], [.001, .51]], 8).scale(1, 1, .64), cadera: giro([[.001, -.12], [.155, -.04], [.15, .1]], 8).scale(1, 1, .78),
  cabeza: merge([paint(new THREE.SphereGeometry(.125, 8, 7).scale(.95, 1.15, 1.04).translate(0, .17, 0), W), paint(new THREE.CylinderGeometry(.052, .064, .12, 6, 1, true).translate(0, .02, 0), W), box(.12, .014, .02, 0, .19, .122, '#2a1a12')]),
  pelo: new THREE.SphereGeometry(.139, 8, 5, 0, 7, 0, 1.75).scale(.985, 1.16, 1.06).rotateX(-.4).translate(0, .176, -.006), melena: merge([paint(new THREE.CylinderGeometry(.11, .1, .28, 7).scale(1.15, 1, .6).translate(0, .06, -.075), W)]),
  saya: giro([[.15, .11], [.178, 0], [.262, -.47]], 9).scale(1, 1, .84), sombrero: merge([cyl(.27, .27, .018, 0, .25, 0, W, 10), cyl(.118, .146, .13, 0, .315, 0, W, 8)]),
  brazo: merge([paint(tubo(.05, .041, .28), W)]), manga: tubo(.066, .064, .2), ante: merge([paint(tubo(.041, .031, .25), W), paint(new THREE.SphereGeometry(.045, 6, 5).scale(.6, 1.6, .9).translate(0, -.3, 0), W)]), muslo: merge([paint(tubo(.088, .062, T1 + .02), W)]), pierna: merge([paint(tubo(.062, .041, T2), W)]), zapato: merge([box(.09, .07, .24, 0, -.015, .045, W)])
};
const MULTI = ['cadera', 'cabeza', 'ojos', 'cejas', 'boca', 'sombrero', 'brazo', 'ante', 'muslo', 'pierna', 'melena', 'zapato'];
const CERO = new THREE.Matrix4().makeScale(0, 0, 0), E = new THREE.Euler(), mix = (a, b, k) => a + (b - a) * k, wrap = a => Math.atan2(sin(a), cos(a));
const M = Array.from({ length: 8 }, () => new THREE.Matrix4()), L = new THREE.Matrix4(), sc = new THREE.Vector3();
const hijo = (o, p, x, y, z, rx = 0, ry = 0, rz = 0) => o.multiplyMatrices(p, L.makeRotationFromEuler(E.set(rx, ry, rz, 'YXZ')).setPosition(x, y, z));

export class People {
  constructor(scene, n) {
    this.list = []; this.m = {}; this.l = {}; this.c = {}; this.n = n; this.t = 0; const NC = this.cerca = 16;
    for (const k in PARTS) { const [g, q] = PARTS[k], mat = new THREE.MeshLambertMaterial({ vertexColors: MULTI.includes(k), side: k === 'saya' || k === 'manga' ? 2 : 0 }); this.c[k] = new Float32Array(n * 3); for (const [set, geo, N] of [[this.m, g, NC], [this.l, LEJOS[k], n]]) { if (!geo) continue; const m = set[k] = new THREE.InstancedMesh(geo, mat, N * q); m.q = q; m.count = 0; m.setColorAt(0, new THREE.Color(1, 1, 1)); m.castShadow = !['ojos', 'cejas', 'boca'].includes(k); m.frustumCulled = false; scene.add(m); } }
  }
  color(p, c) { for (const k in c) new THREE.Color(c[k]).toArray(this.c[k], p.i * 3); }
  add(o = {}) {
    const i = this.list.length, p = { i, x: 0, y: 0, z: 0, h: 0, v: 0, ph: rnd() * 6, s: .93 + rnd() * .12, pose: 'walk', hat: rnd() > .78, fem: rnd() > .55, fall: 0, show: true, k: { a: 0, r: 0, sit: 0, sue: 0, man: 0, air: 0, wav: 0, tk: 0, car: 0, hy: 0, boca: 0 }, ...o }; this.list.push(p);
    const piel = o.skin || any(SKIN), cam = o.shirt || any(SHIRT), pel = o.hair || any(HAIR), pan = o.pant || any(PANT);
    this.color(p, { ojos: W, cejas: W, boca: W, sombrero: '#e9d8a8', zapato: any(['#2a211b', '#1c1c20', '#6a4a30', '#e8e4da']) }); this.viste(p, { skin: piel, shirt: cam, hair: pel, pant: pan, fem: p.fem, saya: any(SHIRT) }); return p;
  }
  viste(p, o) { const piel = o.skin, pan = o.fem ? piel : o.pant; this.color(p, { pecho: o.shirt, manga: o.shirt, cabeza: piel, brazo: piel, ante: piel, pelo: o.hair, melena: o.hair, cadera: o.fem ? (o.saya || o.pant) : o.pant, saya: o.saya || o.pant, muslo: pan, pierna: pan }); }
  look(p, o) { Object.assign(p, { hat: !!o.hat, fem: !!o.fem }); this.viste(p, o); }
  update(dt, ojo) {
    const R = M[0], P = M[1], C = M[2], H = M[3], A = M[4], B = M[5], S = M[6]; this.t += dt; const t = this.t;
    // reparto: detalle completo para los más cercanos, versión ligera para el resto y nada para lo que queda detrás
    const fx = ojo ? -ojo.e[8] : 0, fz = ojo ? -ojo.e[10] : 0; let cerca = []; for (const p of this.list) { p.lod = 0; if (!p.show || p.oculto) continue; if (!ojo) { p.d = 0; p.lod = 2; } else { const dx = p.x - ojo.x, dz = p.z - ojo.z; p.d = Math.hypot(dx, dz); if (!p.player && p.d < .7 && abs(p.y + 1.4 - ojo.y) < 1 || p.d > 230 || p.d > 14 && (dx * fx + dz * fz) / p.d < .15) continue; p.lod = 1; } if (p.d < 26) cerca.push(p); }
    cerca.sort((a, b) => a.d - b.d); cerca.length = min(cerca.length, this.cerca); for (const p of cerca) p.lod = 2;
    let m, id = 0, a0 = 0; const pon = (k, i, M4) => { const o = m[k]; if (!o) return; const q = o.q, n = q === 2 ? a0 * 2 + (i & 1) : a0; M4.toArray(o.instanceMatrix.array, n * 16); const c = this.c[k], C = o.instanceColor.array; C[n * 3] = c[id * 3]; C[n * 3 + 1] = c[id * 3 + 1]; C[n * 3 + 2] = c[id * 3 + 2]; }; let nm = 0, nl = 0;
    for (const p of this.list) {
      const i = p.i; if (!p.lod) { p.habla || (p.k.a = p.v > .12 ? 1 : 0); continue; } id = i; if (p.lod === 2) { m = this.m; a0 = nm++; } else { m = this.l; a0 = nl++; }
      // pesos suavizados: se pasa de una postura a otra sin saltos
      const k = p.k, q = p.pose, e = 1 - exp(-dt * 9), a = (n, v, f = e) => k[n] += (v - k[n]) * f, anda = p.v > .12 && q !== 'sit' && q !== 'suelo' && q !== 'maneja';
      a('a', anda ? 1 : 0); a('r', anda ? min(1, max(0, (p.v - 2.4) / 3.4)) : 0); a('sit', q === 'sit' ? 1 : 0); a('sue', q === 'suelo' ? 1 : 0); a('man', q === 'maneja' ? 1 : 0); a('air', q === 'air' ? 1 : 0, 1 - exp(-dt * 14)); a('wav', p.wave && !p.habla && !p.oye ? 1 : 0, e * .7); a('tk', p.habla ? 1 : 0, e * .6); a('car', p.carga ? 1 : 0);
      const run = k.r, amp = mix(.4, .8, run) * k.a, u = t * .9 + i * 1.7, quieto = (1 - k.a) * (1 - k.sit) * (1 - k.sue) * (1 - k.man);
      if (anda) p.ph += dt * PI * p.v / (1.64 * sin(mix(.4, .8, run))) * (1 - run * .34);
      const s = sin(p.ph), c = cos(p.ph), bajo = max(k.sit, k.sue, k.man), peso = sin(u * .55) * quieto;
      // piernas: ángulo de muslo (adelante +) y flexión de rodilla
      const th = [], kn = [], pi = []; let alto = 0;
      for (const j of [0, 1]) {
        const g = j ? -1 : 1, cc = c * g, paso = max(0, cc); let a1 = amp * (s * g + .12) + run * .12 * k.a, r = k.a * (mix(.1, .28, run) + paso ** 1.4 * mix(.95, 1.65, run)) + quieto * (.05 + max(0, peso * g) * .2);
        a1 += quieto * max(0, peso * g) * .1; a1 = mix(a1, j ? .9 : .25, k.air); r = mix(r, j ? 1.2 : .7, k.air);
        a1 = mix(a1, 1.45, k.sit); r = mix(r, 1.4 + sin(u * 1.3 + j * 2) * .12, k.sit); a1 = mix(a1, 1.25, k.man); r = mix(r, 1.05, k.man); a1 = mix(a1, j ? 2.05 : 1.75, k.sue); r = mix(r, j ? 2.1 : 1.75, k.sue);
        th[j] = a1; kn[j] = r; const llano = -(a1 - r) ; pi[j] = mix(llano + k.a * (-paso * .45 + max(0, s * g) * max(0, -cc) * .3), .15, max(k.air, k.sit)); alto = max(alto, T1 * cos(a1) + T2 * cos(a1 - r));
      }
      const rebote = run * k.a * abs(sin(p.ph)) * .07, base = mix(mix(mix(alto + .052 + rebote, .42, k.sit), .4, k.sue), .42, k.man), f = p.fall, resp = sin(u * 1.9) * .5 + .5;
      R.makeRotationFromEuler(E.set(-f * PI / 2, p.h, 0, 'YXZ')).setPosition(p.x, p.y + (p.gy || 0) + base * p.s * (1 - f) + f * .2, p.z); R.scale(sc.setScalar(p.s));
      const tw = amp * s, ancho = p.fem ? .9 : 1, incl = run * .2 * k.a + k.a * .03 + k.sue * -.12 - k.man * .1;
      hijo(P, R, -c * .02 * k.a + peso * .028, 0, 0, incl * .4 + k.sue * -.15, -tw * .3, c * .045 * k.a - peso * .05);
      const ha = k.tk, g1 = sin(t * 2.3 + i) * .6 + sin(t * 3.7 + i * 2) * .4, g2 = sin(t * 1.9 + i * 3) * .6 + sin(t * 4.3 + i) * .4;
      hijo(C, P, 0, .09, 0, incl * .6 + ha * g2 * .035 + k.sue * .3 + resp * .012, tw * .55 + ha * g1 * .07, -c * .03 * k.a + peso * .05);
      // la cabeza mira a quien tiene delante
      let hy = 0; if (p.mira) { const w = wrap(Math.atan2(p.mira.x - p.x, p.mira.z - p.z) - p.h); hy = abs(w) < 2 ? max(-1, min(1, w)) : 0; } else hy = quieto * sin(u * .31 + i) * .35; a('hy', hy, e * .5);
      const si = p.oye ? max(0, sin(t * 1.1 + i)) ** 6 * sin(t * 9) * .1 : 0; hijo(H, C, 0, .51, .004, -incl * .75 + ha * g1 * .06 + si - k.sue * .12 + sin(u * .7) * .02 * quieto, k.hy - tw * .25, ha * g2 * .05 - peso * .02);
      S.copy(P); pon('cadera', i, S.scale(sc.set(p.fem ? 1.04 : 1, 1, 1))); S.copy(C); pon('pecho', i, S.scale(sc.set(ancho, 1, (p.fem ? 1.02 : 1) * (1 + resp * .025)))); pon('cabeza', i, H); pon('pelo', i, H);
      const pest = (t * .31 + i * .37) % 1 > .965 ? .12 : 1; S.copy(H).multiply(L.makeTranslation(0, .187, 0)); pon('ojos', i, S.scale(sc.set(1, pest, 1))); S.copy(H).multiply(L.makeTranslation(0, .216 + ha * max(0, g1) * .008, 0)); pon('cejas', i, S);
      a('boca', p.habla ? max(0, sin(t * 15 + i) * .6 + sin(t * 23.7) * .5 + .25) : 0, 1 - exp(-dt * 26)); S.copy(H).multiply(L.makeTranslation(0, .094 - k.boca * .006, -.004)); pon('boca', i, S.scale(sc.set(1 - k.boca * .12, .28 + k.boca * 1.1, 1)));
      if (p.fem) { pon('melena', i, H); if (bajo > .5) pon('saya', i, CERO); else { hijo(S, P, 0, 0, 0, -.05 * k.a, tw * .12, c * .04 * k.a); pon('saya', i, S.scale(sc.set(1 + k.a * .04, 1, 1 + amp * .5))); } } else { pon('melena', i, CERO); pon('saya', i, CERO); }
      pon('sombrero', i, p.hat ? H : CERO);
      for (const j of [0, 1]) {
        const g = j ? -1 : 1, z = i * 2 + j, carga = j ? k.car : 0, wav = j ? 0 : k.wav;
        // brazos: hombro (adelante +), separación y codo
        let a1 = -amp * s * g * mix(.95, 1.05, run) + quieto * .03 + resp * .01, ab = .1 + quieto * .03 + run * .06, co = mix(.22 + max(0, -s * g) * .22 * k.a, 1.55, run), ry = 0;
        const cadera = quieto * (1 - ha) * (i % 4 === (j ? 1 : 2) ? 1 : 0); a1 = mix(a1, -.55, cadera); ab = mix(ab, .62, cadera); co = mix(co, 1.9, cadera); ry = cadera * g * -.7;
        const hb = ha * (j ? 1 : .72); a1 = mix(a1, .42 + g1 * .2 * g, hb); co = mix(co, 1.25 + g2 * .42 * g, hb); ab = mix(ab, .2 + g2 * .09, hb); ry = mix(ry, g * (-.25 + g1 * .25), hb);
        a1 = mix(a1, .62, k.sit); co = mix(co, .55, k.sit); a1 = mix(a1, .72, k.sue); co = mix(co, .38, k.sue); a1 = mix(a1, 1.15, k.man); co = mix(co, .35, k.man); ab = mix(ab, -.12, k.man); a1 = mix(a1, .7, k.air); ab = mix(ab, .7, k.air); co = mix(co, .8, k.air);
        a1 = mix(a1, 2.75, wav); ab = mix(ab, .25 + sin(t * 7 + i) * .22, wav); co = mix(co, .45 + sin(t * 7 + i + .8) * .3, wav); a1 = mix(a1, .12, carga); co = mix(co, .5, carga); ab = mix(ab, .62, carga);
        hijo(A, C, g * .188 * ancho, .375, 0, -a1, ry, g * ab); pon('brazo', z, A); pon('manga', z, A); hijo(B, A, 0, -.27, 0, -co, 0, -g * .06); pon('ante', z, B);
        hijo(A, P, g * .088, -.02, 0, -th[j], 0, g * (.02 + k.sue * .12 + k.sit * .06)); pon('muslo', z, A); hijo(B, A, 0, -T1, 0, kn[j]); pon('pierna', z, B); hijo(S, B, 0, -T2, 0, -pi[j] * -1 * -1, g * .12); pon('zapato', z, S);
      }
    }
    for (const [set, n] of [[this.m, nm], [this.l, nl]]) for (const k in set) { const o = set[k]; o.count = n * o.q; o.visible = n > 0; if (n) { o.instanceMatrix.needsUpdate = true; o.instanceColor.needsUpdate = true; } }
  }
}
