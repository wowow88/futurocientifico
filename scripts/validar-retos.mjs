import { readdir, readFile, access } from 'node:fs/promises';
import { validarReto } from '../src/lib/reto-nova.mjs';
const cola = JSON.parse(await readFile('src/data/cola-nova.json', 'utf8'));
for (const file of await readdir('src/data/retos')) {
  if (!file.endsWith('.json')) continue;
  const reto = validarReto(JSON.parse(await readFile('src/data/retos/' + file, 'utf8')));
  if (file !== reto.id + '.json') throw new Error('Nombre y edición no coinciden');
  for (const p of reto.preguntas) {
    const dinamica = cola.some(f => '/nova/' + f.slug === p.ficha && f.aprobada && f.instagram?.url && f.fuente === p.fuente);
    if (!dinamica) {
      await access('src/pages' + p.ficha + '.astro');
      const ficha = await readFile('src/pages' + p.ficha + '.astro', 'utf8');
      if (!ficha.includes(p.fuente)) throw new Error('La fuente no coincide con la ficha: ' + p.id);
    }
  }
  console.log('OK: ' + reto.id + ', diez preguntas con ficha publicada y fuente coincidente.');
}
