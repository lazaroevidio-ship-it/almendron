// Diálogos en pantalla, voces del sistema, fundidos y motor de historias.
import * as THREE from 'three';
import { STORIES, WHO, CHAT } from './story.js';
import { box, cyl, merge, paint, clamp } from './world.js';
const $ = id => document.getElementById(id), hyp = Math.hypot;

// ---------- voces (las que tenga instaladas la computadora) ----------
let voices = []; const synth = window.speechSynthesis, loadV = () => { voices = synth.getVoices().filter(v => /^es/i.test(v.lang)); }; if (synth) { loadV(); synth.onvoiceschanged = loadV; }
const FEM = /female|mujer|sabina|helena|laura|paulina|elvira|dalia|belkys|m[oó]nica|paloma|salome|google español/i, MASC = /\bmale|hombre|ra[uú]l|pablo|jorge|[aá]lvaro|manuel|alonso|gonzalo|diego|juan/i;
function speak(who, text, on) {
  if (!synth) return; synth.cancel(); if (!on || !voices.length || who === 'Narrador') return; const w = WHO[who], fem = w && w.look.fem, of = r => voices.filter(v => r.test(v.name)), pool = of(fem ? FEM : MASC), u = new SpeechSynthesisUtterance(text.replace(/[«»]/g, ''));
  const all = pool.length ? pool : voices; u.voice = all.find(v => /CU|MX|US|DO|PR/.test(v.lang)) || all[0]; u.lang = u.voice.lang; u.pitch = clamp((w ? w.p : 1) * (pool.length ? 1 : fem ? 1.25 : .75), .4, 1.6); u.rate = 1.05; synth.speak(u);
}

