import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const [ficha = '', enlace = ''] = process.argv.slice(2);
const slug = ficha.replace(/^\/nova\//, '').replace(/\/$/, '');

if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
    !existsSync(new URL('../src/pages/nova/' + slug + '.astro', import.meta.url))) {
  console.error('Indica el slug de una ficha NOVA existente.');
  process.exit(1);
}

let url;
try {
  url = new URL(enlace);
} catch {
  console.error('Indica un enlace válido de Instagram.');
  process.exit(1);
}

if (url.protocol !== 'https:' || !['instagram.com', 'www.instagram.com'].includes(url.host) ||
    !/^\/(p|reel)\/[A-Za-z0-9_-]+\/?$/.test(url.pathname)) {
  console.error('Usa un enlace HTTPS de un post o reel de Instagram.');
  process.exit(1);
}

const instagram = 'https://www.instagram.com' + url.pathname.replace(/\/?$/, '/');
const archivo = new URL('../src/data/enlaces-instagram-nova.json', import.meta.url);
const enlaces = JSON.parse(readFileSync(archivo, 'utf8'));
if (Object.entries(enlaces).some(([otraFicha, post]) => otraFicha !== slug && post === instagram)) {
  console.error('Esta publicación de Instagram ya está vinculada a otra ficha.');
  process.exit(1);
}
enlaces[slug] = instagram;
writeFileSync(archivo, JSON.stringify(enlaces, null, 2) + '\n');

const entrada = new URL('/nova/' + slug, 'https://futurocientifico.es');
entrada.search = new URLSearchParams({ utm_source: 'instagram', utm_medium: 'social', utm_campaign: slug }).toString();
console.log(entrada.href);
