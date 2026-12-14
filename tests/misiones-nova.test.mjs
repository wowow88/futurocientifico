import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { completada, validarMision } from '../src/lib/misiones-nova.mjs';
const misiones = JSON.parse(readFileSync(new URL('../src/data/misiones-nova.json', import.meta.url)));
const banco = JSON.parse(readFileSync(new URL('./fixtures/nova-origen-misiones.json', import.meta.url))).preguntas;
test('la insignia necesita lectura, actividad y reto; valores falsos o manipulados no bastan', () => {
  for (let bits=0; bits<8; bits++) assert.equal(completada({lectura:!!(bits&1),actividad:!!(bits&2),reto:!!(bits&4)}), bits===7);
  assert.equal(completada({lectura:'true',actividad:true,reto:true}),false);
});
test('las misiones tienen tres preguntas fieles al banco original y recursos locales presentes', () => {
  assert.equal(new Set(misiones.map(m=>m.id)).size,misiones.length);
  for(const m of misiones){
    validarMision(m);
    assert(existsSync(new URL('../public'+m.imagen,import.meta.url)));
    for(const q of m.preguntas){
      const original=banco.find(p=>p.id===q.id);
      assert(original);
      assert.equal(q.opciones[q.correcta],original.opciones[original.correcta]);
      assert.equal(q.fuente,original.fuente);
      assert.equal(q.explicacion,original.explicacion);
    }
  }
});
