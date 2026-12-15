import { test } from 'node:test';
import assert from 'node:assert/strict';
import { limpiarUrl, deduplicarArticulos, identidadArticulo, urlPublicacionAmbigua } from '../src/lib/identidad-articulos.mjs';

test('la limpieza conserva parámetros que identifican artículos y elimina seguimiento', () => {
  assert.equal(limpiarUrl('https://example.org/view?id=42&utm_source=instagram#top'), 'https://example.org/view?id=42');
  assert.notEqual(limpiarUrl('https://example.org/view?id=42'), limpiarUrl('https://example.org/view?id=43'));
});
test('un DOI bajo dos dominios se agrupa conservando procedencia y traducción', () => {
  const items = deduplicarArticulos([
    { title: 'Study', url: 'https://www.science.org/doi/abs/10.1126/science.example' },
    { title: 'Study', title_es: 'Estudio', url: 'https://spj.science.org/doi/full/10.1126/science.example' },
  ]);
  assert.equal(items.length, 1);
  assert.equal(items[0].title_es, 'Estudio');
  assert.equal(items[0].source_urls.length, 2);
});
test('títulos iguales con DOI o identificadores distintos siguen siendo publicaciones distintas', () => {
  assert.equal(deduplicarArticulos([
    { title: 'New Products', url: 'https://science.org/doi/10.1126/one' },
    { title: 'New Products', url: 'https://science.org/doi/10.1126/two' },
    { title: 'New Products', url: 'https://example.org/view?id=1' },
    { title: 'New Products', url: 'https://example.org/view?id=2' },
  ]).length, 4);
});

test('una cuota agotada no sustituye títulos; se recuperan las traducciones anteriores', async () => {
  const fs = await import('node:fs');
  const os = await import('node:os');
  const path = await import('node:path');
  const { spawnSync } = await import('node:child_process');
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'fc-traducciones-'));
  try {
    const input = path.join(directory, 'input.json');
    const previous = path.join(directory, 'previous.json');
    const output = path.join(directory, 'output.json');
    const restored = { title: 'The first study', source: 'Nature', url: 'https://example.org/1' };
    const pending = { title: 'The second study', source: 'Nature', url: 'https://example.org/2' };
    fs.writeFileSync(input, JSON.stringify([restored, pending]));
    fs.writeFileSync(previous, JSON.stringify([{ ...restored, title_es: 'El primer estudio' }]));
    const result = spawnSync(process.execPath, ['--input-type=module', '-e', `
      globalThis.fetch = async () => ({ ok: true, json: async () => ({ responseStatus: 429,
        responseData: { translatedText: 'MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS' } }) });
      await import('./scripts/ensure-title-es-free.mjs');
    `], { encoding: 'utf8', env: { ...process.env, ARTICLES_IN: input, ARTICLES_OUT: output,
      ARTICLES_PREVIOUS: previous, TITLES_PER_RUN: '1', SLEEP_MS: '0', LIBRE_ENDPOINT: '' } });
    assert.equal(result.status, 0, result.stderr);
    const saved = JSON.parse(fs.readFileSync(output, 'utf8'));
    assert.equal(saved[0].title_es, 'El primer estudio');
    assert.equal(saved[1].title, pending.title);
    assert.equal(saved[1].title_es, '');
  } finally { fs.rmSync(directory, { recursive: true, force: true }); }
});

test('una ventana RSS corta no borra el histórico ni su traducción', async () => {
  const fs = await import('node:fs');
  const os = await import('node:os');
  const path = await import('node:path');
  const { spawnSync } = await import('node:child_process');
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'fc-historico-'));
  try {
    const input = path.join(directory, 'input.json');
    const previous = path.join(directory, 'previous.json');
    const output = path.join(directory, 'output.json');
    const first = { title: 'The first study', title_es: 'El primer estudio', source: 'Nature', url: 'https://example.org/view?id=1', date: '2026-12-01' };
    const second = { title: 'The second study', title_es: 'El segundo estudio', source: 'Nature', url: 'https://example.org/view?id=2', date: '2026-12-02' };
    fs.writeFileSync(previous, JSON.stringify([first, second]));
    fs.writeFileSync(input, JSON.stringify([{ ...second, title_es: '' }]));
    const result = spawnSync(process.execPath, ['scripts/enrich-articles.js'], {
      encoding: 'utf8', env: { ...process.env, ARTICLES_IN: input, ARTICLES_OUT: output, ARTICLES_PREVIOUS: previous },
    });
    assert.equal(result.status, 0, result.stderr);
    const saved = JSON.parse(fs.readFileSync(output, 'utf8'));
    assert.equal(saved.length, 2);
    assert.equal(saved.find(item => item.url.endsWith('id=2')).title_es, 'El segundo estudio');
    assert.equal(saved.find(item => item.url.endsWith('id=1')).title_es, 'El primer estudio');
    const automatic = spawnSync(process.execPath, ['scripts/enrich-articles.js'], {
      encoding: 'utf8', env: { ...process.env, ARTICLES_IN: input, ARTICLES_OUT: output, ARTICLES_PREVIOUS: '' },
    });
    assert.equal(automatic.status, 0, automatic.stderr);
    assert.equal(JSON.parse(fs.readFileSync(output, 'utf8')).length, 2);

  } finally { fs.rmSync(directory, { recursive: true, force: true }); }
});

test('PLOS conserva id y distingue dos DOI; URL genérica se rechaza', () => {
  const x = 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0364600&utm_source=rss';
  const y = 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0364541';
  assert.match(limpiarUrl(x), /id=/);
  assert.notEqual(identidadArticulo({url:x}), identidadArticulo({url:y}));
  assert.equal(identidadArticulo({url:x}), identidadArticulo({url:'https://doi.org/10.1371/journal.pone.0364600'}));
  assert.equal(urlPublicacionAmbigua('https://journals.plos.org/plosone/article'), true);
  assert.equal(limpiarUrl('https://journals.plos.org/plosone/article'), '');
});
test('un conflicto de título original no cruza traducción, fecha ni procedencia', () => {
  const old = {title:'Study A',title_es:'Estudio A',url:'https://example.org/article/1',date:'2025-08-15'};
  const incoming = {title:'Study B',title_es:'Estudio B',url:old.url,date:'2026-12-14'};
  const [saved] = deduplicarArticulos([old,incoming]);
  assert.equal(saved.title,old.title);
  assert.equal(saved.title_es,old.title_es);
  assert.equal(saved.date,old.date);
  assert.deepEqual(saved.title_conflicts,[incoming]);
});
