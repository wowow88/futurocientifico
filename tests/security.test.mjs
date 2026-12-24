import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
test('Escudo: CSP base aplicada y política de scripts de observación',()=>{
  const headers = JSON.parse(read('vercel.json')).headers.find(x => x.source === '/(.*)').headers;
  const enforced = headers.find(x=>x.key==='Content-Security-Policy').value;
  assert.match(enforced,/object-src 'none'/);
  assert.match(enforced,/frame-ancestors 'none'/);
  assert.match(enforced,/base-uri 'self'/);
  assert.ok(headers.find(x=>x.key==='Content-Security-Policy-Report-Only')?.value.includes('script-src'));
});
test('Escudo: JSON-LD no interpola un cierre de script sin escapar',()=>{
  assert.ok(read('src/components/Seo.astro').includes("JSON.stringify(jsonLd).replace(/</g, '\\\\u003c')"));
});
test('Escudo: dependencia crítica migrada y producción estática',()=>{
  const pkg=JSON.parse(read('package.json'));
  assert.ok(Number(pkg.dependencies.astro.split('.')[0]) >= 7);
  assert.match(read('astro.config.mjs'),/output:\s*'static'/);
  assert.match(read('astro.config.mjs'),/host:\s*'127.0.0.1'/);
});
