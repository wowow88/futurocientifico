import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { miniatura, anchosMiniatura } from '../src/lib/miniaturas.mjs';

const output = 'public/miniaturas';
await fs.rm(output, { recursive: true, force: true });
await fs.mkdir(output, { recursive: true });
const files = (await fs.readdir('public/nova', { recursive: true })).filter(file => file.endsWith('.webp'));
let originales = 0;
let tarjetas = 0;
for (const file of files) {
  const source = path.join('public/nova', file);
  const src = '/nova/' + file.split(path.sep).join('/');
  originales += (await fs.stat(source)).size;
  for (const width of anchosMiniatura) {
    const result = await sharp(source).resize({ width, withoutEnlargement: true })
      .webp({ quality: 78, effort: 5 }).toFile('public' + miniatura(src, width));
    if (width === 480) tarjetas += result.size;
  }
}
console.log(`Miniaturas: ${files.length} originales (${(originales / 1e6).toFixed(2)} MB), versiones de tarjeta a 480 px (${(tarjetas / 1e6).toFixed(2)} MB).`);
