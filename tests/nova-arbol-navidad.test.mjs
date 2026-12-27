import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import sharp from 'sharp';

const piezas = JSON.parse(readFileSync(new URL('../src/data/cola-nova.json', import.meta.url)));
test('especial de Navidad: tres láminas, vídeo, ambos enlaces y estudio original', async () => {
  const entradas = piezas.filter(pieza => pieza.slug === 'arbol-navidad-quimica');
  assert.equal(entradas.length, 1);
  const pieza = entradas[0];
  assert.equal(pieza.instagram.url, 'https://www.instagram.com/p/DhX3gtTDU4T/');
  assert.equal(pieza.instagram.reel, 'https://www.instagram.com/reel/DhX5D-jNhbf/');
  assert.equal(pieza.instagram.fecha, '2026-12-25');
  assert.equal(pieza.fuente, 'https://doi.org/10.1016/j.indenv.2023.100002');
  assert(pieza.fuentes.some(fuente => fuente.url === pieza.fuente));
  assert.equal(pieza.laminas.length, 3);
  assert.equal(new Set(pieza.laminas.map(l => l.src)).size, 3);
  for (const lamina of pieza.laminas) {
    assert.equal(lamina.ancho, 1122);
    assert.equal(lamina.alto, 1402);
    assert(lamina.alt.trim());
    const archivo = new URL('../public' + lamina.src, import.meta.url);
    assert(existsSync(archivo), lamina.src);
    const metadata = await sharp(readFileSync(archivo)).metadata();
    assert.equal(metadata.width, 1122);
    assert.equal(metadata.height, 1402);
    assert.equal(metadata.format, 'webp');
  }
  assert.equal(pieza.imagen, pieza.laminas[0].src);
  const video = new URL('../public' + pieza.video, import.meta.url);
  assert(existsSync(video));
  assert.equal(readFileSync(video).subarray(4,8).toString(), 'ftyp');
  const texto = pieza.parrafos.join(' ');
  assert(texto.includes('12,4 mg/h'));
  assert(texto.includes('1 mg/h'));
  assert(texto.includes('único árbol'));
  assert(texto.includes('Tampoco se midió la intensidad del aroma'));
});
