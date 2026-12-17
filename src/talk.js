// Diálogos en pantalla, voces del sistema, fundidos y motor de historias.
import * as THREE from 'three';
import { STORIES, WHO, CHAT } from './story.js';
import { box, cyl, merge, paint, clamp } from './world.js';
import { makeSea } from './sea.js';
import { temaSintetico, preparaTema } from './audio.js';
const $ = id => document.getElementById(id), hyp = Math.hypot;

// ---------- voces grabadas (carpeta audio/) ----------
const VOCES = new Set(__VOCES__.split(' ')), hash = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
let voz = null, tema = null; const calla = () => { if (voz) { const v = voz; voz = null; v.pause(); } };
// voz del navegador, solo para las frases que aún no están grabadas
const MUJER = /belkys|dalia|elvira|helena|sabina|laura|paloma|salome|m[oó]nica|paulina|camila|elena|catalina|ximena|yolanda|marta|google/i, HOMBRE = /manuel|jorge|[aá]lvaro|pablo|ra[uú]l|alonso|gonzalo|diego|carlos|tom[aá]s|alex|juan|lorenzo/i;
function lee(who, text) {
  const S = window.speechSynthesis; if (!S) return null; const w = WHO[who] || {}, fem = who !== 'Narrador' && !!(w.look && w.look.fem), vs = S.getVoices().filter(v => /^es/i.test(v.lang)); if (!vs.length && S.getVoices().length) return null;
  const nota = v => (/natural|online|neural/i.test(v.name) ? 6 : 0) + (/CU/i.test(v.lang) ? 5 : /MX|US|419|VE|CO|PR|DO/i.test(v.lang) ? 2 : 0) + ((fem ? MUJER : HOMBRE).test(v.name) ? 8 : (fem ? HOMBRE : MUJER).test(v.name) ? -4 : 0); const v = vs.sort((a, b) => nota(b) - nota(a))[0], u = new SpeechSynthesisUtterance(text.replace(/[«»]/g, '').replace(/…/g, ', '));
  if (v) u.voice = v; u.lang = v ? v.lang : 'es-US'; const buena = v && /natural|online|neural/i.test(v.name), cae = v && !fem && !HOMBRE.test(v.name); u.rate = who === 'Narrador' ? .92 : 1; u.pitch = buena ? 1 : cae ? .72 : Math.max(.8, Math.min(1.2, w.p || 1)); const o = { sint: true, ended: false, pause() { o.ended = true; S.cancel(); } }; u.onend = u.onerror = () => { o.ended = true; }; S.cancel(); S.speak(u); o.u = u; return o;
}
if (window.speechSynthesis) speechSynthesis.getVoices(); if (!VOCES.has('tema')) setTimeout(preparaTema, 900);
function speak(who, text, on) { calla(); const k = hash(who + '|' + text); if (!on) return null; if (!VOCES.has(k)) return voz = lee(who, text); voz = new Audio('audio/' + k + '.mp3'); voz.play().catch(() => { }); return voz; }
const musica = (n, v) => { if (tema) { tema.pause(); tema = null; } if (n && VOCES.has(n)) { tema = new Audio('audio/' + n + '.mp3'); tema.volume = v; tema.play().catch(() => { }); } else if (n) { try { tema = temaSintetico(v); tema.play(); } catch { tema = null; } } return tema; };

