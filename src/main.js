import * as THREE from 'three';
import { ground, buildWorld, SX, SZ, WALL_Z, solids, posts, lamps, bultos, blocks, rnd, pick, clamp, cyl, ball, merge, paint, glowTex } from './world.js';
import { makePost } from './post.js';
import { initCars, makeCar, syncCar, setDriver, bust, TYPES, People } from './actors.js';
import { makeTalk, STORIES } from './talk.js';
import { WHO } from './story.js';
import { startAudio, tickAudio, sfx, toggleRadio } from './audio.js';

const $ = id => document.getElementById(id), TAU = Math.PI * 2, wrap = a => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI, hyp = Math.hypot;
const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .95;
let ratio = Math.min(devicePixelRatio || 1, 1.5);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(62, 1, .18, 1800);
const post = makePost(renderer); let usePost = true;
const resize = () => { renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); post.size(); }; addEventListener('resize', resize); resize();
const world = buildWorld(scene); world.update(16.6, 0, 0, 0);
// reflejo del cielo en la pintura de los carros
const env = (() => { const s = new THREE.Scene(), k = world.sky.clone(); s.add(k); const g = new THREE.Mesh(new THREE.CircleGeometry(900, 24).rotateX(-Math.PI / 2).translate(0, -20, 0), new THREE.MeshBasicMaterial({ color: '#6b6258' })); s.add(g); const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, 0, 1, 2000).texture; p.dispose(); return t; })();
const CM = initCars(env), fare = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: 2 }));

// ---------- estado ----------
const SAVE = 'almendron1'; let save = { money: 0, done: {}, cafe: [] }; try { save = { ...save, ...JSON.parse(localStorage.getItem(SAVE) || '{}') }; } catch { }
const persist = () => { try { localStorage.setItem(SAVE, JSON.stringify(save)); } catch { } };
const G = { state: 'menu', hour: 16.8, t: 0, stars: 0, heat: 0, hide: 0, busted: 0, mission: null };
const people = new People(scene, 166), cars = [], police = [];
const me = people.add({ x: 12, z: -11.3, h: 0, skin: '#a86f48', shirt: '#fff', pant: '#c9b48a', hat: true, fem: false, s: 1, player: true, vy: 0, car: null });
const head = new THREE.SpotLight('#ffe6b0', 0, 60, .55, .6, 1.2); scene.add(head, head.target);

// ---------- carros ----------
const nodes = SX.length, nodeP = (i, j) => [SX[i].p, SZ[j].p];
const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const okN = (i, j) => i >= 0 && j >= 0 && i < nodes && j < SZ.length;
function lanePts(i, j, d) { // salida del cruce (i,j) en dirección d y entrada al siguiente
  const [dx, dz] = DIR[d], st = dx ? SZ[j] : SX[i], o = st.lane, rx = -dz * o, rz = dx * o, [x, z] = nodeP(i, j), [X, Z] = nodeP(i + dx, j + dz);
  const a = (dx ? SX[i].hw : SZ[j].hw) + 3, b = (dx ? SX[i + dx].hw : SZ[j + dz].hw) + 4;
  return [[x + dx * a + rx, z + dz * a + rz], [X - dx * b + rx, Z - dz * b + rz]];
}
function drive(c, i, j, d, f = .5) { c.mode = 'ai'; c.i = i; c.j = j; c.d = d; c.pts = lanePts(i, j, d); const [a, b] = c.pts; c.x = a[0] + (b[0] - a[0]) * f; c.z = a[1] + (b[1] - a[1]) * f; c.h = Math.atan2(DIR[d][0], DIR[d][1]); c.pts = [b]; c.cruise = 8 + rnd() * 4; }
function nextLeg(c) {
  c.i += DIR[c.d][0]; c.j += DIR[c.d][1]; const o = [c.d, c.d, (c.d + 1) % 4, (c.d + 3) % 4].filter(d => okN(c.i + DIR[d][0], c.j + DIR[d][1]));
  c.d = o.length ? o[Math.floor(Math.random() * o.length)] : (c.d + 2) % 4; c.pts = lanePts(c.i, c.j, c.d);
}
const spawnCar = (t, col) => { const c = makeCar(scene, t, col); cars.push(c); return c; };
const mine = spawnCar('convertible', ['#e83e8c', '#fff']); Object.assign(mine, { x: 20, z: -7.7, h: Math.PI / 2 });
{ const used = new Set(); let n = 0; while (n < 22) { const i = Math.floor(rnd() * nodes), j = Math.floor(rnd() * SZ.length), d = Math.floor(rnd() * 4), k = i + '_' + j + '_' + d; if (used.has(k) || !okN(i + DIR[d][0], j + DIR[d][1])) continue; used.add(k); drive(spawnCar(n < 2 ? 'guagua' : pick(['almendron', 'almendron', 'convertible', 'lada', 'lada'])), i, j, d, .2 + rnd() * .6); n++; } }
for (const [x, z, h, t] of [[-62, 40, 0, 'almendron'], [62, 95, Math.PI, 'lada'], [-30, 311, Math.PI / 2, 'convertible'], [30, 311, Math.PI / 2, 'almendron'], [119, 220, 0, 'lada'], [-140, 61, Math.PI / 2, 'lada'], [150, -7.7, Math.PI / 2, 'almendron'], [-179, 150, 0, 'almendron']]) Object.assign(spawnCar(t), { x, z, h });

for (let k = 0; k < 14; k++) { const c = spawnCar('bici', [pick(['#1d4f91', '#8a2f2a', '#2f6d4a', '#222', '#6a4a8a']), '#fff']); c.mode = 'off'; c.grp.visible = false; c.x = 12000 + k * 60; c.z = 9999; }

// ---------- peatones ----------
const ringLen = b => 2 * (b.x1 - b.x0 + b.z1 - b.z0);
function ringPt(b, t) { const w = b.x1 - b.x0, d = b.z1 - b.z0; t = ((t % (2 * (w + d))) + 2 * (w + d)) % (2 * (w + d)); if (t < w) return [b.x0 + t, b.z0]; t -= w; if (t < d) return [b.x1, b.z0 + t]; t -= d; if (t < w) return [b.x1 - t, b.z1]; return [b.x0, b.z1 - (t - w)]; }
for (let n = 0; n < 62; n++) { const b = pick(blocks), t = rnd() * ringLen(b), [x, z] = ringPt(b, t); people.add({ b, t, dir: rnd() > .5 ? 1 : -1, x, z, pace: 1.1 + rnd() * .7, lo: (rnd() - .5) * 1.4 }); }
for (let n = 0; n < 9; n++) people.add({ x: -70 + rnd() * 150, z: WALL_Z - .25, y: .78, h: rnd() > .3 ? 0 : Math.PI, pose: 'sit' });
for (let n = 0; n < 6; n++) { const b = { x0: -200, x1: 200, z0: -12.6, z1: -10.9 }, t = rnd() * 800, [x, z] = ringPt(b, t); people.add({ b, t, dir: 1, x, z, pace: 1.2, lo: 0 }); }
const rider = people.add({ x: 0, z: 0, show: false, wave: true }); rider.static = true;

