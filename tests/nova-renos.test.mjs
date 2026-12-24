import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const piezas = JSON.parse(readFileSync(new URL('../src/data/cola-nova.json', import.meta.url)));
test('especial Nochebuena de los renos tiene tres láminas, vídeo y seis fuentes', () => {
  const coincidencias = piezas.filter(pieza => pieza.slug === 'renos-superpoder-visual');
  assert.equal(coincidencias.length, 1);
  const pieza = coincidencias[0];
  assert.equal(pieza.instagram.url, 'https://www.instagram.com/p/DhVL6Jck_sT/');
  assert.equal(pieza.instagram.reel, 'https://www.instagram.com/reel/DhVMUTWTBy1/');
  assert.equal(pieza.instagram.fecha, '2026-12-24');
  assert.equal(pieza.laminas.length, 3);
  assert.equal(new Set(pieza.fuentes.map(fuente => fuente.url)).size, 6);
  assert(pieza.fuentes.every(fuente => fuente.url.startsWith('https://doi.org/')));
  assert(pieza.fuentes.some(fuente => fuente.url === pieza.fuente));
  for (const lamina of pieza.laminas) {
    assert.equal(lamina.ancho, 1122);
    assert.equal(lamina.alto, 1402);
    assert(lamina.alt.trim());
  }
  for (const recurso of [pieza.imagen, pieza.video, ...pieza.laminas.map(lamina => lamina.src)]) {
    assert(existsSync(new URL('../public' + recurso, import.meta.url)), recurso);
  }
  assert(pieza.parrafos.some(parrafo => parrafo.includes('pruebas de comportamiento')));
});
