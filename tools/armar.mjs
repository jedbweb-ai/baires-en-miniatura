// Arma index.html (un solo archivo, sin dependencias locales) a partir de src/
// Uso: node tools/armar.mjs
import fs from 'node:fs'; import path from 'node:path';
const S = path.join(import.meta.dirname, '..', 'src'), rd = f => fs.readFileSync(path.join(S, f), 'utf8').replace(/\r\n/g, '\n');
const js = fs.readdirSync(S).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
// los import van primero: el resto se concatena en orden y comparte un mismo ámbito
const code = js.map(f => rd(f)).join('\n'), imp = code.match(/^import .*$/gm).join('\n');
const html = rd('pagina.html').replace('/*CSS*/', () => rd('estilo.css')).replace('/*JS*/', () => imp + '\n' + code.replace(/^import .*$\n/gm, ''));
fs.writeFileSync(path.join(S, '..', 'index.html'), html); console.log('index.html', (html.length/1024).toFixed(0) + ' KB', js.length + ' módulos');
