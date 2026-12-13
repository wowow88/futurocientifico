type ComandoConsentimiento = { CONSENT_API_READY: () => void };
type GoogleFC = {
  callbackQueue?: { push: (comando: ComandoConsentimiento) => unknown };
  showRevocationMessage?: () => void;
};

const boton = document.querySelector<HTMLButtonElement>('#abrir-publicidad');
const estado = document.querySelector<HTMLElement>('#estado-publicidad');
const pagina = window as Window & { googlefc?: GoogleFC };

if (boton && estado) {
  let esperando = false;
  boton.addEventListener('click', () => {
    if (esperando) return;
    esperando = true;
    boton.setAttribute('aria-busy', 'true');
    estado.textContent = 'Abriendo las opciones de privacidad de Google…';
    let vigente = true;

    const terminar = (mensaje: string) => {
      vigente = false;
      esperando = false;
      boton.removeAttribute('aria-busy');
      estado.textContent = mensaje;
    };
    const noDisponible = 'Las opciones de Google no están disponibles en este momento. Recarga la página y vuelve a intentarlo.';
    const limite = window.setTimeout(() => terminar(noDisponible), 4000);

    pagina.googlefc ??= {};
    pagina.googlefc.callbackQueue ??= [];
    // Google requires messaging calls to run through its readiness queue.
    // Only an explicit click may reopen/reset the advertising consent message.
    try {
      pagina.googlefc.callbackQueue.push({ CONSENT_API_READY: () => {
        if (!vigente) return;
        window.clearTimeout(limite);
        if (typeof pagina.googlefc?.showRevocationMessage !== 'function') {
          terminar(noDisponible);
          return;
        }
        try {
          pagina.googlefc.showRevocationMessage();
          terminar('');
        } catch {
          terminar(noDisponible);
        }
      } });
    } catch {
      window.clearTimeout(limite);
      terminar(noDisponible);
    }
  });
}
