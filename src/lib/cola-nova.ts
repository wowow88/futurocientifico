import datos from '../data/cola-nova.json';

interface Pieza {
  slug: string;
  titulo: string;
  categoria: string;
  resumen: string;
  parrafos: string[];
  fuente: string;
  fuentes?: { texto: string; url: string }[];
  video?: string;
  divulgacion?: boolean;
  imagen: string;
  laminas: { src: string; alt: string; ancho: number; alto: number }[];
  instagram?: { url: string; fecha: string; reel?: string };
}

export const piezasPublicadas = (datos as Pieza[])
  .filter(pieza => pieza.instagram?.url)
  .sort((a, b) => b.instagram!.fecha.localeCompare(a.instagram!.fecha));
