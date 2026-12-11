import { validarReto } from './reto-nova.mjs';
export interface PreguntaReto { id: string; pregunta: string; opciones: string[]; correcta: number; explicacion: string; ficha: string; fuente: string; }
export interface Reto { id: string; titulo: string; fecha: string; descripcion: string; preguntas: PreguntaReto[]; }
const archivos = import.meta.glob<{ default: Reto }>('../data/retos/*.json', { eager: true });
export const retos: Reto[] = Object.values(archivos).map(m => validarReto(m.default)).sort((a, b) => b.fecha.localeCompare(a.fecha));
if (!retos.length) throw new Error('Falta el reto inicial');
export const retoActual = retos[0];
