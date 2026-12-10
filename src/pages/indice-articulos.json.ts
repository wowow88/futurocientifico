import { publicaciones } from '../lib/articulos';

export function GET() {
  return new Response(JSON.stringify(publicaciones.map(({ titulo, original, fuente, fecha, enlace }) =>
    [titulo, original === titulo ? '' : original, fuente, fecha, enlace])), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
