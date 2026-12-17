// node build.js  ->  un solo archivo almendron.html que se abre con doble clic
const es = require('esbuild'), fs = require('fs'), zlib = require('zlib'), path = require('path');
const voces = fs.existsSync(path.join(__dirname, 'audio')) ? fs.readdirSync(path.join(__dirname, 'audio')).filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4)).join(' ') : '';
const r = es.buildSync({ define: { __VOCES__: JSON.stringify(voces) }, entryPoints: [path.join(__dirname, 'src/main.js')], bundle: true, minify: true, write: false, format: 'iife', target: 'es2020', charset: 'utf8' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = fs.readFileSync(path.join(__dirname, 'src/page.html'), 'utf8').replace('/*JS*/', () => js);
for (const f of ['index.html', 'almendron.html']) fs.writeFileSync(path.join(__dirname, f), html); // index.html es la que publica GitHub Pages
console.log('KB', (html.length / 1024).toFixed(0), 'comprimido', (zlib.brotliCompressSync(html).length / 1024).toFixed(0));
