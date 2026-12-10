import { fichaPfas } from '../data/destacado-nova';
import { piezasPublicadas } from './cola-nova';

export const fichasNova = [
  ...piezasPublicadas.map(({ slug, titulo, categoria, imagen }) => ({
    titulo, categoria, imagen, ficha: '/nova/' + slug,
  })),
  {
    titulo: 'La cáscara que cede',
    categoria: 'Biomecánica',
    imagen: '/nova/emu/portada.webp',
    ficha: '/nova/la-cascara-que-cede',
  },
  fichaPfas,
];
