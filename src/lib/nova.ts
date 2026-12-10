import { piezasPublicadas } from './cola-nova';
import enlaces from '../data/enlaces-instagram-nova.json';

export function enlacesNova(ficha: string) {
  const slug = ficha.split('/').filter(Boolean).at(-1) || '';
  return { slug, instagram: (enlaces as Record<string, string>)[slug] ?? piezasPublicadas.find(pieza => pieza.slug === slug)?.instagram?.url };
}