// ---------- colisiones ----------
function pushOut(o, r, hit) {
  for (const s of solids) {
    const cx = clamp(o.x, s.x0, s.x1), cz = clamp(o.z, s.z0, s.z1); let dx = o.x - cx, dz = o.z - cz, d = hyp(dx, dz);
    if (d >= r) continue;
    if (d < 1e-4) { const e = [[o.x - s.x0, -1, 0], [s.x1 - o.x, 1, 0], [o.z - s.z0, 0, -1], [s.z1 - o.z, 0, 1]].sort((a, b) => a[0] - b[0])[0]; o.x += e[1] * (e[0] + r); o.z += e[2] * (e[0] + r); hit && hit(e[1], e[2], e[0] + r); }
    else { dx /= d; dz /= d; o.x += dx * (r - d); o.z += dz * (r - d); hit && hit(dx, dz, r - d); }
  }
  for (const p of posts) { const dx = o.x - p.x, dz = o.z - p.z, d = hyp(dx, dz), R = r + p.r; if (d < R && d > 1e-4) { o.x += dx / d * (R - d); o.z += dz / d * (R - d); hit && hit(dx / d, dz / d, R - d); } }
}
const inSolid = (x, z, y = 0) => solids.some(s => s.h > y && x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1);
const sees = (ax, az, bx, bz) => { const n = Math.ceil(hyp(bx - ax, bz - az) / 4); for (let i = 1; i < n; i++) if (inSolid(ax + (bx - ax) * i / n, az + (bz - az) * i / n, 2)) return false; return true; };
// cuánto estorba lo que hay entre la cámara y una persona
const muro = (x, z, y, m) => solids.some(s => { const M = y > 3.9 ? Math.max(m, 1.35) : m; return s.h > y && x > s.x0 - M && x < s.x1 + M && z > s.z0 - M && z < s.z1 + M; });
function tapa(c, p, peso) {
  let m = muro(c.x, c.z, 1.5, .4) ? 9 : 0; const dx = p.x - c.x, dz = p.z - c.z, d = hyp(dx, dz) || 1, toca = (x, z, r) => { const f = ((x - c.x) * dx + (z - c.z) * dz) / d; return f > -r && f < d - .25 && Math.abs((x - c.x) * dz - (z - c.z) * dx) / d < r; };
  for (let q = 0; q < d - .3; q += .2) if (muro(c.x + dx / d * q, c.z + dz / d * q, 1.5, .1)) { m += 6; break; } for (const o of posts) if (toca(o.x, o.z, o.r + .16)) m += 4; for (const o of lamps) if (toca(o[0], o[2], .3)) m += 3; for (const o of bultos) if (toca(o.x, o.z, o.r)) m += 1.5;
  for (const o of cars) if (o.mode !== 'off' && Math.abs(o.x - c.x) < 9 && Math.abs(o.z - c.z) < 9) for (const f of o.off) if (toca(o.x + Math.sin(o.h) * f, o.z + Math.cos(o.h) * f, o.r + .2)) { m += 3; break; } for (const o of people.list) if (o.show && o !== p && Math.abs(o.x - c.x) < 5 && Math.abs(o.z - c.z) < 5 && toca(o.x, o.z, .34)) m += 2; return m * (peso || .15);
}
const addVel = (c, ix, iz) => { const s = Math.sin(c.h), k = Math.cos(c.h); c.v += ix * s + iz * k; c.lat += ix * -k + iz * s; };
function bounce(c, nx, nz) { // rebote contra algo fijo
  const s = Math.sin(c.h), k = Math.cos(c.h), vx = s * c.v - k * c.lat, vz = k * c.v + s * c.lat, vn = vx * nx + vz * nz; if (vn >= 0) return 0;
  addVel(c, -nx * vn * 1.25, -nz * vn * 1.25); return -vn;
}
function carWalls(c) {
  let worst = 0; for (const f of c.off) {
    const o = { x: c.x + Math.sin(c.h) * f, z: c.z + Math.cos(c.h) * f }, ox = o.x, oz = o.z;
    pushOut(o, c.r, (nx, nz) => { worst = Math.max(worst, bounce(c, nx, nz)); const tq = (Math.cos(c.h) * nx - Math.sin(c.h) * nz) * Math.sign(f); if (f) c.h += clamp(tq * .03, -.03, .03); });
    c.x += o.x - ox; c.z += o.z - oz;
  } return worst;
}
function carPairs() {
  for (let a = 0; a < cars.length; a++) for (let b = a + 1; b < cars.length; b++) {
    const A = cars[a], B = cars[b]; if (Math.abs(A.x - B.x) > 11 || Math.abs(A.z - B.z) > 11 || (A.mode === 'ai' && B.mode === 'ai')) continue;
    let best = null; for (const f of A.off) for (const g of B.off) { const dx = A.x + Math.sin(A.h) * f - B.x - Math.sin(B.h) * g, dz = A.z + Math.cos(A.h) * f - B.z - Math.cos(B.h) * g, d = hyp(dx, dz), o = A.r + B.r - d; if (o > 0 && (!best || o > best.o)) best = { o, nx: dx / (d || 1), nz: dz / (d || 1), f, g }; }
    if (!best) continue; const { o, nx, nz } = best, ma = A.type === 'guagua' ? 4 : 1, mb = B.type === 'guagua' ? 4 : 1, wa = mb / (ma + mb), wb = ma / (ma + mb);
    A.x += nx * o * wa; A.z += nz * o * wa; B.x -= nx * o * wb; B.z -= nz * o * wb;
    const V = c => [Math.sin(c.h) * c.v - Math.cos(c.h) * c.lat, Math.cos(c.h) * c.v + Math.sin(c.h) * c.lat], [ax, az] = V(A), [bx, bz] = V(B), vn = (ax - bx) * nx + (az - bz) * nz; if (vn >= 0) continue;
    const J = -vn * 1.3; addVel(A, nx * J * wa, nz * J * wa); addVel(B, -nx * J * wb, -nz * J * wb);
    for (const [c, q] of [[A, best.f], [B, -best.g]]) { if (c.mode === 'ai') { c.mode = 'loose'; c.wait = 2.2; } c.spin = (c.spin || 0) + clamp(vn * .03 * Math.sign(q), -.8, .8) * (c === me.car ? .3 : 1); }
    if (A === me.car || B === me.car) { const i = -vn; sfx.crash(i / 14); shake = Math.min(.5, i * .03); if (i > 7) { puff((A.x + B.x) / 2, .8, (A.z + B.z) / 2, 8, '#bbb'); if (A.type === 'patrulla' || B.type === 'patrulla') crime(1); else crime(.35); } }
  }
}

// ---------- conversaciones e historias ----------
function carros(modo) { // 'todos' = hoy, 'bicis' = 1994, 'nada' = calle tomada por la gente
  if (carros.modo === modo) return; carros.modo = modo; cars.forEach((c, n) => { if (c === me.car || c.mode === 'parked' || c.mode === 'police') return; const bici = c.type === 'bici', si = modo === 'todos' ? !bici : modo === 'bicis' ? bici || n % 4 === 0 : false; c.grp.visible = si; if (si && c.mode === 'off') { let i, j, d; do { i = Math.floor(Math.random() * nodes); j = Math.floor(Math.random() * SZ.length); d = Math.floor(Math.random() * 4); } while (!okN(i + DIR[d][0], j + DIR[d][1])); drive(c, i, j, d, .15 + Math.random() * .7); if (bici) c.cruise = 3.6 + Math.random() * 1.6; c.stuck = 0; } else if (!si) { c.mode = 'off'; c.x = 9999 + n * 60; c.z = 9999; c.v = c.lat = 0; } });
}
function desfile() { cars.filter(c => c.type === 'bici').slice(0, 9).forEach((c, k) => { const n = k % 3 !== 0; drive(c, n ? 2 : 2, n ? 1 : 0, n ? 3 : 1, 0); c.x = -114 + (n ? 2.6 : -2.6) + (k % 2 ? .5 : -.5); c.z = n ? 44 - k * 4.2 : 16 + k * 5; c.cruise = 2.6 + k * .08; c.v = 2.6; c.grp.visible = true; }); }
carros('todos');
const talk = makeTalk({
  world, get keys() { return keys; }, sees, carros, desfile, yaw: () => yaw, pitch: () => pitch, setYaw: a => { yaw = a; pitch = .16; cam.user = 0; },
  G, me, people, scene, save, persist, sfx, mine, nearWalk: (x, z) => nearWalk(x, z), leave: f => leave(f), toast: (a, b) => toast(a, b), say: (a, b) => say(a, b),
  mirar: a => { yaw = a; pitch = .16; camIdle = 0; cam.user = 0; }, tapa: (a, b, w) => tapa(a, b, w), onEnd: () => { G.state = 'end'; document.body.className = 'end'; document.exitPointerLock && document.exitPointerLock(); }
});
const goalAt = (x, z, r) => { goal.visible = arrow.visible = true; goal.position.set(x, .15, z); goal.scale.set(r, .9, r); arrow.position.set(x, 3.1 + Math.sin(G.t * 4) * .2, z); arrow.rotation.y = G.t * 2; };

// ---------- humo y polvo ----------
const PN = 140, pGeo = new THREE.BufferGeometry(), pPos = new Float32Array(PN * 3).fill(-99), pCol = new Float32Array(PN * 3), pv = []; let pi = 0;
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
const pts = new THREE.Points(pGeo, new THREE.PointsMaterial({ map: glowTex(), size: 1.5, transparent: true, opacity: .34, depthWrite: false, vertexColors: true })); pts.frustumCulled = false; scene.add(pts);
function puff(x, y, z, n, c) { const k = new THREE.Color(c); while (n--) { pPos.set([x + (Math.random() - .5), y, z + (Math.random() - .5)], pi * 3); pCol.set([k.r, k.g, k.b], pi * 3); pv[pi] = { l: .9, x: (Math.random() - .5) * 2.4, y: .6 + Math.random() * 1.4, z: (Math.random() - .5) * 2.4 }; pi = (pi + 1) % PN; } }

