import { createHash } from 'node:crypto';

export const anchosMiniatura = [160, 480];
export function miniatura(src, ancho = 480) {
  if (!src.startsWith('/nova/') || !src.endsWith('.webp')) return src;
  if (!anchosMiniatura.includes(ancho)) throw new Error('Ancho de miniatura no previsto');
  const id = createHash('sha256').update(src).digest('hex').slice(0, 12);
  return `/miniaturas/nova-${id}-${ancho}.webp`;
}
