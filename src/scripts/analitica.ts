const idMedicion = 'G-CB9XQMQ9WY';
const clave = 'fc-analitica';
const dialogo = document.querySelector<HTMLDialogElement>('#opciones-analitica');
const boton = document.querySelector('#abrir-analitica');
const analitica = window as Window & {
  dataLayer?: IArguments[];
  gtag?: (...args: unknown[]) => void;
};

if (dialogo && boton) {
  const opcionesGoogle = window as unknown as Record<string, unknown>;
  const claveDesactivacion = 'ga-disable-' + idMedicion;

  function activar() {
    opcionesGoogle[claveDesactivacion] = false;
    if (analitica.gtag) {
      analitica.gtag('consent', 'update', { analytics_storage: 'granted' });
      return;
    }
    analitica.dataLayer ??= [];
    analitica.gtag = function () {
      analitica.dataLayer!.push(arguments);
    };
    analitica.gtag('js', new Date());
    analitica.gtag('config', idMedicion);
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + idMedicion;
    document.head.append(script);
  }

  let preferencia = '';
  try {
    preferencia = localStorage.getItem(clave) || '';
  } catch {
    // La preferencia puede quedar limitada a esta página.
  }
  if (preferencia === 'si') activar();

  const abrir = () => {
    dialogo.returnValue = '';
    if (!dialogo.open) dialogo.showModal();
  };
  boton.addEventListener('click', abrir);
  if (!preferencia && new URLSearchParams(location.search).get('utm_source') === 'instagram') abrir();

  dialogo.addEventListener('close', () => {
    const decision = dialogo.returnValue;
    if (decision !== 'si' && decision !== 'no') return;
    try {
      localStorage.setItem(clave, decision);
    } catch {
      // Mantener la decisión en memoria durante esta visita.
    }
    preferencia = decision;
    if (decision === 'si') activar();
    else if (analitica.gtag) {
      opcionesGoogle[claveDesactivacion] = true;
      analitica.gtag('consent', 'update', { analytics_storage: 'denied' });
    }
  });
}
