// Graba las voces que falten con ElevenLabs: node herramientas/voces.mjs [máximo de caracteres] [solo:intro]
// La clave se lee del archivo indicado en ELEVENLABS_KEY_FILE y nunca se guarda en el proyecto.
import fs from 'fs'; import { BALSA } from '../src/balsa.js';
const KEY = fs.readFileSync(process.env.ELEVENLABS_KEY_FILE, 'utf8').trim(), dir = new URL('../audio/', import.meta.url), max = +(process.argv[2] || 1e9), solo = process.argv[3];
const V = { Narrador: 'SYJGdd62L3imfzgTqyem', Juanito: 'iLBKOC6fii4qTYKJeaHK', Yesenia: 'tGaqHUoNeMUctS0nje4o', Caridad: 'BHLqq06mcM3GS54SV6yo', Ramón: '1hB7zCGWj11SeMuBseeI', Ale: 'u77VsNIzh8JFOgLAgED4', Nereida: 'YLkqwsTYlIUeW2pWBqgf', Pescador: 'N9oBfGvJMOhmjRantK3L' };
export const hash = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
const out = new Map(), add = (w, t) => out.set(hash(w + '|' + t), [w, t]);
const walk = (d, who) => { for (const i of d || []) { if (Array.isArray(i)) add(i[0], i[1]); else if (i.op) for (const o of i.op) { if (!o.mudo) add(who, o.t); walk(o.d, who); } else if (i.si) { walk(i.d, who); walk(i.no, who); } } };
let who = 'Juanito'; for (const s of BALSA.steps) { if (s.as) who = s.as; for (const f of s.film || []) if (f.v) add('Narrador', f.v); if (solo === 'solo:intro') { if (s.film) break; continue; } for (const j of s.junta || []) add('Juanito', j[3]); walk(s.d, who); walk(s.subs, who); walk(s.fin, who); }
const falta = [...out].filter(([k]) => !fs.existsSync(new URL(k + '.mp3', dir))); console.log('líneas', out.size, 'faltan', falta.length, 'caracteres', falta.reduce((a, [, [, t]]) => a + t.length, 0));
if (process.argv.includes('--contar')) process.exit();
let n = 0; for (const [k, [w, t]] of falta) { if (n + t.length > max) break; const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${V[w]}?output_format=mp3_44100_64`, { method: 'POST', headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ text: t.replace(/[«»]/g, ''), model_id: 'eleven_multilingual_v2', voice_settings: w === 'Narrador' ? { stability: .55, similarity_boost: .8, style: .3, speed: .92 } : { stability: .38, similarity_boost: .8, style: .5, speed: .98 } }) });
  if (!r.ok) { console.log(w, r.status, (await r.text()).slice(0, 200)); if (r.status === 401) break; continue; } fs.writeFileSync(new URL(k + '.mp3', dir), Buffer.from(await r.arrayBuffer())); n += t.length; }
console.log('grabados', n, 'caracteres');
