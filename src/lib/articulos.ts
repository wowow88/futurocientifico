import datos from '../../public/articles_enriched.json';
import { deduplicarArticulos } from './identidad-articulos.mjs';

export function urlPublicacion(valor: unknown) {
  if (typeof valor !== 'string') return '';
  try {
    const url = new URL(valor);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
  } catch {
    return '';
  }
}

export const publicaciones = deduplicarArticulos(datos)
  .filter(articulo => articulo.category === 'noticia' && !/^saltar al contenido(?: principal)?$/i.test(articulo.title.trim()))
  .map(articulo => ({
    titulo: articulo.title_es?.trim() || articulo.title || 'Artículo científico',
    original: articulo.title || '',
    fuente: articulo.source || 'Fuente',
    fecha: articulo.date?.slice(0, 10) || '',
    enlace: urlPublicacion('pdf' in articulo ? articulo.pdf : undefined) || urlPublicacion(articulo.url),
  }))
  .filter(articulo => articulo.enlace)
  .sort((a, b) => b.fecha.localeCompare(a.fecha));

export const publicacionesPorPagina = 5;
