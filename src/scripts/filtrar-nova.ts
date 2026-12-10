const catalogo = document.querySelector('#contenido-nova');
const filtros = catalogo?.querySelector<HTMLFormElement>('[data-filtros-nova]');
const estado = catalogo?.querySelector('[data-estado-nova]');

if (catalogo && filtros && estado) {
  const normalizar = (texto: string) => texto.toLocaleLowerCase('es')
    .normalize('NFD').replace(/\p{Diacritic}/gu, '');

  const tarjetas = Array.from(catalogo.querySelectorAll<HTMLElement>('[data-pieza-nova]'), tarjeta => ({
    tarjeta,
    texto: normalizar((tarjeta.dataset.titulo || '') + ' ' + (tarjeta.dataset.tema || '')),
    tema: tarjeta.dataset.tema || '',
    formatos: (tarjeta.dataset.formatos || '').split(' '),
  }));

  const actualizar = () => {
    const campos = new FormData(filtros);
    const palabras = normalizar(String(campos.get('texto') || '')).trim().split(/\s+/).filter(Boolean);
    const tema = String(campos.get('tema') || '');
    const formato = String(campos.get('formato') || '');
    let visibles = 0;

    for (const pieza of tarjetas) {
      const coincide = (!tema || pieza.tema === tema) && (!formato || pieza.formatos.includes(formato)) &&
        palabras.every(palabra => pieza.texto.includes(palabra));
      pieza.tarjeta.hidden = !coincide;
      if (coincide) visibles++;
    }

    estado.textContent = visibles === 0 ? 'No hay piezas que coincidan con los filtros.'
      : visibles === 1 ? '1 pieza' : visibles + ' piezas';
  };

  filtros.addEventListener('input', actualizar);
  filtros.addEventListener('change', actualizar);
  filtros.addEventListener('submit', evento => {
    evento.preventDefault();
    actualizar();
  });
  filtros.addEventListener('reset', () => requestAnimationFrame(actualizar));
  filtros.hidden = false;
  actualizar();
}
