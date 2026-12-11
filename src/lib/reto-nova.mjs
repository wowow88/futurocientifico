export function puntosRespuesta(acierto, restanteMs, duracionMs = 20000, practica = false) {
  if (!acierto || (!practica && restanteMs <= 0)) return 0;
  if (practica) return 700;
  return 700 + Math.floor(300 * Math.max(0, Math.min(1, restanteMs / duracionMs)));
}

export function validarReto(reto) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(reto.id) || reto.fecha !== reto.id || !reto.titulo || !reto.descripcion) throw new Error('Edición incompleta');
  if (!Array.isArray(reto.preguntas) || reto.preguntas.length !== 10) throw new Error('Cada reto necesita diez preguntas');
  const ids = new Set();
  const textos = new Set();
  for (const p of reto.preguntas) {
    if (!p.id || ids.has(p.id) || !p.pregunta || textos.has(p.pregunta)) throw new Error('Pregunta repetida o incompleta');
    ids.add(p.id); textos.add(p.pregunta);
    if (!Array.isArray(p.opciones) || p.opciones.length !== 4 || p.opciones.some(o => typeof o !== 'string' || !o.trim()) || new Set(p.opciones).size !== 4) throw new Error('Opciones inválidas');
    if (!Number.isInteger(p.correcta) || p.correcta < 0 || p.correcta > 3 || !p.explicacion || !/^\/nova\/[a-z0-9-]+$/.test(p.ficha) || !p.fuente?.startsWith('https://')) throw new Error('Respuesta o fuente inválida');
  }
  return reto;
}
