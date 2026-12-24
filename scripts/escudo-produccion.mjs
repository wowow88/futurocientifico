const base = 'https://futurocientifico.es';
const paths = ['/', '/nova', '/nova/renos-superpoder-visual', '/revistas', '/reto-nova', '/indice-articulos.json', '/sw.js'];
for (const path of paths) {
  const res = await fetch(base + path, { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(20000) });
  if (res.status !== 200) throw new Error(`${path}: HTTP ${res.status}`);
  for (const header of ['strict-transport-security', 'x-content-type-options', 'x-frame-options', 'content-security-policy']) {
    if (!res.headers.has(header)) throw new Error(`${path}: falta ${header}`);
  }
  console.log(`OK ${path}: HTTPS, HTTP 200 y cabeceras de seguridad`);
}
const redirect = await fetch('http://futurocientifico.es/', { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(20000) });
if (![301, 302, 307, 308].includes(redirect.status) || redirect.headers.get('location') !== `${base}/`) throw new Error('Redirección HTTPS incorrecta');
for (const path of ['/.env', '/.git/config']) {
  const res = await fetch(base + path, { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(20000) });
  if (![403, 404].includes(res.status)) throw new Error(`${path}: respuesta inesperada HTTP ${res.status}`);
  console.log(`OK ${path}: no accesible (${res.status})`);
}