export function makeTalk(ctx) { // ctx: { G, me, people, scene, save, persist, nearWalk, leave, yaw(), setYaw(), sfx, mine, enter, toast, onEnd }
  const { G, me, people, scene, save, persist } = ctx; let T = { q: [], cb: null, ops: null, full: '', n: 0 }, S = null;
  const pool = Array.from({ length: 8 }, () => { const p = people.add({ show: false }); p.static = true; return p; }), main = pool[0];
  // ---------- diálogo ----------
  function open(d, cb, npc) { T = { q: [...d], cb, ops: null, full: '', n: 0, npc }; G.dlg = T; $('dlg').className = 'on'; $('say').className = ''; next(); }
  function line(who, t) { T.full = t; T.n = 0; T.ops = null; $('dw').textContent = who === 'Narrador' ? '' : who; $('dt').textContent = ''; $('dt').className = who === 'Narrador' ? 'nar' : ''; $('do').innerHTML = ''; $('dk').textContent = 'E o clic: seguir'; speak(who, t, save.voz !== false); T.speaker = who; }
  function next() {
    const it = T.q.shift(); if (!it) { $('dlg').className = ''; G.dlg = null; synth && synth.cancel(); const cb = T.cb; return cb && cb(); }
    if (it.si) { T.q.unshift(...((S && S.f[it.si] ? it.d : it.no) || [])); return next(); }
    if (it.op) { T.ops = it.op; T.full = ''; synth && synth.cancel(); $('dw').textContent = S ? S.s.who : 'Tú'; $('dt').textContent = ''; $('dk').textContent = it.op.length > 1 ? 'Elige con 1 o 2' : 'Pulsa 1'; $('do').innerHTML = it.op.map((o, i) => `<li class="${can(o) ? '' : 'no'}"><kbd>${i + 1}</kbd>${o.t}${o.$ < 0 ? ` <i>${-o.$} pesos${can(o) ? '' : ': no te alcanza'}</i>` : ''}</li>`).join(''); return; }
    line(it[0], it[1]);
  }
  const can = o => !(o.$ < 0) || !S || S.cash + o.$ >= 0;
  function choose(i) { const o = T.ops && T.ops[i]; if (!o) return; if (!can(o)) return; if (S) { S.cash += o.$ || 0; S.mood = clamp(S.mood + (o.a || 0), 0, 10); if (o.set) S.f[o.set] = true; if (o.$) ctx.sfx.coin(); } T.ops = null; T.q.unshift([S ? S.s.who : 'Tú', o.t.replace(/^«|»$/g, '')], ...(o.d || [])); if (/^(Pago|Hago|Subirte|Repartir|Cantar)/.test(o.t)) T.q.shift(); T.q.length ? next() : next(); }
  function stepDlg(dt, press) {
    if (T.full && T.n < T.full.length) { T.n = Math.min(T.full.length, T.n + dt * 48); $('dt').textContent = T.full.slice(0, Math.ceil(T.n)); }
    for (let i = 0; i < 3; i++) if (press['Digit' + (i + 1)] || press['Numpad' + (i + 1)]) return choose(i);
    if (!T.ops && (press.KeyE || press.KeyF || press.Space || press.Enter || press.Click)) { if (T.n < T.full.length) { T.n = T.full.length; $('dt').textContent = T.full; } else next(); }
    if (T.npc && G.dlg) { const a = Math.atan2(T.npc.x - me.x, T.npc.z - me.z); me.h = a; T.npc.h = a + Math.PI; ctx.turn(a + .5, .1, dt); }
  }
  // ---------- fundido ----------
  let pend = null; const runPend = () => { const m = pend; pend = null; m && m.mid(); };
  function fade(t, mid, hold = 2.4) { G.fade = hold; $('ft').textContent = t; $('fade').className = 'on'; pend = { mid, at: hold - .65 }; }
  // ---------- escenas especiales ----------
  const raft = new THREE.Group(); { const g = []; for (let i = -3; i <= 3; i++) g.push(box(.42, .16, 4.4, i * .44, 0, 0, i % 2 ? '#8a6a44' : '#7a5c3a')); for (const z of [-1.8, 0, 1.8]) g.push(box(3.2, .12, .2, 0, .13, z, '#5f4730')); for (const x of [-1.4, 1.4]) g.push(paint(new THREE.CylinderGeometry(.3, .3, 3.8, 12).rotateX(Math.PI / 2).translate(x, -.3, 0), '#2f5f8f')); g.push(box(.35, .6, .35, 0, .3, -2.1, '#333'), cyl(.04, .04, 1.8, .9, .9, 1.5, '#5f4730', 6)); raft.add(new THREE.Mesh(merge(g), new THREE.MeshLambertMaterial({ vertexColors: true }))); const l = new THREE.PointLight('#ffb765', 14, 14, 1.5); l.position.set(.9, 1.9, 1.5); raft.add(l, new THREE.Mesh(new THREE.SphereGeometry(.1, 10, 8).translate(.9, 1.85, 1.5), new THREE.MeshBasicMaterial({ color: '#ffd9a0' }))); raft.visible = false; scene.add(raft); }
  const plane = new THREE.Group(); { const g = [paint(new THREE.CapsuleGeometry(2, 30, 8, 18).rotateX(Math.PI / 2), '#f4f6f8'), box(34, .4, 4, 0, -.8, 0, '#dfe4e8'), box(12, .3, 2.4, 0, 1, -15, '#dfe4e8'), box(.35, 6, 3.6, 0, 4, -15, '#2f6fb5')]; for (const s of [-1, 1]) g.push(paint(new THREE.CylinderGeometry(1, .9, 4, 14).rotateX(Math.PI / 2).translate(s * 6, -2, 1.5), '#c9d0d6')); plane.add(new THREE.Mesh(merge(g), new THREE.MeshLambertMaterial({ vertexColors: true }))); plane.visible = false; scene.add(plane); }
  const R = { x: 60, z: -880 };
  function cine(cam, dt) {
    const c = G.cine; c.t += dt; if (c.k === 'mar') { const b = Math.sin(G.t * 1.3) * .25, a = c.t * .07; raft.position.set(R.x, -2.15 + b, R.z); raft.rotation.set(Math.sin(G.t * 1.1) * .07, .4, Math.sin(G.t * .8) * .08); for (const [i, p] of [me, ...pool.slice(1, 6)].entries()) { const o = new THREE.Vector3([-.8, .8, -.7, .75, -.75, .6][i], .16, [1.2, .9, 0, -.3, -1.2, -1.4][i]).applyEuler(raft.rotation).add(raft.position); p.x = o.x; p.z = o.z; p.y = o.y - .3; p.h = .4 + (i % 2 ? -1.2 : 1.2); p.pose = 'sit'; p.v = 0; p.show = true; } cam.position.set(R.x + Math.sin(a + .6) * 9, 1.2 + b * .3, R.z - Math.cos(a + .6) * 9); cam.lookAt(R.x, -1, R.z); }
    else { plane.position.set(-60 + c.t * 13, 46 + c.t * 2.4, -70 - c.t * 6); plane.rotation.set(-.14, Math.PI / 2 + .42, 0, 'YXZ'); cam.position.set(me.x - 3.2, 1.5, me.z + 4.6); cam.lookAt(plane.position.x * .6 + me.x * .4, 16 + c.t * .8, plane.position.z * .6); }
    if (cam.fov !== 55) { cam.fov = 55; cam.updateProjectionMatrix(); }
  }
  // ---------- historia ----------
  function start(id) {
    const s = STORIES.find(q => q.id === id); S = G.story = { s, i: -1, f: {}, cash: s.cash, mood: 5, phase: 0 }; G.stars = 0; G.mission = null; if (me.car) ctx.leave(true); people.look(me, WHO[s.who].look); me.look = WHO[s.who].look;
    const [x, z] = s.at; Object.assign(me, { x, z, y: 0, v: 0, pose: 'walk' }); G.hour = s.hour; if (s.car) Object.assign(ctx.mine, { x: x - 5.6, z: 24, h: 0, v: 0, lat: 0, mode: 'parked' }); go();
  }
  function go() {
    S.i++; S.phase = 0; while (S.s.steps[S.i] && S.s.steps[S.i].si && !S.f[S.s.steps[S.i].si]) S.i++; const st = S.s.steps[S.i]; if (!st) return finish();
    const set = () => {
      G.cine = null; raft.visible = plane.visible = false; me.y = 0; me.pose = 'walk'; for (const p of pool) p.show = false; if (st.hour != null) G.hour = st.hour; G.dark = !!st.dark;
      if (st.cine) { if (me.car) ctx.leave(true); if (st.tp) { me.x = st.tp[0]; me.z = st.tp[1]; me.h = Math.PI; } else if (st.cine === 'mar') { pool.slice(1, 6).forEach((p, i) => people.look(p, i ? Object.values(WHO)[i + 5].look : WHO.Randy.look)); } G.cine = { k: st.cine, t: 0 }; raft.visible = st.cine === 'mar'; plane.visible = st.cine === 'avion'; if (st.cine === 'avion') people.look(me, WHO.Abuelo.look), me.wave = true; return; }
      me.wave = false; if (hyp(me.x, me.z - 150) > 420 || me.z < -20) { me.x = st.at[0] + 8; me.z = -11.3; }
      const [x, z] = st.raw ? st.at : ctx.nearWalk(...st.at); people.look(main, WHO[st.to].look); Object.assign(main, { x, z, y: 0, h: Math.atan2(me.x - x, me.z - z), show: true, pose: 'walk', wave: !!st.ride }); S.at = [x, z];
      if (st.cola) for (let k = 1; k < 8; k++) { const p = pool[k], q = ctx.nearWalk(st.at[0] + k * 1.15 * (st.at[0] < -35 || st.at[0] > 20 ? -1 : 1), st.at[1]); people.look(p, Object.values(WHO)[(k * 3 + S.i) % 19].look); Object.assign(p, { x: q[0], z: q[1], y: 0, h: Math.PI / 2 * (st.at[0] < -35 || st.at[0] > 20 ? 1 : -1) + (k % 3 - 1) * .4, show: true, pose: 'walk', wave: false }); }
    };
    if (st.fade) fade(st.fade, set, st.auto ? 3 : 2.6); else set(); if (st.say) ctx.toast(S.s.title, st.say);
  }
  function finish() { const [a, b] = S.s.end(S.f); save.fin = { ...save.fin, [S.s.id]: a }; persist(); $('dlg').className = ''; $('et').textContent = a; $('eb').textContent = b; ctx.onEnd(); }
  function quit() { S = G.story = null; pend = null; G.dlg = G.cine = null; G.dark = false; me.wave = false; G.fade = 0; $('fade').className = ''; $('dlg').className = ''; raft.visible = plane.visible = false; for (const p of pool) p.show = false; synth && synth.cancel(); me.y = 0; me.pose = 'walk'; if (me.z < -20) { me.x = 12; me.z = -11.3; } }
  function step(dt, press, prompt, goal) { // devuelve el objetivo actual para el mapa
    if (G.fade > 0) { if ((G.fade -= dt) <= 0) $('fade').className = ''; if (pend && G.fade <= pend.at) runPend(); return; } if (pend) runPend(); if (!S) return; if (G.dlg) return; const st = S.s.steps[S.i]; if (!st) return;
    if (st.auto) return open(st.d, go); if (!S.at) return; const t = S.phase ? st.ride : S.at, d = hyp(me.x - t[0], me.z - t[1]); goal(t[0], t[1], st.ride ? 5.5 : 1.3);
    if (st.ride) {
      if (d > 8) { if (!me.car && !S.phase) prompt('Ve a buscar tu carro y recógela'); }
      else if (!me.car) prompt('Necesitas el carro'); else if (Math.abs(me.car.v) > 1.5) prompt('Para aquí');
      else if (!S.phase) { S.phase = 1; main.show = false; ctx.sfx.door(); S.subs = [...st.subs]; S.subT = .5; } else { S.subs = null; S.phase = 2; ctx.sfx.door(); open(st.d, go); }
      if (S.phase === 1 && S.subs && S.subs.length && (S.subT -= dt) <= 0) { const [w, x] = S.subs.shift(); ctx.say(w, x); speak(w, x, save.voz !== false); S.subT = 2.4 + x.length * .058; } return;
    }
    if (d < 3) { if (me.car) prompt('Bájate del carro para hablar'); else { prompt(`<kbd>E</kbd> Hablar con ${st.to}`); if (press.KeyE || press.KeyF) { press.KeyE = press.KeyF = false; open(st.d, go, main); } } }
  }
  function chat(p) { const L = G.dark ? CHAT.luz : G.hour > 19 || G.hour < 5 ? CHAT.noche : CHAT.dia, c = L[Math.floor(Math.random() * L.length)], you = S ? S.s.who : 'Tú'; p.hold = 1; open([['Vecino', c[0]], [you, c[1]], ['Vecino', c[2]]].map(q => q[0] === 'Vecino' ? [p.fem ? 'Vecina' : 'Vecino', q[1]] : q), () => { p.hold = 0; if (S) S.mood = clamp(S.mood + .5, 0, 10); }, p); }
  WHO.Vecina = { look: { fem: true }, p: 1.1 }; WHO.Vecino = { look: {}, p: .9 };
  return { start, go, step, stepDlg, cine, chat, quit, shut: () => synth && synth.cancel(), get target() { const st = S && S.s.steps[S.i]; return st && S.at && !st.auto ? (S.phase && st.ride ? st.ride : S.at) : null; }, get text() { const st = S && S.s.steps[S.i]; return !st ? '' : (S.phase && st.obj2) || st.obj || ''; } };
}
export { STORIES };
