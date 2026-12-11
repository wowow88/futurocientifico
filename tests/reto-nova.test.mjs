import test from 'node:test';
import assert from 'node:assert/strict';
import { puntosRespuesta, validarReto } from '../src/lib/reto-nova.mjs';
import { readFileSync } from 'node:fs';
const reto = JSON.parse(readFileSync(new URL('../src/data/retos/2026-12-11.json', import.meta.url)));
test('la rapidez suma, pero solo con acierto dentro del plazo', () => {
  assert.equal(puntosRespuesta(true, 20000), 1000);
  assert.equal(puntosRespuesta(true, 10000), 850);
  assert.equal(puntosRespuesta(true, 1), 700);
  assert.equal(puntosRespuesta(true, 0), 0);
  assert.equal(puntosRespuesta(true, -10), 0);
  assert.equal(puntosRespuesta(false, 20000), 0);
  assert.equal(puntosRespuesta(true, 99999), 1000);
});
test('el modo sin tiempo no añade bonificación de velocidad', () => {
  assert.equal(puntosRespuesta(true, -10000, 20000, true), 700);
  assert.equal(puntosRespuesta(false, 20000, 20000, true), 0);
});
test('edición válida y rechazo de banco incompleto o ambiguo', () => {
  assert.equal(validarReto(reto), reto);
  assert.throws(() => validarReto({ ...reto, preguntas: reto.preguntas.slice(1) }));
  const copia = structuredClone(reto); copia.preguntas[0].opciones[1] = copia.preguntas[0].opciones[0];
  assert.throws(() => validarReto(copia));
});
