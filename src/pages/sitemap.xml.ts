import { fichasNova } from '../lib/fichas-nova';
import { misiones } from '../lib/misiones';
import { retos } from '../lib/retos-nova';

export function GET() {
  const site = 'https://futurocientifico.es';
  const excluded = new Set(['/abrir-archivo', '/share-target', '/seguridad']);
  const pages = Object.keys(import.meta.glob('./**/*.astro'))
    .filter(path => !path.includes('['))
    .map(path => path.replace(/^\.\//, '/').replace(/\.astro$/, '').replace(/\/index$/, '') || '/')
    .filter(path => !excluded.has(path));
  const paths = new Set([
    ...pages,
    ...fichasNova.map(pieza => pieza.ficha),
    ...misiones.map(mision => '/misiones-nova/' + mision.id),
    ...retos.map(reto => '/reto-nova/' + reto.id),
  ]);
  const urls = [...paths].sort().map(path => `<url><loc>${new URL(path, site).href}</loc></url>`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