// ---------- marcadores, cafecitos ----------
const mkMat = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .32, side: 2, depthWrite: false, fog: false });
const ringG = new THREE.CylinderGeometry(1, 1, 1, 32, 1, true).translate(0, .5, 0);
const goal = new THREE.Mesh(ringG, mkMat('#ffd23c')), arrow = new THREE.Mesh(new THREE.ConeGeometry(.55, 1.2, 4).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: '#ffd23c', fog: false })); scene.add(goal, arrow);
const cup = merge([cyl(.34, .24, .42, 0, 0, 0, '#fff', 16), cyl(.3, .3, .02, 0, .2, 0, '#3a1d0c', 16), cyl(.5, .42, .05, 0, -.24, 0, '#fff', 18), paint(new THREE.TorusGeometry(.14, .04, 6, 12).translate(.38, 0, 0), '#fff')]);
const CAFE = [[0, 40], [-85, 96], [86, 156], [-205, 35], [205, 35], [28, 276], [-28, 320], [0, 216], [-144, 156], [144, 90], [-200, 276], [200, 276], [60, 306], [-170, -11.5], [170, -11.5]].map(([x, z], i) => { const s = [x, z]; const o = { x, z }; pushOut(o, 1.2); const m = new THREE.Mesh(cup, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#553311' })); m.position.set(o.x, 1.15, o.z); m.visible = !save.cafe.includes(i); m.scale.setScalar(1.25); scene.add(m); return { i, m, ...o }; });

// ---------- misiones ----------
const R = (a, b) => a + Math.random() * (b - a);
const PLACES = [['el Malecón', 100, -5.5], ['el Capitolio', 0, 312], ['el Parque Central', 16.4, 276], ['la bodega de la esquina', -110, 96], ['el paladar de Yoyi', 118, 156], ['casa de la abuela', -178, 216], ['la barbería', 178, 96], ['el Prado', -16, 156], ['la parada de la guagua', -85, 190.5]];
const curb = (n) => PLACES[n];
const FARE = [['Yunisleidy', '¡Dale suave con los baches, que voy peinada!'], ['Don Pepe', 'En mis tiempos esto costaba un medio.'], ['Maikel', 'Asere, pisa eso que llego tarde.'], ['La profe Marta', '¿Ese radio no coge otra emisora?'], ['El Yuma', '¡Wow, what a car! Muy bonito.'], ['Cachita', 'Mijo, ¿y el cinturón dónde está?']];
const MISSIONS = [
  { id: 'mandado', name: 'El mandado', x: 12, z: -1.5, foot: true, x2: 33, by: 'Cuca', desc: 'Cuca dejó un paquete de café en el muro del Malecón.', pay: 400,
    make: () => [{ t: 'Recoge el paquete en el muro del Malecón', x: 92, z: -11.8, r: 1.6, say: ['Cuca', 'Ese café es para mi prima, en el Capitolio. ¡Y no te lo tomes!'] }, { t: 'Lleva el café al Capitolio', x: 0, z: 317, r: 4, time: 110, say: ['La prima', '¡Ay, qué rico! Dile a Cuca que le debo una.'] }] },
  { id: 'botero', name: 'El botero', x: 57, z: 26, car: true, by: 'Papo', desc: 'Papo necesita un chofer: tres pasajeros contra el reloj.', pay: 600,
    make: () => { const s = []; let p = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => Math.random() - .5), f = [...FARE].sort(() => Math.random() - .5); for (let k = 0; k < 3; k++) { const a = PLACES[p[k * 2]], b = PLACES[p[k * 2 + 1]]; s.push({ t: `Recoge a ${f[k][0]} en ${a[0]}`, x: a[1], z: a[2], r: 5, stop: true, car: true, rider: 'in', time: k ? 0 : 60, add: k ? 35 : 0, say: f[k] }, { t: `Lleva a ${f[k][0]} a ${b[0]}`, x: b[1], z: b[2], r: 5, stop: true, car: true, add: 40, rider: 'out', tip: 100 }); } return s; } },
  { id: 'carrera', name: 'La vuelta al Malecón', x: -57, z: 26, car: true, by: 'El Flaco', desc: 'El Flaco apuesta a que no das la vuelta completa a tiempo.', pay: 1000,
    make: () => [[-57, 0], [-174, 0], [-234, 66], [-174, 126], [-57, 126], [0, 186, 9], [0, 306], [114, 306], [174, 186], [234, 66], [174, 0], [57, 0], [0, 0]].map(([x, z, o = 0], k) => ({ t: 'Pasa por los puntos de control', x: x + o, z, r: 8, car: true, time: k ? 0 : 92, cp: true })) }
];
for (const m of MISSIONS) { m.mesh = new THREE.Mesh(ringG, mkMat('#35d6c4')); m.mesh.scale.set(2, 1.3, 2); m.z = m.foot ? -11.3 : m.z; m.x = m.foot ? m.x2 : m.x + 3 * (m.id === 'botero' ? -1 : 1); m.mesh.position.set(m.x, .2, m.z); m.mesh.material.opacity = .22; scene.add(m.mesh); const g = people.add({ x: m.foot ? m.x : m.x + (m.x < 0 ? 1 : -1) * 3.7, z: m.foot ? m.z - 1.6 : m.z, wave: true, hat: m.id === 'botero', fem: !!m.foot }); g.static = true; g.h = Math.atan2(m.x - g.x, m.z + .1 - g.z); }
function startMission(m) { G.mission = { m, steps: m.make(), i: 0, time: 0, got: 0 }; toast(m.name, m.desc); sfx.coin(); enterStep(); }
function enterStep() { const M = G.mission, s = M.steps[M.i]; if (s.time) M.time = s.time; if (s.add) M.time += s.add; if (s.rider === 'in') { const o = { x: s.x, z: s.z }; const side = Math.abs(s.x) < 20 && s.z < 300 ? Math.sign(s.x) * 5.4 : 0; Object.assign(rider, { show: true, x: s.x + (side || 0), z: s.z + (side ? 0 : 0) }); if (!side) { const b = nearWalk(s.x, s.z); rider.x = b[0]; rider.z = b[1]; } rider.h = Math.atan2(s.x - rider.x, s.z - rider.z); } }
function nearWalk(x, z) { let best = null; for (const b of [...blocks, { x0: -230, x1: 230, z0: -10.4, z1: -10.2 }, { x0: -48, x1: 48, z0: 314, z1: 318 }]) { const px = clamp(x, b.x0, b.x1), pz = clamp(z, b.z0, b.z1), d = hyp(px - x, pz - z); if (d < 22 && (!best || d < best[2])) best = [px, pz, d]; } return best || [x, z]; }
function endMission(ok, why) {
  const M = G.mission; G.mission = null; rider.show = false;
  if (ok) { const bonus = Math.round(M.time || 0) * 5, p = M.m.pay + bonus + M.got; money(p); save.done[M.m.id] = (save.done[M.m.id] || 0) + 1; persist(); sfx.win(); toast('¡Misión cumplida!', `+${p} pesos${bonus ? ` (${bonus} por rapidez)` : ''}`, true); } else { sfx.fail(); toast('Misión fallida', why); }
}
function stepMission(dt) {
  const M = G.mission; if (G.story || G.dlg || G.fade > 0) { goal.visible = arrow.visible = false; for (const m of MISSIONS) m.mesh.visible = false; return; } if (!M) {
    goal.visible = arrow.visible = false;
    for (const m of MISSIONS) { m.mesh.visible = true; if (hyp(me.x - m.x, me.z - m.z) < 2.4 && (!me.car || Math.abs(me.car.v) < 2) && G.stars < 1) { if (m.car && !me.car) prompt(`<b>${m.name}</b> · vuelve montado en un carro`); else { prompt(`<kbd>F</kbd> <b>${m.name}</b> · ${m.desc}`); if (press.KeyF) startMission(m); } } } return;
  }
  for (const m of MISSIONS) m.mesh.visible = false; const s = M.steps[M.i];
  if (M.time > 0) { M.time -= dt; if (M.time <= 0) return endMission(false, 'Se acabó el tiempo. Inténtalo otra vez.'); }
  goal.visible = arrow.visible = true; goal.position.set(s.x, .15, s.z); goal.scale.set(s.r, s.cp ? 5 : 1.6, s.r); arrow.position.set(s.x, (s.cp ? 7 : 4) + Math.sin(G.t * 4) * .3, s.z); arrow.rotation.y = G.t * 2;
  if (hyp(me.x - s.x, me.z - s.z) < s.r + .4) {
    if (s.car && !me.car) return prompt('Necesitas un carro'); if (s.stop && Math.abs(me.car.v) > 2) return prompt('Para aquí');
    if (s.rider) { rider.show = false; sfx.door(); if (s.rider === 'out') { M.got += s.tip; sfx.coin(); } } else if (!s.cp) sfx.coin(); else sfx.coin();
    if (s.say) say(...s.say); if (++M.i >= M.steps.length) endMission(true); else enterStep();
  }
}
const money = n => { save.money = Math.max(0, save.money + n); persist(); };

// ---------- policía ----------
function crime(n) { if (G.busted > 0 || G.story && G.story.s.era) return; const b = Math.floor(G.stars); G.stars = clamp(G.stars + n, 0, 3); G.hide = 0; if (Math.floor(G.stars) > b) { if (!b) G.found = false; toast('¡La policía te busca!', 'Piérdelos de vista hasta que se cansen.'); } }
function stepPolice(dt) {
  const want = Math.floor(G.stars); if (want < 1 && G.stars > 0) G.stars = Math.max(0, G.stars - dt * .02);
  while (police.length < want) { let b = null; for (let k = 0; k < 40; k++) { const i = Math.floor(Math.random() * nodes), j = Math.floor(Math.random() * SZ.length), d = hyp(SX[i].p - me.x, SZ[j].p - me.z); if (d > 70 && d < 170) { b = [i, j]; break; } } if (!b) break; const c = spawnCar('patrulla'); c.mode = 'police'; c.x = SX[b[0]].p + (b[0] === 4 ? 9 : 0); c.z = SZ[b[1]].p; c.wp = null; police.push(c); }
  let near = 1e9, seen = false;
  for (const c of [...police]) {
    const d = hyp(c.x - me.x, c.z - me.z); near = Math.min(near, d); if (c.siren) { const f = Math.sin(G.t * 14) > 0; c.siren[0].visible = f; c.siren[1].visible = !f; }
    if (want < 1) { if (d > 110) { scene.remove(c.grp); c.tilt.children[0].geometry.dispose(); police.splice(police.indexOf(c), 1); cars.splice(cars.indexOf(c), 1); } else if (c.mode === 'police') { c.mode = 'ai'; toGrid(c); } continue; } else if (c.mode === 'ai' && c !== me.car) { c.mode = 'police'; c.wp = null; }
    if (c.mode !== 'police') continue; c.blind = Math.max(0, (c.blind || 0) - dt); const los = d < 85 && !(c.blind > 0 && d > 12) && sees(c.x, c.z, me.x, me.z); if (los || d < 30) seen = true;
    let tx, tz; if (los) { tx = me.x; tz = me.z; c.wp = null; } else {
      if (!c.wp) c.wp = nearNode(c.x, c.z); let [X, Z] = nodeP(...c.wp); if (c.wp[0] === 4) X += 9 * (c.x >= 0 ? 1 : -1);
      if (hyp(X - c.x, Z - c.z) < 9) { const o = DIR.map(([a, b]) => [c.wp[0] + a, c.wp[1] + b]).filter(n => okN(...n)).sort((p, q) => hyp(SX[p[0]].p - me.x, SZ[p[1]].p - me.z) - hyp(SX[q[0]].p - me.x, SZ[q[1]].p - me.z)); c.wp = Math.random() < .85 ? o[0] : pick(o);[X, Z] = nodeP(...c.wp); } tx = X; tz = Z;
    }
    const da = wrap(Math.atan2(tx - c.x, tz - c.z) - c.h); c.stuck = Math.abs(c.v) < 1 && d > 8 ? c.stuck + dt : Math.max(0, c.stuck - dt * .5); if (c.stuck > 1.4) { c.rev = 1.1; c.stuck = 0; c.wp = null; c.blind = 4; } c.rev = Math.max(0, (c.rev || 0) - dt);
    const close = !me.car && d < 9, thr = c.rev > 0 ? -1 : close ? (c.v > 2 ? -1 : 0) : Math.abs(da) > 1 && c.v > 9 ? -.6 : 1; physics(c, thr, c.rev > 0 ? clamp(da, -1, 1) : -clamp(da * 2.2, -1, 1), Math.abs(da) > 1.3 && c.v > 12, dt, 25 + want * 2);
  }
  if (want >= 1) {
    if (seen) { G.hide = 0; G.found = true; } else if ((G.hide += G.found ? dt : dt * .3) > 11) { G.stars = 0; G.hide = 0; toast('Se cansaron de buscarte', 'Ahora pórtate bien un rato.', true); }
    const sp = me.car ? Math.abs(me.car.v) : me.v; if (near < (me.car ? 5.5 : 7.5) && sp < (me.car ? 2 : 4)) { if ((G.busted += dt) > 2.2) busted(); } else G.busted = Math.max(0, G.busted - dt);
  } else G.busted = 0; G.near = near;
}
function busted() { const m = Math.min(save.money, 50 + Math.round(save.money * .1)); money(-m); if (me.car) leave(true); G.stars = 0; G.busted = 0; if (G.mission) { G.mission = null; rider.show = false; } for (const c of police) { c.mode = 'ai'; toGrid(c); } Object.assign(me, { x: 22, z: 314, y: 0, v: 0 }); yaw = Math.PI; sfx.fail(); toast('Te multaron', `Pagaste ${m} pesos y te soltaron frente al Capitolio.`); }
const nearNode = (x, z) => { let b = [0, 0], d = 1e9; SX.forEach((s, i) => SZ.forEach((t, j) => { const q = hyp(s.p - x, t.p - z); if (q < d) { d = q; b = [i, j]; } })); return b; };
function toGrid(c) { // devuelve un carro suelto al carril más lógico
  const [i, j] = nearNode(c.x, c.z); let b = null; for (let d = 0; d < 4; d++) for (const [a, e] of [[i, j], [i - DIR[d][0], j - DIR[d][1]]]) { if (!okN(a, e) || !okN(a + DIR[d][0], e + DIR[d][1])) continue; const p = lanePts(a, e, d)[1], da = Math.abs(wrap(Math.atan2(p[0] - c.x, p[1] - c.z) - c.h)), w = da * 22 + hyp(p[0] - c.x, p[1] - c.z) * .3; if (!b || w < b.w) b = { w, a, e, d, p }; }
  Object.assign(c, { mode: 'ai', i: b.a, j: b.e, d: b.d, pts: [b.p], cruise: c.cruise || 10, stuck: 0, lat: 0, spin: 0 });
}

// ---------- física arcade ----------
function physics(c, thr, st, hand, dt, max = c.T.max) {
  const sp = Math.abs(c.v); c.steer += (st - c.steer) * Math.min(1, dt * 7);
  let a = thr > 0 ? (c.v < -.5 ? 20 : c.T.acc * (1 - Math.max(0, c.v) / max)) * thr : thr < 0 ? (c.v > .5 ? -20 : -6 * (1 + c.v / 9)) * -thr : -Math.sign(c.v) * Math.min(2.2, sp / dt); if (hand) a -= Math.sign(c.v) * Math.min(9, sp / dt); c.acc = a; c.v += a * dt;
  const grip = hand ? 1.5 : 7, turn = c.steer * Math.min(1, sp / 5) * (2.5 / (1 + sp * .05)) * (hand ? 1.35 : 1) * (c.type === 'guagua' ? .55 : 1); c.yaw = -turn * Math.sign(c.v || 1);
  const dh = (c.yaw + (c.spin || 0)) * dt; c.spin = (c.spin || 0) * Math.max(0, 1 - dt * 3); // la velocidad conserva su dirección al girar: de ahí sale el derrape
  const s = Math.sin(c.h), k = Math.cos(c.h), vx = s * c.v - k * c.lat, vz = k * c.v + s * c.lat; c.h += dh; const S = Math.sin(c.h), K = Math.cos(c.h); c.v = vx * S + vz * K; c.lat = -vx * K + vz * S; const l0 = Math.abs(c.lat); c.lat *= Math.exp(-grip * dt); if (!hand) c.v += Math.sign(c.v) * (l0 - Math.abs(c.lat)) * .45;
  c.x += (S * c.v - K * c.lat) * dt; c.z += (K * c.v + S * c.lat) * dt; const w = carWalls(c); if (w > 3 && c === me.car) { sfx.crash(w / 16); shake = Math.min(.5, w * .03); if (w > 8) puff(c.x + S * 2, .8, c.z + K * 2, 8, '#bbb'); }
  if (Math.abs(c.lat) > 3.2 && hyp(c.x - me.x, c.z - me.z) < 60) puff(c.x - S * 1.6, .2, c.z - K * 1.6, 1, '#cfcac2');
}
function stepTraffic(c, dt) {
  if (c.mode === 'off') return;
  if (c.mode === 'parked') { if (Math.abs(c.v) + Math.abs(c.lat) > .2) physics(c, 0, 0, true, dt); return; }
  if (c.mode === 'loose') { physics(c, 0, 0, true, dt); if ((c.wait -= dt) < 0) toGrid(c); return; }
  let tgt = c.pts[0], dx = tgt[0] - c.x, dz = tgt[1] - c.z, d = hyp(dx, dz); const s = Math.sin(c.h), k = Math.cos(c.h);
  if (d < 2.4 || (d < 9 && dx * s + dz * k < 0)) { c.pts.shift(); if (!c.pts.length) nextLeg(c); tgt = c.pts[0]; dx = tgt[0] - c.x; dz = tgt[1] - c.z; d = hyp(dx, dz); }
  const da = wrap(Math.atan2(dx, dz) - c.h); let want = Math.abs(da) > .25 ? 4.6 : c.pts.length === 1 && d < 16 ? 6 : c.cruise, block = false;
  if (!(c.ghost > 0)) {
    const look = c.T.L / 2 + 3 + c.v * .75, chk = (x, z, r, w = 1.5 + r * .55) => { const ex = x - c.x, ez = z - c.z, f = ex * s + ez * k, l = Math.abs(-ex * k + ez * s); if (f > 0 && f < look + r && l < w) { want = Math.min(want, Math.max(0, (f - r - c.T.L / 2 - 1.2) * 1.1)); block = true; } };
    for (const o of cars) if (o !== c && Math.abs(o.x - c.x) < 22 && Math.abs(o.z - c.z) < 22) chk(o.x, o.z, o.T.L / 2, o.mode === 'parked' ? 2.15 : undefined); if (!me.car) chk(me.x, me.z, .8); for (const p of people.list) if (p.b && Math.abs(p.x - c.x) < 14 && Math.abs(p.z - c.z) < 14) chk(p.x, p.z, .3);
  } else c.ghost -= dt;
  c.stuck = block && c.v < .6 ? c.stuck + dt : 0; if (c.stuck > 3.5) { if (hyp(me.x - c.x, me.z - c.z) < 12 && (c.held = (c.held || 0) + 1) % 4) { c.stuck = 1; if (hyp(me.x - c.x, me.z - c.z) < 9) sfx.horn(Math.random() < .7); } else { c.ghost = 2.5; c.stuck = 0; } }
  c.v += clamp(want - c.v, -14 * dt, 4 * dt); const tr = clamp(da * 3, -1.7, 1.7) * Math.min(1, c.v / 3); c.h += tr * dt; c.yaw = tr; c.steer = -clamp(tr, -1, 1); c.x += Math.sin(c.h) * c.v * dt; c.z += Math.cos(c.h) * c.v * dt;
}

// ---------- peatones ----------
const OUCH = ['¡Oye, loco!', '¡Mira por dónde vas!', '¡Qué falta de respeto!', '¡Mi madre, qué susto!'];
function stepPed(p, dt) {
  if (p.player || p.static || p.pose === 'sit') return; if (p.hold) { p.v = 0; return; }
  if (p.down > 0) { p.down -= dt; p.vy -= 18 * dt; p.y += p.vy * dt; if (p.y < 0) { p.y = 0; p.vy = 0; p.kx *= .9; p.kz *= .9; } p.x += p.kx * dt; p.z += p.kz * dt; pushOut(p, .4); p.fall += ((p.down > .6 ? 1 : 0) - p.fall) * Math.min(1, dt * 7); p.v = 0; if (p.down <= 0) { p.fall = 0; const L = ringLen(p.b); let b = 1e9; for (let t = 0; t < L; t += 2) { const q = ringPt(p.b, t), d = hyp(q[0] - p.x, q[1] - p.z); if (d < b) { b = d; p.t = t; } } } return; }
  const [x, z] = ringPt(p.b, p.t), dx = x + p.lo - p.x, dz = z + p.lo * .5 - p.z, d = hyp(dx, dz); if (d < 1.6) p.t += p.dir * p.pace * dt; let mvx = dx / (d || 1), mvz = dz / (d || 1), sp = d > .05 ? Math.min(p.pace * (d > 3 ? 1.6 : 1.05), d / dt) : 0;
  const c = me.car; if (c && Math.abs(c.v) > 5) { const ex = p.x - c.x, ez = p.z - c.z, q = hyp(ex, ez); if (q < 15) { const s = Math.sin(c.h) * Math.sign(c.v), k = Math.cos(c.h) * Math.sign(c.v), f = ex * s + ez * k, l = -ex * k + ez * s; if (f > 0 && Math.abs(l) < 2.6) { const g = Math.sign(l) || 1; mvx = -k * g; mvz = s * g; sp = 4.4; } } }
  p.x += mvx * sp * dt; p.z += mvz * sp * dt; if (sp > 4) pushOut(p, .35); if (sp > .2) p.h += wrap(Math.atan2(mvx, mvz) - p.h) * Math.min(1, dt * 8); p.v = sp;
  if (c && Math.abs(c.v) > 3.5) { const s = Math.sin(c.h), k = Math.cos(c.h), ex = p.x - c.x, ez = p.z - c.z; if (Math.abs(ex * s + ez * k) < c.T.L / 2 + .3 && Math.abs(-ex * k + ez * s) < c.T.W / 2 + .25) { p.down = 3.4; p.vy = 3 + Math.abs(c.v) * .13; p.kx = s * c.v * .55; p.kz = k * c.v * .55; sfx.crash(.35); say('Peatón', pick(OUCH)); crime(1); } }
}

// ---------- jugador ----------
const keys = {}, press = {}; let yaw = Math.PI * .82, pitch = .16, camIdle = 0, shake = 0, dist = 5, drag = false, big = false;
addEventListener('keydown', e => { if (['Space', 'ArrowUp', 'ArrowDown', 'Tab', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); if (!e.repeat) press[e.code] = true; keys[e.code] = true; if (e.code === 'Enter' && G.state === 'pause') play(); }); addEventListener('keyup', e => keys[e.code] = false); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
const look = (x, y) => { yaw -= x * .0024; pitch = clamp(pitch + y * .002, -.25, 1.1); camIdle = 0; };
// ratón libre por defecto: gira al moverlo y sigue girando junto al borde; capturarlo es opcional (menú de pausa)
let borde = 0; const preso = () => save.raton === 'capturado', escena = () => !!(G.dlg || talk.film);
addEventListener('mousemove', e => { if (G.state !== 'play') return; const l = document.pointerLockElement, f = e.clientX / innerWidth; borde = l || preso() ? 0 : f < .07 ? f / .07 - 1 : f > .93 ? (f - .93) / .07 : 0; if (!escena() && (l || drag || !preso())) look(clamp(e.movementX, -250, 250), clamp(e.movementY, -250, 250)); }); document.addEventListener('mouseleave', () => borde = 0);
$('dlg').addEventListener('mousedown', e => { const li = e.target.closest('li'); if (li) press['Digit' + ([...li.parentNode.children].indexOf(li) + 1)] = true; else press.Click = true; }); $('c').addEventListener('mousedown', () => { drag = true; if (G.state === 'play') { press.Click = true; lock(); } }); addEventListener('mouseup', () => drag = false); addEventListener('wheel', e => dist = clamp(dist + Math.sign(e.deltaY) * .6, 3, 12));
let hadLock = false, suelto = false; const lock = () => { if (!preso() || escena()) return; suelto = false; try { const r = $('c').requestPointerLock(); r && r.catch && r.catch(() => { }); } catch { } };
document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) hadLock = true; else if (hadLock && G.state === 'play' && !suelto) pause(); });
function atrapa() { const l = document.pointerLockElement; if (l && (escena() || !preso())) { suelto = true; document.exitPointerLock(); } else if (!l && suelto && !escena() && G.state === 'play') lock(); }
addEventListener('keydown', e => { if (e.code === 'Escape' && !e.repeat) { if (G.state === 'play') pause(); else if (G.state === 'pause') play(); } });
const raton = () => $('raton').textContent = 'Ratón: ' + (preso() ? 'capturado' : 'libre'); raton(); $('raton').onclick = () => { save.raton = preso() ? '' : 'capturado'; persist(); raton(); };
function play(id) { if (G.state === 'menu') { cam.user = 0; if (typeof id === 'string') { talk.start(id); yaw = { yosvany: Math.PI / 2, dayana: Math.PI / 2, nino: Math.PI }[id] ?? yaw; } else { yaw = Math.PI * .5; say('Cuca', '¡Asere, ven acá! Párate en el círculo verde, que tengo un mandado para ti.'); } } G.state = 'play'; hadLock = false; document.body.className = 'play'; startAudio(); talk.sigue(); lock(); last = performance.now(); }
function pause() { G.state = 'pause'; borde = 0; document.body.className = 'pause'; talk.shut(); document.exitPointerLock && document.exitPointerLock(); }
$('cont').onclick = () => play(); $('libre').onclick = () => play();
const toMenu = () => { talk.quit(); G.mission = null; rider.show = false; G.stars = 0; if (me.car) leave(true); people.look(me, { skin: '#a86f48', shirt: '#fff', pant: '#c9b48a', hair: '#16100c', hat: true }); me.look = null; Object.assign(me, { x: 12, z: -11.3, y: 0, v: 0 }); Object.assign(mine, { x: 20, z: -7.7, h: Math.PI / 2, v: 0, lat: 0, mode: 'parked' }); G.hour = 16.8; G.state = 'menu'; document.body.className = 'menu'; cards(); };
$('fin').onclick = $('salir').onclick = toMenu;
function cards() { $('cards').innerHTML = STORIES.map(s => `<button class="card${s.destacada ? ' gran' : ''}" data-id="${s.id}"><b>${s.duo ? `${s.title}: ${s.duo}` : `${s.who}, ${s.age} años, ${s.job}`}</b><span>${s.blurb}</span>${save.fin && save.fin[s.id] ? `<i>Final que viviste: ${save.fin[s.id]}</i>` : ''}</button>`).join(''); for (const b of $('cards').children) b.onclick = () => play(b.dataset.id); } cards();
const voz = () => $('voz').textContent = 'Voces: ' + (save.voz === false ? 'apagadas' : 'encendidas'); voz(); $('voz').onclick = () => { save.voz = save.voz === false; persist(); voz(); }; $('reset').onclick = () => { if (confirm('¿Borrar el dinero y el progreso?')) { localStorage.removeItem(SAVE); location.reload(); } };
function enter(c) { const stolen = c.mode === 'ai' || c.mode === 'loose'; me.car = c; const pol = c.type === 'patrulla'; c.mode = 'player'; c.lat = 0; me.v = 0; if (!c.T.open) setDriver(c, { shirt: '#fff', skin: '#a86f48', hair: '#16100c', pant: '#c9b48a', ...(me.look || { hat: true }), long: !!me.fem }); c.empty = true; if (c.type !== 'bici') sfx.door(); toast(c.T.name, stolen ? 'El dueño no está muy contento…' : c.type === 'bici' ? 'W A S D para pedalear · H: timbre' : 'W A S D para manejar · Espacio: freno de mano'); if (stolen) { const i = people.list.find(p => p.b && hyp(p.x - me.x, p.z - me.z) > 60); if (i) { i.x = c.x - Math.cos(c.h) * 2; i.z = c.z + Math.sin(c.h) * 2; i.down = 2.6; i.vy = 1; i.kx = i.kz = 0; } crime(pol ? 2 : .6); } if (pol && police.includes(c)) police.splice(police.indexOf(c), 1); }
function leave(force) { const c = me.car; if (!force && Math.abs(c.v) > 6) return; me.car = null; c.mode = 'parked'; const o = { x: c.x + Math.cos(c.h) * (c.T.W / 2 + .7), z: c.z - Math.sin(c.h) * (c.T.W / 2 + .7) }; pushOut(o, .35); me.x = o.x; me.z = o.z; me.y = 0; me.h = c.h; me.pose = 'walk'; me.show = true; if (c.type !== 'bici') sfx.door(); }
let stepT = 0;
function stepMe(dt) {
  const f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0), r = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0); camIdle += dt;
  if (G.cine) { if (G.dlg) talk.stepDlg(dt, press); return; } if (G.dlg || G.fade > 0) { me.v = 0; if (me.car) { physics(me.car, 0, 0, true, dt); me.x = me.car.x; me.z = me.car.z; } if (G.dlg) talk.stepDlg(dt, press); return; }
  if (me.car) {
    const c = me.car; physics(c, f, r, !!keys.Space, dt); const s = Math.sin(c.h), k = Math.cos(c.h); me.show = !!c.T.open; me.pose = c.T.open ? 'maneja' : 'sit'; me.h = c.h; me.v = 0; me.x = c.x; me.z = c.z; G.thr = Math.abs(f);
    if (camIdle > 1.1 && Math.abs(c.v) > 2) { yaw += wrap(c.h + (c.v < -2 ? Math.PI : 0) - yaw) * Math.min(1, dt * 3); pitch += (.17 - pitch) * Math.min(1, dt * 2); }
    if (press.KeyE) leave(); else if (press.KeyH) { c.type === 'bici' ? sfx.timbre() : sfx.horn(true); } if (press.KeyR && c.type !== 'bici') toast(toggleRadio() ? 'Radio encendida' : 'Radio apagada', ''); return;
  }
  const m = hyp(f, r), run = keys.ShiftLeft || keys.ShiftRight; let tv = 0; if (m) { const a = yaw + Math.atan2(-r, f); me.h += wrap(a - me.h) * Math.min(1, dt * 11); tv = talk.carga ? (run ? 4.4 : 2.2) : run ? 7.2 : 2.7; } me.v += (tv - me.v) * Math.min(1, dt * 9); if (me.v < .05) me.v = 0;
  me.x += Math.sin(me.h) * me.v * dt; me.z += Math.cos(me.h) * me.v * dt; me.vy -= 20 * dt; if (press.Space && me.y <= 0) me.vy = 6.6; me.y += me.vy * dt; if (me.y <= 0) { me.y = 0; me.vy = 0; } me.pose = me.y > .05 ? 'air' : 'walk'; pushOut(me, .35);
  if (me.v > 1 && me.y === 0 && (stepT += dt * me.v) > 2.1) { stepT = 0; sfx.step(); }
  let best = null, bd = 3.4; for (const c of cars) { const s = Math.sin(c.h), k = Math.cos(c.h), ex = me.x - c.x, ez = me.z - c.z, a = clamp(ex * s + ez * k, -c.T.L / 2, c.T.L / 2), d = hyp(ex - s * a, ez - k * a); if (d < bd) { bd = d; best = c; } for (const o of c.off) { const x = me.x - c.x - s * o, z = me.z - c.z - k * o, q = hyp(x, z), R = c.r + .3; if (q < R && q > .01) { me.x += x / q * (R - q); me.z += z / q * (R - q); } } }
  if (best && Math.abs(best.v) < 7) { prompt(`<kbd>E</kbd> Montarse · ${best.T.name}`); if (press.KeyE) enter(best); }
  else if (G.stars < 1) { let q = null, qd = 1.9; for (const p of people.list) if (p.b && !(p.down > 0)) { const d = hyp(p.x - me.x, p.z - me.z); if (d < qd) { qd = d; q = p; } } if (q) { prompt('<kbd>F</kbd> Conversar'); if (press.KeyF && !MISSIONS.some(m => !G.story && hyp(me.x - m.x, me.z - m.z) < 2.4)) { press.KeyF = false; talk.chat(q); } } }
}
let camD = 4, luz = null; const tgt = new THREE.Vector3(), cl = new THREE.Vector3();
function stepCam(dt) {
  luz = null; if (G.cine) { camIdle = 0; me.oculto = false; return talk.cine(cam, dt); }
  if (talk.cara) { me.oculto = false; luz = talk.plano(cam, dt); return; }
  const c = me.car, D = c ? dist + 2.4 + (c.type === 'guagua' ? 5 : 0) + Math.abs(c.v) * .05 : dist * .82, hgt = c ? (c.type === 'guagua' ? 3 : 1.75) : 1.62; const cs = Math.cos(pitch), dx = -Math.sin(yaw) * cs, dz = -Math.cos(yaw) * cs, dy = Math.sin(pitch);
  const bx = me.x, bz = me.z, by = me.y * .6 + hgt; let d = D; const mg = muro(bx, bz, by, .4) ? .12 : .4; for (let q = .15; q < D; q += .12) if (muro(bx + dx * q, bz + dz * q, by + dy * q, mg)) { d = Math.max(.35, q - .12); break; }
  const sn = !cam.user; cam.user = 1; camD = sn || d < camD ? d : camD + (d - camD) * (1 - Math.exp(-dt * 4)); tgt.set(bx, by, bz); cl.lerp(tgt, sn ? 1 : 1 - Math.exp(-dt * 30)); cam.position.set(cl.x + dx * camD, Math.max(.35, cl.y + dy * camD), cl.z + dz * camD); me.oculto = !c && camD < 1;
  shake *= Math.exp(-dt * 6); cam.lookAt(cl.x + (Math.random() - .5) * shake, cl.y + (Math.random() - .5) * shake, cl.z); const fov = 62 + (c ? Math.min(16, Math.abs(c.v) * .5) : 0); if (Math.abs(cam.fov - fov) > .05) { cam.fov += (fov - cam.fov) * Math.min(1, dt * 4); cam.updateProjectionMatrix(); }
}