export function makeTalk(ctx) { // ctx: { G, me, people, scene, save, persist, nearWalk, leave, yaw(), setYaw(), sfx, mine, enter, toast, onEnd }
  const { G, me, people, scene, save, persist } = ctx; let T = { q: [], cb: null, ops: null, full: '', n: 0 }, S = null;
  const pool = Array.from({ length: 8 }, () => { const p = people.add({ show: false }); p.static = true; return p; }), main = pool[0];
  const sea = makeSea({ scene, people, G, me, pool, world: ctx.world, who: WHO, sfx: ctx.sfx, yo: () => S ? S.who : 'Juanito', frase: (w, t) => { ctx.say(w, t); speak(w, t, save.voz !== false); } });
  // ---------- diálogo ----------
  function open(d, cb, npc) { T = { q: [...d], cb, ops: null, full: '', n: 0, npc }; G.dlg = T; $('dlg').className = 'on'; $('say').className = ''; next(); }
  function line(who, t) { T.full = t; T.n = 0; T.ops = null; $('dw').textContent = who === 'Narrador' ? '' : who; $('dt').textContent = ''; $('dt').className = who === 'Narrador' ? 'nar' : ''; $('do').innerHTML = ''; $('dk').textContent = 'E o clic: seguir'; speak(who, t, save.voz !== false); T.speaker = who; T.corte = true; }
  function next() {
    const it = T.q.shift(); if (!it) { $('dlg').className = ''; G.dlg = null; calla(); for (const p of [me, T.npc, ...pool]) if (p) p.habla = p.oye = false; me.mira = null; if (T.npc && T.npc !== main) T.npc.mira = null; const cb = T.cb; return cb && cb(); }
    if (it.si) { T.q.unshift(...((S && S.f[it.si] ? it.d : it.no) || [])); return next(); }
    if (it.op) { T.ops = it.op; T.full = ''; T.speaker = S ? S.who : 'Tú'; T.corte = true; calla(); $('dw').textContent = S ? S.who : 'Tú'; $('dt').textContent = ''; $('dk').textContent = ['', 'Pulsa 1', 'Elige con 1 o 2', 'Elige con 1, 2 o 3'][it.op.length]; $('do').innerHTML = it.op.map((o, i) => `<li class="${can(o) ? '' : 'no'}"><kbd>${i + 1}</kbd>${o.t}${o.$ < 0 ? ` <i>${-o.$} pesos${can(o) ? '' : ': no te alcanza'}</i>` : ''}</li>`).join(''); return; }
    line(it[0], it[1]);
  }
  // plano y contraplano: se elige el primer ángulo en que nada tapa la cara de quien habla
  let PL = null; function plano(cam, dt) {
    const n = T.npc; if (T.corte || !PL || PL.T !== T) {
      T.corte = false; const yo = S ? S.who : 'Tú', solo = T.ops || T.speaker === 'Narrador' ? null : T.speaker === yo ? me : T.speaker === n.nombre || n !== main ? n : null, f = solo || n, o = f === me ? n : me, lado = (PL && PL.T === T ? PL.lado : 1) * (f === me ? -1 : 1), ux = o.x - f.x, uz = o.z - f.z, b = Math.atan2(ux, uz), mx = (me.x + n.x) / 2, mz = (me.z + n.z) / 2, cx = solo ? f.x : mx, cz = solo ? f.z : mz; let best = null;
      for (const g of solo ? [34, 44, 56, 26, 70, 84] : [88, 72, 104, 58, 120, 40]) for (const s of [lado, -lado]) for (const R of solo ? [2.15, 1.7] : [3.6, 2.8]) { const a = b + g * s * Math.PI / 180, c = { x: cx + Math.sin(a) * R, z: cz + Math.cos(a) * R }; let m = ctx.tapa(c, f, 1) + ctx.tapa(c, o, solo ? 0 : 1) + (s === lado ? 0 : .3) + (R < 2 || R === 2.8 ? .2 : 0); if (!best || m < best.m) best = { m, ...c, s }; if (m < .1) break; }
      const y = solo ? 1.5 : 1.75; PL = { T, f, solo, x: best.x, y, z: best.z, cx, cz, lado: best.s * (f === me ? -1 : 1), t: 0, m: best.m };
    }
    PL.t += dt; const k = Math.min(PL.t, 14) * .012, f = PL.f, cx = PL.solo ? f.x : (me.x + n.x) / 2, cz = PL.solo ? f.z : (me.z + n.z) / 2, gy = f.gy || 0; cam.position.set(PL.x + (cx - PL.x) * k, PL.y + gy + Math.sin(G.t * .7) * .012, PL.z + (cz - PL.z) * k); cam.lookAt(cx, gy + (PL.solo ? 1.27 : 1.12), cz); const v = PL.solo ? 42 : 44; if (cam.fov !== v) { cam.fov = v; cam.updateProjectionMatrix(); } return { x: cx, y: gy + 1.45, z: cz };
  }
  const can = o => !(o.$ < 0) || !S || S.cash + o.$ >= 0;
  function choose(i) { const o = T.ops && T.ops[i]; if (!o) return; if (!can(o)) return; if (S) { S.cash += o.$ || 0; S.mood = clamp(S.mood + (o.a || 0), 0, 10); if (o.set) S.f[o.set] = true; if (o.$) ctx.sfx.coin(); } T.ops = null; T.q.unshift([S ? S.who : 'Tú', o.t.replace(/^«|»$/g, '')], ...(o.d || [])); if (o.mudo || /^(Pago|Hago|Subirte|Repartir|Cantar)/.test(o.t)) T.q.shift(); T.q.length ? next() : next(); }
  function stepDlg(dt, press) {
    if (T.full && T.n < T.full.length) { T.n = Math.min(T.full.length, T.n + dt * 48); $('dt').textContent = T.full.slice(0, Math.ceil(T.n)); }
    for (let i = 0; i < 3; i++) if (press['Digit' + (i + 1)] || press['Numpad' + (i + 1)]) return choose(i);
    if (!T.ops && (press.KeyE || press.KeyF || press.Space || press.Enter || press.Click)) { if (T.n < T.full.length) { T.n = T.full.length; $('dt').textContent = T.full; } else next(); }
    const oyen = [me, T.npc, ...pool.slice(1, 4)].filter(p => p && p.show), yo = S ? S.who : 'Tú', q = T.speaker === yo ? me : T.npc && (T.npc !== main || T.npc.nombre === T.speaker) && T.speaker !== 'Narrador' ? T.npc : pool.find(p => p.show && p.nombre === T.speaker), suena = voz ? voz.sint ? !voz.ended : !voz.paused && !voz.ended : T.n < T.full.length;
    for (const p of oyen) { p.habla = p === q && !T.ops && suena; p.oye = p !== q; }
    if (T.npc && G.dlg) { const n = T.npc, dx = n.x - me.x, dz = n.z - me.z, d = hyp(dx, dz), a = Math.atan2(dx, dz), g = Math.min(1, dt * 7), w = (p, h) => { p.h += Math.atan2(Math.sin(h - p.h), Math.cos(h - p.h)) * g; }; w(me, a); w(n, a + Math.PI); me.mira = n; n.mira = me; if (d > 1.55 && !me.car) { const v = Math.min(1.5, (d - 1.5) * 5); me.v = v; me.x += dx / d * v * dt; me.z += dz / d * v * dt; } else if (d < 1.15 && d > .01) { me.x -= dx / d * dt; me.z -= dz / d * dt; } ctx.mirar(a + .5); }
  }
  // ---------- fundido ----------
  let pend = null; const runPend = () => { const m = pend; pend = null; m && m.mid(); };
  function fade(t, mid, hold = 2.4) { G.fade = hold; $('ft').textContent = t; $('fade').className = 'on'; pend = { mid, at: hold - .65 }; }
  // ---------- escenas especiales ----------
  const raft = new THREE.Group(); { const g = []; for (let i = -3; i <= 3; i++) g.push(box(.42, .16, 4.4, i * .44, 0, 0, i % 2 ? '#8a6a44' : '#7a5c3a')); for (const z of [-1.8, 0, 1.8]) g.push(box(3.2, .12, .2, 0, .13, z, '#5f4730')); for (const x of [-1.4, 1.4]) g.push(paint(new THREE.CylinderGeometry(.3, .3, 3.8, 12).rotateX(Math.PI / 2).translate(x, -.3, 0), '#2f5f8f')); g.push(box(.35, .6, .35, 0, .3, -2.1, '#333'), cyl(.04, .04, 1.8, .9, .9, 1.5, '#5f4730', 6)); raft.add(new THREE.Mesh(merge(g), new THREE.MeshLambertMaterial({ vertexColors: true }))); const l = new THREE.PointLight('#ffb765', 14, 14, 1.5); l.position.set(.9, 1.9, 1.5); raft.add(l, new THREE.Mesh(new THREE.SphereGeometry(.1, 10, 8).translate(.9, 1.85, 1.5), new THREE.MeshBasicMaterial({ color: '#ffd9a0' }))); raft.visible = false; scene.add(raft); }
  const plane = new THREE.Group(); { const g = [paint(new THREE.CapsuleGeometry(2, 30, 8, 18).rotateX(Math.PI / 2), '#f4f6f8'), box(34, .4, 4, 0, -.8, 0, '#dfe4e8'), box(12, .3, 2.4, 0, 1, -15, '#dfe4e8'), box(.35, 6, 3.6, 0, 4, -15, '#2f6fb5')]; for (const s of [-1, 1]) g.push(paint(new THREE.CylinderGeometry(1, .9, 4, 14).rotateX(Math.PI / 2).translate(s * 6, -2, 1.5), '#c9d0d6')); plane.add(new THREE.Mesh(merge(g), new THREE.MeshLambertMaterial({ vertexColors: true }))); plane.visible = false; scene.add(plane); }
  const R = { x: 60, z: -880 };
  // película: planos con narración, música y título
  let F = null; const esc = t => ({ v: t, d: Math.max(3.2, 1.6 + t.length * .066) });
  function film(shots, cb) { F = { shots, i: -1, t: 0, cb, x: 0 }; G.cine = { k: 'film', t: 0 }; musica('tema', .55); shot(); }
  function shot() {
    F.i++; F.t = 0; const s = F.shots[F.i]; if (!s) return endFilm(); sea.clear(); for (const p of pool) p.show = false; me.show = false; sea.decor(s); ctx.carros(s.gente ? 'nada' : 'bicis'); if (s.bicis) ctx.desfile(); G.hour = s.hour; G.dark = !!s.dark; const a = s.v && speak('Narrador', s.v, save.voz !== false); F.d = s.d || esc(s.v).d; F.a = a; if (a && a.sint) F.d = Math.max(F.d, 2 + s.v.length * .07); else if (a) { const q = F.i; a.onloadedmetadata = () => { if (F && F.i === q) F.d = a.duration + 1.1; }; }
    $('sub').textContent = s.v || ''; $('tit').innerHTML = s.t ? `<b>${s.t}</b><span>${s.s}</span>` : ''; $('tit').className = s.t ? 'on' : '';
  }
  function endFilm() { const cb = F.cb; F = null; calla(); G.cine = null; me.show = true; $('sub').textContent = ''; $('tit').className = ''; $('velo').style.opacity = 0; const m = tema; if (m) { let v = m.volume; const k = setInterval(() => { v -= .05; if (v <= 0) { m.pause(); clearInterval(k); } else m.volume = v; }, 120); } cb(); }
  function stepFilm(dt, press) { if (!F) return; F.t += dt; F.x += dt; const o = Math.max(1 - F.t / .6, F.a && F.a.sint && !F.a.ended ? 0 : 1 - (F.d - F.t) / .5, 0); $('velo').style.opacity = Math.min(1, o); if (F.x > 1 && (press.KeyE || press.Enter || press.Space || press.Click)) return endFilm(); if (F.t >= F.d && !(F.a && F.a.sint && !F.a.ended && F.t < F.d + 5)) shot(); }
  function cine(cam, dt) {
    const c = G.cine; c.t += dt; if (c.k === 'sea') { sea.cam(cam, ctx.yaw(), ctx.pitch()); return; }
    if (c.k === 'film') { if (!F) return; const s = F.shots[F.i], k = clamp(F.t / F.d, 0, 1), e = k * k * (3 - 2 * k) * .6 + k * .4, q = s.c.slice(0, 6).map((v, i) => v + (s.c[i + 6] - v) * e); cam.position.set(q[0], q[1], q[2]); cam.lookAt(q[3], q[4], q[5]); me.x = q[0]; me.z = q[2]; if (cam.fov !== 42) { cam.fov = 42; cam.updateProjectionMatrix(); } return; }
    if (c.k === 'mar') { const b = Math.sin(G.t * 1.3) * .25, a = c.t * .07; raft.position.set(R.x, -2.15 + b, R.z); raft.rotation.set(Math.sin(G.t * 1.1) * .07, .4, Math.sin(G.t * .8) * .08); for (const [i, p] of [me, ...pool.slice(1, 6)].entries()) { const o = new THREE.Vector3([-.8, .8, -.7, .75, -.75, .6][i], .16, [1.2, .9, 0, -.3, -1.2, -1.4][i]).applyEuler(raft.rotation).add(raft.position); p.x = o.x; p.z = o.z; p.y = o.y - .3; p.h = .4 + (i % 2 ? -1.2 : 1.2); p.v = 0; p.show = true; p.pose = 'suelo'; } cam.position.set(R.x + Math.sin(a + .6) * 9, 1.2 + b * .3, R.z - Math.cos(a + .6) * 9); cam.lookAt(R.x, -1, R.z); }
    else { plane.position.set(-60 + c.t * 13, 46 + c.t * 2.4, -70 - c.t * 6); plane.rotation.set(-.14, Math.PI / 2 + .42, 0, 'YXZ'); cam.position.set(me.x - 3.2, 1.5, me.z + 4.6); cam.lookAt(plane.position.x * .6 + me.x * .4, 16 + c.t * .8, plane.position.z * .6); }
    if (cam.fov !== 55) { cam.fov = 55; cam.updateProjectionMatrix(); }
  }
  // ---------- historia ----------
  function start(id) {
    const s = STORIES.find(q => q.id === id); S = G.story = { s, who: s.who, i: -1, f: {}, cash: s.cash, mood: 5, phase: 0 }; ctx.carros(s.era ? 'bicis' : 'todos'); G.stars = 0; G.mission = null; if (me.car) ctx.leave(true); people.look(me, WHO[s.who].look); me.look = WHO[s.who].look;
    const [x, z] = s.at; Object.assign(me, { x, z, y: 0, v: 0, pose: 'walk' }); G.hour = s.hour; if (s.car) Object.assign(ctx.mine, { x: x - 5.6, z: 24, h: 0, v: 0, lat: 0, mode: 'parked' }); go();
  }
  // sigilo: gente que pasea y mira
  const cono = pool.map(() => { const g = new THREE.CircleGeometry(8.5, 20, -.62, 1.24).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#ffd23c', transparent: true, opacity: .26, side: 2, depthWrite: false })); m.visible = false; m.renderOrder = 3; scene.add(m); return m; });
  const carga = new THREE.Mesh(paint(new THREE.TorusGeometry(.42, .17, 10, 24), '#1d1f22'), new THREE.MeshLambertMaterial({ vertexColors: true })); carga.visible = false; carga.castShadow = true; scene.add(carga);
  const cosa = t => merge(t === 'goma' ? [paint(new THREE.TorusGeometry(.5, .2, 10, 24).rotateX(Math.PI / 2).translate(0, .22, 0), '#1d1f22')] : t === 'tabla' ? [0, 1, 2, 3].map(i => box(.28, .06, 1.9, (i % 2) * .12, .05 + i * .07, 0, '#8a6a44', i * .12)) : t === 'soga' ? [.3, .26, .2].map((r, i) => paint(new THREE.TorusGeometry(r, .05, 8, 20).rotateX(Math.PI / 2).translate(0, .07 + i * .09, 0), '#cdb98a')) : t === 'lona' ? [box(.9, .18, .6, 0, .1, 0, '#7fa3c4'), box(.86, .1, .56, 0, .24, 0, '#91b3d2')] : [-.2, .2].map(x => cyl(.17, .17, .55, x, .29, 0, '#3b78b5', 12)));
  const cosas = Object.fromEntries(['goma', 'tabla', 'soga', 'lona', 'bidon'].map(k => { const m = new THREE.Mesh(cosa(k), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#3a2a10' })); m.visible = false; m.castShadow = true; scene.add(m); return [k, m]; }));
  function limpia() { sea.clear(); for (const m of [...cono, carga, ...Object.values(cosas)]) m.visible = false; if (S) { S.at = null; S.items = null; S.alerta = 0; } }
  function repite(t) { S.i--; go(t); }
  function go(otra) {
    if (typeof otra !== 'string') otra = null;
    S.i++; S.phase = 0; while (S.s.steps[S.i] && S.s.steps[S.i].si && !S.f[S.s.steps[S.i].si]) S.i++; const st = S.s.steps[S.i]; if (!st) return finish();
    const set = () => {
      limpia(); $('say').className = ''; if (st.as && st.as !== S.who) S.who = st.as; if (st.as) { people.look(me, WHO[S.who].look); me.look = WHO[S.who].look; } if (st.tp && !st.cine) { if (me.car) ctx.leave(true); const q = st.raw ? st.tp : ctx.nearWalk(...st.tp); Object.assign(me, { x: q[0], z: q[1], v: 0, h: 0 }); if (st.at) { me.h = Math.atan2(st.at[0] - q[0], st.at[1] - q[1]); ctx.setYaw(me.h); } }
      G.cine = null; raft.visible = plane.visible = false; me.y = 0; me.pose = 'walk'; for (const p of pool) p.show = false; if (st.hour != null) G.hour = st.hour; G.dark = !!st.dark; if (S.s.era) ctx.carros(st.gente ? 'nada' : 'bicis'); if (st.hour > 24) G.hour = st.hour - 24; me.show = true;
      if (st.film) return film(st.film, go); if (st.gente || st.florida) sea.decor(st); carga.visible = !!st.carga;
      if (st.mar) { if (me.car) ctx.leave(true); sea.start(st, S.f); G.cine = { k: 'sea', t: 0 }; ctx.setYaw(Math.PI); G.hour = st.mar.h0 % 24; S.mar = 0; return; }
      if (st.junta) { S.items = st.junta.map(([x, z, k, t]) => { const q = ctx.nearWalk(x, z); cosas[k].visible = true; cosas[k].position.set(q[0], .19, q[1]); return { x: q[0], z: q[1], k, t }; }); return; }
      if (st.cine) { if (me.car) ctx.leave(true); if (st.tp) { me.x = st.tp[0]; me.z = st.tp[1]; me.h = Math.PI; } else if (st.cine === 'mar') { pool.slice(1, 6).forEach((p, i) => people.look(p, i ? Object.values(WHO)[i + 5].look : WHO.Randy.look)); } G.cine = { k: st.cine, t: 0 }; raft.visible = st.cine === 'mar'; plane.visible = st.cine === 'avion'; if (st.cine === 'avion') people.look(me, WHO.Abuelo.look), me.wave = true; return; }
      me.wave = false; if (!st.florida && (hyp(me.x, me.z - 150) > 420 || me.z < -20)) { me.x = st.at[0] + 8; me.z = -11.3; }
      const [x, z] = st.raw ? st.at : ctx.nearWalk(...st.at); people.look(main, WHO[st.to].look); main.nombre = st.to; main.mira = me; Object.assign(main, { x, z, y: 0, h: Math.atan2(me.x - x, me.z - z), show: true, pose: 'walk', wave: !!st.ride || !!st.gente }); S.at = [x, z];
      if (st.guardias) S.g = st.guardias.map((r, i) => { const p = pool[i + 1]; people.look(p, Object.values(WHO)[i * 4 + 3].look); Object.assign(p, { x: r[0], z: r[1], y: 0, show: true, pose: 'walk', wave: false, v: 0, ida: 1, pausa: 0 }); cono[i].visible = true; return r; });
      if (st.cola) for (let k = 1; k < 8; k++) { const p = pool[k], q = ctx.nearWalk(st.at[0] + k * 1.15 * (st.at[0] < -35 || st.at[0] > 20 ? -1 : 1), st.at[1]); people.look(p, Object.values(WHO)[(k * 3 + S.i) % 19].look); Object.assign(p, { x: q[0], z: q[1], y: 0, h: Math.PI / 2 * (st.at[0] < -35 || st.at[0] > 20 ? 1 : -1) + (k % 3 - 1) * .4, show: true, pose: 'walk', wave: false }); }
    };
    const txt = otra || st.fade; if (txt) fade(txt, set, st.auto ? 3 : 2.8); else if (st.film && S.i === 0) set(); else if (S.s.era) fade('', set, 1.3); else set(); if (st.say) ctx.toast(S.s.title, st.say); if (st.cap) ctx.toast(st.cap, st.obj);
  }
  function finish() { const [a, b] = S.s.end(S.f); save.fin = { ...save.fin, [S.s.id]: a }; persist(); $('dlg').className = ''; $('et').textContent = a; $('eb').textContent = b; ctx.onEnd(); }
  function quit() { S = G.story = null; pend = null; G.dlg = G.cine = null; G.dark = false; me.wave = me.habla = me.oye = me.carga = false; me.mira = null; G.fade = 0; $('fade').className = ''; $('dlg').className = ''; raft.visible = plane.visible = false; limpia(); F = null; calla(); musica(); $('sub').textContent = ''; $('tit').className = ''; $('velo').style.opacity = 0; ctx.carros('todos'); me.show = true; for (const p of pool) p.show = false; me.y = 0; me.pose = 'walk'; if (me.z < -20) { me.x = 12; me.z = -11.3; } }
  function step(dt, press, prompt, goal) { // devuelve el objetivo actual para el mapa
    if (G.fade > 0) { if ((G.fade -= dt) <= 0) $('fade').className = ''; if (pend && G.fade <= pend.at) runPend(); return; } if (pend) runPend(); if (!S) return; if (F) return stepFilm(dt, press); if (G.dlg) { if (G.sea) sea.step(dt, {}, {}, false); return; } const st = S.s.steps[S.i]; if (!st) return;
    if (st.mar) { if (!G.sea) return; if (S.mar === 0) { S.mar = 1; return open(st.d, () => 0); } if (S.mar === 2) return; const r = sea.step(dt, ctx.keys, press, true); if (r === 'fin') { S.mar = 2; return open(st.fin, go); } if (r) return repite(r + ' Otra vez.'); return; }
    if (S.items) { let b = null, bd = 1e9; for (const q of S.items) { cosas[q.k].rotation.y += dt; const d = hyp(me.x - q.x, me.z - q.z); if (d < bd) { bd = d; b = q; } } if (!b) return go(); S.at = [b.x, b.z]; goal(b.x, b.z, 1.2); if (bd < 2 && !me.car) { prompt('<kbd>E</kbd> Recoger'); if (press.KeyE || press.KeyF) { press.KeyE = press.KeyF = false; cosas[b.k].visible = false; S.items = S.items.filter(q => q !== b); ctx.sfx.door(); open([[S.who, b.t]], () => 0); } } return; }
    if (st.florida) { me.x = clamp(me.x, -26, 26); me.z = clamp(me.z, -1010.5, -999); }
    if (st.guardias && S.g) { let visto = 0; S.g.forEach((r, i) => { const p = pool[i + 1], [x, z] = p.ida > 0 ? [r[2], r[3]] : [r[0], r[1]], dx = x - p.x, dz = z - p.z, d = hyp(dx, dz); if (p.pausa > 0) { p.pausa -= dt; p.v = 0; p.h += dt * 1.1; } else if (d < .4) { p.ida *= -1; p.pausa = 2.6; } else { const a = Math.atan2(dx, dz); p.h += Math.atan2(Math.sin(a - p.h), Math.cos(a - p.h)) * Math.min(1, dt * 5); p.v = 1.5; p.x += dx / d * 1.5 * dt; p.z += dz / d * 1.5 * dt; }
      const ex = me.x - p.x, ez = me.z - p.z, q = hyp(ex, ez), da = Math.abs(Math.atan2(Math.sin(Math.atan2(ex, ez) - p.h), Math.cos(Math.atan2(ex, ez) - p.h))), ve = (q < 8.5 && da < .62 || q < 1.5) && ctx.sees(p.x, p.z, me.x, me.z); if (ve) visto = 1; cono[i].position.set(p.x, .24, p.z); cono[i].rotation.y = p.h; cono[i].material.color.set(ve ? '#ff4a30' : '#ffd23c'); cono[i].material.opacity = ve ? .5 : .26; }); S.alerta = clamp((S.alerta || 0) + (visto ? dt * 1.5 : -dt * .6), 0, 1); if (S.alerta >= 1) { ctx.sfx.fail(); return repite('Te vieron. Esta noche no se pudo. Hay que intentarlo otra vez.'); } }
    if (st.auto) return open(st.d, go); if (!S.at) return; const t = S.phase ? st.ride : S.at, d = hyp(me.x - t[0], me.z - t[1]); goal(t[0], t[1], st.ride ? 5.5 : 1.3);
    if (st.ride) {
      if (d > 8) { if (!me.car && !S.phase) prompt('Ve a buscar tu carro y recógela'); }
      else if (!me.car) prompt('Necesitas el carro'); else if (Math.abs(me.car.v) > 1.5) prompt('Para aquí');
      else if (!S.phase) { S.phase = 1; main.show = false; ctx.sfx.door(); S.subs = [...st.subs]; S.subT = .5; } else { S.subs = null; S.phase = 2; ctx.sfx.door(); open(st.d, go); }
      if (S.phase === 1 && S.subs && S.subs.length && (S.subT -= dt) <= 0) { const [w, x] = S.subs.shift(); ctx.say(w, x); speak(w, x, save.voz !== false); S.subT = 2.4 + x.length * .058; } return;
    }
    if (d < 3) { if (me.car) prompt('Bájate del carro para hablar'); else { prompt(`<kbd>E</kbd> Hablar con ${st.to}`); if (press.KeyE || press.KeyF) { press.KeyE = press.KeyF = false; open(st.d, go, main); } } }
  }
  function chat(p) { const L = G.dark ? CHAT.luz : G.hour > 19 || G.hour < 5 ? CHAT.noche : CHAT.dia, c = L[Math.floor(Math.random() * L.length)], you = S ? S.who : 'Tú'; p.hold = 1; open([['Vecino', c[0]], [you, c[1]], ['Vecino', c[2]]].map(q => q[0] === 'Vecino' ? [p.fem ? 'Vecina' : 'Vecino', q[1]] : q), () => { p.hold = 0; if (S) S.mood = clamp(S.mood + .5, 0, 10); }, p); }
  WHO.Vecina = { look: { fem: true }, p: 1.1 }; WHO.Vecino = { look: {}, p: .9 };
  const vista = (dt, cam) => { sea.view(dt, cam); me.carga = carga.visible && !G.dlg; if (carga.visible && G.dlg) { carga.position.set(me.x - Math.cos(me.h) * .75, .6 + (me.gy || 0), me.z + Math.sin(me.h) * .75); carga.rotation.set(0, me.h + Math.PI / 2, 0); } else if (carga.visible) { carga.position.set(me.x - Math.cos(me.h) * .47, .86 + (me.gy || 0), me.z + Math.sin(me.h) * .47); carga.rotation.set(0, me.h + Math.PI / 2, 0); } };
  return { start, go, step, vista, sea, plano, get cara() { return T.npc && G.dlg; }, get angulo() { return PL; }, get film() { return F; }, get carga() { return carga.visible; }, stepDlg, cine, chat, quit, shut: () => { calla(); if (tema) tema.pause(); }, sigue: () => { if (tema && F) tema.play().catch(() => { }); }, get target() { const st = S && S.s.steps[S.i]; return st && S.at && !st.auto ? (S.phase && st.ride ? st.ride : S.at) : null; }, get text() { const st = S && S.s.steps[S.i]; return !st ? '' : (S.phase && st.obj2) || st.obj || ''; } };
}
export { STORIES };
