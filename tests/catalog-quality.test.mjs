import test from 'node:test';
import assert from 'node:assert/strict';
import {languageHint,invalidTranslation,pendingTranslation} from '../scripts/catalog-language.mjs';
test('idioma: fuentes mixtas, NASA y títulos ya traducidos',()=>{
  assert.equal(languageHint('El estudio de las estrellas','NASA APOD'),'es');
  assert.equal(languageHint('The study of stars','CNIC'),'en');
  assert.equal(languageHint('M51: The Whirlpool Galaxy','NASA APOD'),'en');
  assert.equal(pendingTranslation({title:'The study of stars',title_es:'El estudio de las estrellas',source:'NASA APOD'}),false);
  assert.equal(pendingTranslation({title:'The study of stars',title_es:'The study of stars',source:'NASA APOD'}),true);
  assert.equal(pendingTranslation({title:'El estudio de las estrellas',title_es:'El estudio de las estrellas',source:'IAC'}),false);
  assert.equal(invalidTranslation('MYMEMORY WARNING: quota exhausted'),true);
});
import {deduplicarArticulos} from '../src/lib/identidad-articulos.mjs';
test('completar fechas sin sobrescribir traducciones o aceptar otro título',()=>{
 const old={title:'The study of stars',title_es:'El estudio de las estrellas',url:'https://example.org/stars',date:'',published:''};
 const incoming={...old,title_es:old.title,date:'2026-01-02',published:'2026-01-02T00:00:00.000Z',date_source:'https://example.org/metadata'};
 const [a]=deduplicarArticulos([old,incoming]); assert.equal(a.date,incoming.date);assert.equal(a.title_es,old.title_es);assert.equal(a.date_source,incoming.date_source);
 const [b]=deduplicarArticulos([old,{...incoming,title:'Another article'}]);assert.equal(b.date,'');assert.equal(b.title_es,old.title_es);
 const [c]=deduplicarArticulos([{...old,date:'2025-01-01',published:'2025-01-01T00:00:00Z'},incoming]);assert.equal(c.date,'2025-01-01');
});

test('las revistas incorporadas reconocen títulos ingleses breves sin alterar los ya traducidos',()=>{
 for(const source of ['Nature Physics','PLOS Biology','Science Advances','Scientific Reports','Physical Review Letters','Journal of the American Chemical Society','Environmental Science & Technology','Current Biology']) {
  assert.equal(pendingTranslation({title:'Quantum coherence',title_es:'Quantum coherence',source}),true);
  assert.equal(pendingTranslation({title:'Quantum coherence',title_es:'Coherencia cuántica',source}),false);
 }
});