// ---------- pantalla ----------
let promptH = '', toastT = 0, sayT = 0; const prompt = h => promptH = h;
function toast(a, b, good) { $('toast').innerHTML = `<b>${a}</b><span>${b || ''}</span>`; $('toast').className = 'on' + (good ? ' good' : ''); toastT = 3.8; }
function say(w, t) { $('say').innerHTML = `<b>${w}</b> ${t}`; $('say').className = 'on'; sayT = 5.5; }
const mapC = document.createElement('canvas'), MS = 1.6, MX = 260, MZ = 60; mapC.width = 520 * MS; mapC.height = 450 * MS;
{ const g = mapC.getContext('2d'), r = (x0, z0, x1, z1, c) => { g.fillStyle = c; g.fillRect((x0 + MX) * MS, (z0 + MZ) * MS, (x1 - x0) * MS, (z1 - z0) * MS); }; r(-260, -60, 260, WALL_Z, '#2a7f96'); r(-260, WALL_Z, 260, 400, '#d8d3c6'); for (const b of blocks) r(b.x0, b.z0, b.x1, b.z1, '#8fae78'); for (const s of solids) if (s.h > 1) r(s.x0, s.z0, s.x1, s.z1, s.h === 18 ? '#d9a93c' : '#b7a993'); r(-4.5, 13, 4.5, 296, '#8fae78'); for (const s of SZ) r(-4.6, s.p - s.hw - 4, 4.6, s.p + s.hw + 4, '#d8d3c6'); }
function drawMap() {
  const cv = big ? $('bigmap') : $('map'), g = cv.getContext('2d'), w = cv.width, h = cv.height, z = big ? h / (450 * MS) * .98 : 1.15; g.clearRect(0, 0, w, h); g.save(); if (!big) { g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.clip(); } g.fillStyle = '#2a7f96'; g.fillRect(0, 0, w, h);
  const P = (x, zz) => big ? [(x + MX) * MS * z + (w - 520 * MS * z) / 2, (zz + MZ) * MS * z] : (() => { const dx = (x - me.x) * MS * z, dz = (zz - me.z) * MS * z, a = yaw - Math.PI, c = Math.cos(a), s = Math.sin(a); return [w / 2 + dx * c - dz * s, h / 2 + dx * s + dz * c]; })();
  if (big) g.drawImage(mapC, (w - 520 * MS * z) / 2, 0, 520 * MS * z, 450 * MS * z); else { g.save(); g.translate(w / 2, h / 2); g.rotate(yaw - Math.PI); g.scale(z, z); g.drawImage(mapC, -(me.x + MX) * MS, -(me.z + MZ) * MS); g.restore(); }
  const dot = (x, zz, c, r, edge) => { let [a, b] = P(x, zz); if (edge && !big) { const dx = a - w / 2, dy = b - h / 2, d = hyp(dx, dy), m = w / 2 - 12; if (d > m) { a = w / 2 + dx / d * m; b = h / 2 + dy / d * m; } } g.beginPath(); g.arc(a, b, r, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(0,0,0,.65)'; g.stroke(); };
  for (const c of police) dot(c.x, c.z, Math.sin(G.t * 10) > 0 ? '#ff3b30' : '#2d6bff', 6, 1); if (big) for (const c of CAFE) if (c.m.visible) dot(c.x, c.z, '#6b3a1c', 5); if (me.car !== mine) dot(mine.x, mine.z, '#ff5fa8', 6);
  if (G.story) { const t = talk.target; if (t) dot(t[0], t[1], '#ffd23c', 9, 1); } else if (G.mission) { const s = G.mission.steps[G.mission.i]; dot(s.x, s.z, '#ffd23c', 9, 1); } else for (const m of MISSIONS) dot(m.x, m.z, '#35d6c4', 8, 1);
  const [a, b] = P(me.x, me.z); g.translate(a, b); g.rotate(big ? Math.PI - (me.car ? me.car.h : me.h) : yaw - (me.car ? me.car.h : me.h)); g.beginPath(); g.moveTo(0, -11); g.lineTo(8, 8); g.lineTo(0, 4); g.lineTo(-8, 8); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#111'; g.stroke(); g.restore();
}
const txt = (id, t) => { const e = $(id); if (e._t !== t) { e._t = t; e.innerHTML = t; } };
function hud(dt) {
  if ((toastT -= dt) < 0) $('toast').classList.remove('on'); if ((sayT -= dt) < 0) $('say').className = ''; txt('money', (G.story ? G.story.cash : save.money).toLocaleString('es')); const hh = Math.floor(G.hour), mm = Math.floor(G.hour % 1 * 6) * 10; txt('clock', `${(hh + 11) % 12 + 1}:${String(mm).padStart(2, '0')} ${hh < 12 ? 'a. m.' : 'p. m.'}`);
  const n = Math.floor(G.stars); txt('stars', n ? '★'.repeat(n) + '<i>' + '★'.repeat(3 - n) + '</i>' : ''); $('stars').classList.toggle('hid', G.hide > 1 && G.found);
  txt('prompt', promptH); $('prompt').style.opacity = promptH ? 1 : 0; const M = G.mission, Y = G.story; document.body.classList.toggle('cine', !!G.cine && !G.sea); document.body.classList.toggle('habla', !!G.dlg); document.body.classList.toggle('mar', !!G.sea || me.z < -900); document.body.classList.toggle('era', !!(G.story && G.story.s.era)); const Q = G.sea, pts5 = v => '●'.repeat(Math.round(clamp(v, 0, 1) * 5)) + '○'.repeat(5 - Math.round(clamp(v, 0, 1) * 5)); if (Q) $('bruj').style.transform = `rotate(${yaw - Math.PI}rad)`; txt('mood', Q ? (Q.m.tormenta ? 'agua dentro ' + pts5(Q.lleno) : 'agua para beber ' + pts5(Q.agua) + ' · balsa ' + pts5(Q.casco)) : Y && Y.s.steps[Y.i] && Y.s.steps[Y.i].guardias ? 'sospecha ' + pts5(Y.alerta || 0) : Y ? 'ánimo ' + '●'.repeat(Math.round(Y.mood / 2)) + '○'.repeat(5 - Math.round(Y.mood / 2)) : `cafecitos ${save.cafe.length}/${CAFE.length}`); txt('obj', Y ? talk.text : M ? `${M.steps[M.i].t}${M.steps[M.i].cp ? ` · ${M.i + 1}/${M.steps.length}` : ''}` : 'Sigue los puntos verdes del mapa'); txt('time', M && M.time > 0 ? `${Math.floor(M.time / 60)}:${String(Math.floor(M.time % 60)).padStart(2, '0')}` : ''); $('time').classList.toggle('low', !!M && M.time < 15);
  $('speed').style.display = me.car ? '' : 'none'; if (me.car) txt('kmh', String(Math.round(Math.abs(me.car.v) * 3.6))); drawMap();
}

// ---------- calidad ----------
const draw = () => usePost ? post.render(scene, cam, G.night || 0) : renderer.render(scene, cam);
const gfx = () => { usePost = save.gfx !== 'ligero'; ratio = Math.min(devicePixelRatio || 1, save.gfx === 'ligero' ? 1 : 1.5); resize(); $('gfx').textContent = 'Gráficos: ' + (save.gfx || 'automáticos'); }; gfx();
$('gfx').onclick = () => { save.gfx = { alto: 'ligero', ligero: '' }[save.gfx] ?? 'alto'; persist(); gfx(); };

// ---------- bucle ----------
let last = performance.now(), antes = last, media = 0, muestras = [], malas = 0, nivel = 0;
function calidad(ms) { // baja de a poco, solo si va lento de forma sostenida, y antes de dibujar para que no parpadee
  if (muestras.push(ms) < 150) return; media = muestras.sort((a, b) => a - b)[75]; muestras = []; if (save.gfx || media < 27) { malas = 0; return; } if (++malas < 2) return; malas = 0; nivel++;
  if (nivel === 1) { ratio = Math.min(ratio, 1); resize(); } else if (nivel === 2) { usePost = false; } else if (nivel === 3) { ratio = Math.min(ratio, .8); resize(); } else if (nivel === 4) { world.sun.shadow.mapSize.set(1024, 1024); if (world.sun.shadow.map) { world.sun.shadow.map.dispose(); world.sun.shadow.map = null; } }
}
$('c').addEventListener('webglcontextlost', e => { e.preventDefault(); toast('Se perdió la imagen', 'La tarjeta gráfica se reinició. Volviendo…'); setTimeout(() => location.reload(), 2500); });
function sim(dt) {
  G.t += dt; G.hour = (G.hour + dt / 32) % 24; promptH = ''; stepMe(dt); for (const c of cars) if (c !== me.car && c.mode !== 'police') stepTraffic(c, dt); stepPolice(dt); carPairs(); if (me.car) { me.x = me.car.x; me.z = me.car.z; } for (const p of people.list) stepPed(p, dt); stepMission(dt); talk.step(dt, press, prompt, goalAt);
  for (const c of CAFE) if (c.m.visible && !G.story) { c.m.rotation.y = G.t * 2; c.m.position.y = 1.15 + Math.sin(G.t * 3 + c.i) * .12; if (hyp(me.x - c.x, me.z - c.z) < (me.car ? 2.6 : 1.5)) { c.m.visible = false; save.cafe.push(c.i); money(100); sfx.coin(); toast('¡Un cafecito!', save.cafe.length === CAFE.length ? 'Los encontraste todos. ¡Qué clase de nota!' : '+100 pesos', true); } }
  if (press.KeyM) { big = !big; $('bigmap').style.display = big ? 'block' : ''; } for (const k in press) delete press[k];
}
function view(dt) {
  for (let i = 0; i < PN; i++) { const v = pv[i]; if (!v) continue; if ((v.l -= dt) <= 0) { pPos[i * 3 + 1] = -99; pv[i] = null; } else { pPos[i * 3] += v.x * dt; pPos[i * 3 + 1] += v.y * dt; pPos[i * 3 + 2] += v.z * dt; } } pGeo.attributes.position.needsUpdate = pGeo.attributes.color.needsUpdate = true;
  for (const c of cars) syncCar(c, dt); const rx = me.x, rz = me.z, ry = me.y; if (me.car && me.car.T.open) { const c = me.car, s = Math.sin(c.h), k = Math.cos(c.h); me.x = c.x + k * .38; me.z = c.z - s * .38; me.y = .4; }
  const ms = G.mission && G.mission.steps[G.mission.i], inCar = !!(me.car && (ms && ms.rider === 'out' || G.story && G.story.phase === 1)); // el pasajero viaja detrás
  if (inCar && fare.parent !== me.car.tilt) { const T = me.car.T; fare.geometry.dispose(); fare.geometry = bust(-T.sx, T.sy, me.car.type === 'guagua' ? 2.9 : T.sz - .92, { arms: false, long: rider.fem }); me.car.tilt.add(fare); } else if (!inCar && fare.parent) fare.removeFromParent();
  for (const p of people.list) if (p.b && !p.hold) p.mira = !me.car && Math.abs(p.x - me.x) < 4 && Math.abs(p.z - me.z) < 4 ? me : null; for (const p of people.list) p.gy = p.pose === 'sit' || p.pose === 'suelo' || p.pose === 'maneja' ? 0 : (p.gy || 0) + (ground(p.x, p.z) - (p.gy || 0)) * Math.min(1, dt * 14); cam.updateMatrixWorld(); people.update(dt, { x: cam.position.x, y: cam.position.y, z: cam.position.z, e: cam.matrixWorld.elements }); me.x = rx; me.z = rz; me.y = me.car ? 0 : ry;
  const night = G.night = world.update(G.hour, G.t, me.x, me.z, G.dark, G.storm, G.flash); talk.vista(dt, cam); CM.carMat.envMapIntensity = .95 - night * .8; CM.glassMat.envMapIntensity = 1 - night * .85; CM.beamMat.opacity = night * .5; for (const c of cars) c.beam.visible = night > .02 && c.mode !== 'parked'; const hc = me.car; const foco = !hc && !G.cine && me.show && G.state === 'play' && me.z > -900; head.intensity = hc ? night * (hc.type === 'bici' ? 30 : 160) : foco ? night * (luz ? 4 : 3.4) : 0; if (foco && night > .01) { const q = luz || { x: me.x, y: 1.2, z: me.z }; head.position.copy(cam.position); head.position.y += .7; head.target.position.set(q.x, q.y, q.z); } if (hc) { const s = Math.sin(hc.h), k = Math.cos(hc.h); head.position.set(hc.x + s * 2.4, 1, hc.z + k * 2.4); head.target.position.set(hc.x + s * 20, .2, hc.z + k * 20); } world.sky.position.copy(cam.position); for (const c of CAFE) c.m.visible = !G.story && !save.cafe.includes(c.i);
}
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now; if (G.manual) return;
  if (G.state === 'play') { atrapa(); if (borde && !me.car && !escena()) look(borde * dt * 900, 0); const n = dt > .025 ? 2 : 1; for (let i = 0; i < n; i++) sim(dt / n); stepCam(dt); view(dt); hud(dt); }
  else if (G.state === 'menu') { G.t += dt; for (const c of cars) if (c.mode === 'ai') stepTraffic(c, dt); for (const p of people.list) stepPed(p, dt); const a = G.t * .045; cam.position.set(-4 + Math.sin(a) * 14, 7.5 + Math.sin(a * 2), -30 - Math.cos(a) * 3); cam.lookAt(26, 4.5, 12); view(dt); }
  tickAudio({ paused: G.state !== 'play', inCar: !!me.car, bici: !!me.car && me.car.type === 'bici', speed: me.car ? Math.abs(me.car.v) : 0, throttle: G.thr || 0, storm: G.storm, sea: Math.max(0, me.z - WALL_Z), siren: G.stars >= 1 ? clamp(1 - (G.near || 999) / 90, 0, 1) : 0 });
  const real = now - antes; antes = now; if (G.state === 'play' && document.hasFocus() && real < 120 && !(G.fade > 0)) calidad(real);
  if (G.state !== 'pause' && G.state !== 'end') draw();
  G.fps = 1000 / (media || 16);
}
talk.sea.calienta(() => { for (const p of [true, false]) { const v = usePost; usePost = p; draw(); usePost = v; } }); // deja listos los materiales: así no se congela al encender una luz
requestAnimationFrame(frame); $('load').remove();
const RC = new THREE.Raycaster(); // pruebas: qué tapa la vista hacia un punto
const ray = (x, y, z) => { scene.updateMatrixWorld(); const d = new THREE.Vector3(x, y, z).sub(cam.position), l = d.length(); RC.set(cam.position, d.normalize()); RC.camera = cam; RC.far = l - .35; const q = RC.intersectObjects(scene.children.filter(o => o.isMesh && !o.isInstancedMesh && o.visible && !o.material.transparent && o !== world.sky), false)[0]; return q ? q.distance.toFixed(1) + " m" : 0; };
window.__g = { WHO, ray, talk, STORIES, G, me, cars, mine, people, police, keys, press, MISSIONS, save, sim, view, stepCam, hud, enter, leave, crime, play, renderer, scene, cam, startMission, inSolid, setCam: (y, p) => { yaw = y; pitch = p; camIdle = -99; }, render: () => draw(), gfx: v => usePost = v };
