import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const root = path.resolve('dist');
const errors = [];
const files = fs.readdirSync(root, { recursive: true }).filter(file => file.endsWith('.html') && file !== 'google0df51bf196434209.html');
const config = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
const redirects = new Map(config.redirects.filter(item => !item.source.includes('(')).map(item => [item.source, item.destination]));
function exists(url) {
  let pathname = decodeURIComponent(new URL(url, 'https://futurocientifico.es').pathname);
  const visited = new Set();
  while (redirects.has(pathname) && !visited.has(pathname)) {
    visited.add(pathname);
    pathname = redirects.get(pathname);
  }
  return fs.existsSync(path.join(root, pathname, 'index.html')) || fs.statSync(path.join(root, pathname), { throwIfNoEntry: false })?.isFile();
}
for (const file of files) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] || '';
  if ((head.match(/<title>/g) || []).length !== 1) errors.push(file + ': título ausente o duplicado en head');
  for (const required of ['name="description"', 'name="viewport"', 'rel="canonical"']) {
    if (!head.includes(required)) errors.push(file + ': falta ' + required);
  }
  if (/<title>|<meta\b|<link\b[^>]*rel="canonical"/.test(html.slice(html.indexOf('</head>') + 7))) errors.push(file + ': metadatos fuera de head');
  for (const [image] of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\salt(?=\s|=|\/?>)/i.test(image)) errors.push(file + ': imagen sin atributo alt');
  }
  for (const [, ref] of html.matchAll(/(?:href|src)="(\/(?!\/)[^"]*)"/g)) {
    if (!exists(ref.replaceAll('&amp;', '&'))) errors.push(file + ': referencia inexistente ' + ref);
  }
}
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
for (const icon of manifest.icons) if (!exists(icon.src)) errors.push('Icono inexistente: ' + icon.src);
const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
assert.equal(new Set(locations).size, locations.length, 'Sitemap sin URLs duplicadas');
for (const location of locations) if (!exists(location)) errors.push('Sitemap: URL inexistente ' + location);
for (const route of ['/nova', '/nova/pfas-filtrar-no-es-destruir', '/nova/lo-que-una-mosca-deja-en-la-uva', '/recursos/materiales']) {
  if (!locations.includes('https://futurocientifico.es' + route)) errors.push('Falta en sitemap: ' + route);
}
for (const destination of redirects.values()) if (!exists(destination)) errors.push('Redirección sin destino: ' + destination);
const assets = new Map();
for (const file of fs.readdirSync(root, { recursive: true })) {
  if (!/\.(png|webp|mp4)$/i.test(file)) continue;
  const full = path.join(root, file);
  if (!fs.statSync(full).isFile() || fs.statSync(full).size < 50000) continue;
  const hash = createHash('sha256').update(fs.readFileSync(full)).digest('hex');
  if (assets.has(hash)) errors.push('Archivo multimedia idéntico: ' + file + ' y ' + assets.get(hash));
  assets.set(hash, file);
}
assert.deepEqual(errors, [], errors.join('\n'));
console.log(`OK: ${files.length} páginas, ${locations.length} URLs de sitemap, metadatos, iconos, enlaces y redirecciones.`);
