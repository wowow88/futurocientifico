type Articulo = [titulo: string, original: string, fuente: string, fecha: string, enlace: string];

const formulario = document.querySelector<HTMLFormElement>('#filtros-articulos');
const listado = document.querySelector('#articles-block');
const estado = document.querySelector('#estado-articulos');
const mas = document.querySelector<HTMLButtonElement>('#loadMore');
const plantilla = document.querySelector<HTMLTemplateElement>('#plantilla-articulo');

if (formulario && listado && estado && mas && plantilla) {
  const porPagina = listado.childElementCount || 5;
  let indice: Promise<Articulo[]> | undefined;
  let resultados: Articulo[] | undefined;
  let mostrados = porPagina;
  let operacion = 0;

  const normalizar = (texto: string) => texto.toLocaleLowerCase('es')
    .normalize('NFD').replace(/\p{Diacritic}/gu, '');

  const cargar = () => indice ??= fetch('/indice-articulos.json')
    .then(respuesta => {
      if (!respuesta.ok) throw new Error('Índice no disponible');
      return respuesta.json() as Promise<Articulo[]>;
    })
    .catch(error => {
      indice = undefined;
      throw error;
    });

  const mostrar = (items: Articulo[]) => {
    const fragmento = document.createDocumentFragment();
    for (const [titulo, , fuente, fecha, enlace] of items) {
      const tarjeta = plantilla.content.cloneNode(true) as DocumentFragment;
      tarjeta.querySelector('h3')!.textContent = titulo;
      tarjeta.querySelector('p')!.textContent = fecha ? fuente + ' · ' + fecha.split('-').reverse().join('/') : fuente;
      const link = tarjeta.querySelector('a')!;
      if (/^https?:\/\//i.test(enlace)) link.href = enlace;
      fragmento.append(tarjeta);
    }
    listado.replaceChildren(fragmento);
  };

  const actualizar = (items: Articulo[]) => {
    mostrar(items.slice(0, mostrados));
    mas.hidden = mostrados >= items.length;
    estado.textContent = items.length
      ? 'Mostrando ' + Math.min(mostrados, items.length) + ' de ' + items.length + ' publicaciones'
      : 'No hay publicaciones con esos filtros.';
  };

  const filtrar = async () => {
    const id = ++operacion;
    const campos = new FormData(formulario);
    const fuente = String(campos.get('fuente') || '');
    const desde = String(campos.get('desde') || '');
    const hasta = String(campos.get('hasta') || '');
    const palabras = normalizar(String(campos.get('tema') || '')).trim().split(/\s+/).filter(Boolean);
    if (desde && hasta && desde > hasta) {
      estado.textContent = 'La fecha inicial debe ser anterior o igual a la final.';
      return;
    }
    estado.textContent = 'Buscando publicaciones…';
    try {
      const items = await cargar();
      if (id !== operacion) return;
      resultados = items.filter(([titulo, original, origen, fecha]) =>
        (!fuente || origen === fuente) && (!desde || fecha >= desde) &&
        (!hasta || Boolean(fecha && fecha <= hasta)) &&
        palabras.every(palabra => normalizar(titulo + ' ' + original + ' ' + origen).includes(palabra)));
      mostrados = porPagina;
      actualizar(resultados);
    } catch {
      if (id === operacion) estado.textContent = 'No se pudo cargar el archivo. Vuelve a intentarlo.';
    }
  };

  formulario.hidden = false;
  const temaInicial = new URLSearchParams(location.search).get('tema')?.trim();
  if (temaInicial) {
    const campoTema = formulario.elements.namedItem('tema');
    if (campoTema instanceof HTMLInputElement) campoTema.value = temaInicial;
    void filtrar();
  }

  mas.hidden = listado.childElementCount === 0;
  formulario.addEventListener('submit', evento => {
    evento.preventDefault();
    void filtrar();
  });
  formulario.addEventListener('reset', () => requestAnimationFrame(() => void filtrar()));
  mas.addEventListener('click', async () => {
    const id = ++operacion;
    if (!resultados) estado.textContent = 'Cargando publicaciones…';
    try {
      const items = resultados ?? await cargar();
      if (id !== operacion) return;
      resultados = items;
      mostrados += porPagina;
      actualizar(items);
    } catch {
      if (id === operacion) estado.textContent = 'No se pudo cargar el archivo. Vuelve a intentarlo.';
    }
  });
}
