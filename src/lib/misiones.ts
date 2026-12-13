import datos from '../data/misiones-nova.json';
import { validarMision } from './misiones-nova.mjs';
export const misiones = datos.map(validarMision) as typeof datos;
