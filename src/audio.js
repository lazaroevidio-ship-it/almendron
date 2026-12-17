// Todo el sonido se sintetiza en el momento: motor, claxon, mar, golpes y un montuno original para la radio.
let A, out, eng, engG, engF, seaG, sirG, radioG, noise, next = 0, step = 0; export let radioOn = true;
export function startAudio() {
  if (A) { A.resume(); return; }
  A = new (window.AudioContext || window.webkitAudioContext)(); out = A.createDynamicsCompressor(); const m = A.createGain(); m.gain.value = .7; out.connect(m).connect(A.destination);
  noise = A.createBuffer(1, A.sampleRate * 2, A.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  engG = G(0); engF = A.createBiquadFilter(); engF.type = 'lowpass'; engF.frequency.value = 300; engF.connect(engG);
  eng = [1, 1.5, .5].map((r, i) => { const o = A.createOscillator(); o.type = i === 2 ? 'square' : 'sawtooth'; o.r = r; o.frequency.value = 40 * r; o.connect(engF); o.start(); return o; });
  const loop = (f, q) => { const s = A.createBufferSource(), b = A.createBiquadFilter(), g = G(0); s.buffer = noise; s.loop = true; b.type = 'lowpass'; b.frequency.value = f; b.Q.value = q; s.connect(b).connect(g); s.start(); return g; };
  seaG = loop(520, .3); sirG = G(0); const so = A.createOscillator(), lf = A.createOscillator(), lg = A.createGain(); so.type = 'triangle'; so.frequency.value = 900; lf.frequency.value = .9; lg.gain.value = 320; lf.connect(lg).connect(so.frequency); so.connect(sirG); so.start(); lf.start();
  radioG = G(0);
}
const clamp01 = v => Math.max(0, Math.min(1, v));
const G = v => { const g = A.createGain(); g.gain.value = v; g.connect(out); return g; };
function tone(f, t, d, v, type = 'triangle', dst = out) { const o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(dst); o.start(t); o.stop(t + d + .02); }
function hit(t, d, v, f, type = 'bandpass', dst = out) { const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = noise; b.type = type; b.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b).connect(g).connect(dst); s.start(t, Math.random()); s.stop(t + d); }
export const sfx = {
  coin() { if (A) { tone(880, A.currentTime, .12, .2); tone(1318, A.currentTime + .08, .3, .2); } },
  win() { if (A) [523, 659, 784, 1046].forEach((f, i) => tone(f, A.currentTime + i * .12, .4, .22, 'square')); },
  fail() { if (A) [392, 349, 294].forEach((f, i) => tone(f, A.currentTime + i * .2, .4, .2, 'sawtooth')); },
  door() { if (A) hit(A.currentTime, .16, .7, 220, 'lowpass'); },
  crash(v) { if (A) { hit(A.currentTime, .35, Math.min(1, v), 700, 'lowpass'); hit(A.currentTime, .2, Math.min(.5, v * .5), 3200); } },
  horn(on) { if (A && on) { const t = A.currentTime; tone(370, t, .5, .13, 'square'); tone(466, t, .5, .13, 'square'); } },
  trueno() { if (A) { hit(A.currentTime + .3, 2.6, .9, 130, 'lowpass'); hit(A.currentTime + .25, .5, .35, 900, 'lowpass'); } },
  step() { if (A) hit(A.currentTime, .05, .1, 900, 'lowpass'); }
};
export const toggleRadio = () => (radioOn = !radioOn);
// clave 3-2, bajo tumbao y tres sobre I-IV-V-IV
const CLAVE = [0, 3, 6, 10, 12], CH = [[196, 247, 294], [262, 330, 392], [294, 370, 440], [262, 330, 392]], TRES = [0, -1, 1, 2, -1, 1, 2, -1, 0, -1, 2, 1, -1, 2, 1, 2], BASS = { 3: 2, 6: 0, 12: 0, 14: 2 };
export function tickAudio(s) {
  if (!A) return; const t = A.currentTime, set = (p, v, k = .08) => p.setTargetAtTime(v, t, k);
  set(engG.gain, s.paused || !s.inCar ? 0 : .07 + s.throttle * .06); const gear = s.speed % 9 / 9, f = 34 + gear * 52 + Math.min(s.speed, 30) * .9; for (const o of eng) set(o.frequency, f * o.r); set(engF.frequency, 220 + s.throttle * 420 + s.speed * 14);
  set(seaG.gain, s.paused ? 0 : Math.max(.008, (.16 + (s.storm || 0) * .3) * clamp01(1 - s.sea / 70)) * (1 + .4 * Math.sin(t * .7)), .3); set(sirG.gain, s.paused ? 0 : s.siren * .07); set(radioG.gain, s.inCar && radioOn && !s.paused ? .5 : 0, .15);
  if (next < t) next = t + .05;
  while (next < t + .15) {
    const i = step % 16, c = CH[(step >> 4) % 4]; if (CLAVE.includes(i)) tone(2350, next, .06, .16, 'sine', radioG);
    const n = TRES[i]; if (n >= 0) { tone(c[n] * 2, next, .22, .1, 'triangle', radioG); tone(c[n] * 4, next, .16, .045, 'sawtooth', radioG); }
    if (i in BASS) tone(c[BASS[i]] / 2 > 110 ? c[BASS[i]] / 4 : c[BASS[i]] / 2, next, .38, .42, 'sine', radioG);
    hit(next, .03, i % 4 === 0 ? .1 : .05, 6500, 'highpass', radioG); if (i === 4 || i === 12) tone(330, next, .07, .16, 'sine', radioG); if (i === 14 || i === 15) tone(220, next, .12, .2, 'sine', radioG);
    step++; next += .135;
  }
}
