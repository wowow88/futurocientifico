export function completada({ lectura, actividad, reto }) { return lectura === true && actividad === true && reto === true; }
export function validarMision(m) {
  if (!/^[a-z0-9-]+$/.test(m.id) || !Number.isInteger(m.version) || !m.titulo || !m.insignia || !m.ficha.startsWith('/nova/')) throw new Error('Misión incompleta');
  if (m.preguntas.length !== 3 || !m.actividad.pasos.length) throw new Error('Faltan actividad o preguntas');
  for (const q of m.preguntas) if (q.opciones.length !== 4 || new Set(q.opciones).size !== 4 || !Number.isInteger(q.correcta) || !q.opciones[q.correcta] || !q.explicacion || q.ficha !== m.ficha || !q.fuente.startsWith('https://')) throw new Error('Pregunta inválida');
  return m;
}
