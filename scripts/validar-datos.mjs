import fs from 'node:fs';
import assert from 'node:assert/strict';
import { identidadArticulo, limpiarUrl, urlPublicacionAmbigua } from '../src/lib/identidad-articulos.mjs';
const items = JSON.parse(fs.readFileSync(process.env.ARTICLES_OUT || 'public/articles_enriched.json', 'utf8'));
assert.ok(Array.isArray(items) && items.length, 'El catálogo no puede estar vacío');
const seen = new Set();
for (const item of items) {
  assert.ok(typeof item.title === 'string' && item.title.trim(), 'Título vacío');
  assert.ok(!urlPublicacionAmbigua(item.url), 'URL de publicación ambigua: ' + item.title);
  assert.ok(limpiarUrl(item.url), 'URL inválida: ' + item.title);
  assert.ok(typeof item.source === 'string' && item.source, 'Fuente vacía: ' + item.title);
  assert.ok(!item.date || (/^\d{4}-\d{2}-\d{2}$/.test(item.date) && Number.isFinite(Date.parse(item.date))), 'Fecha inválida: ' + item.title);
  const key = identidadArticulo(item);
  assert.ok(!seen.has(key), 'Publicación repetida por DOI/URL: ' + item.title);
  seen.add(key);
  if (item.title_es && /MYMEMORY WARNING|QUOTA FINISHED|TOO MANY REQUESTS|QUERY LENGTH LIMIT/i.test(item.title_es)) {
    throw new Error('Respuesta técnica del traductor en title_es: ' + item.title);
  }
}
console.log(`OK: ${items.length} registros, sin DOI/URL repetidos ni respuestas de cuota; ${items.filter(item => !item.date).length} sin fecha en la fuente.`);
