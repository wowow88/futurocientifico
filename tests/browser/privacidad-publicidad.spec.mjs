import { test, expect } from '@playwright/test';

test.beforeEach(async ({ context }) => {
  await context.route('**/*', route => new URL(route.request().url()).hostname === '127.0.0.1'
    ? route.continue() : route.abort());
});

test('la opción publicitaria invoca Google solo al pulsarla y conserva la decisión de analítica', async ({ context, page }) => {
  await context.addInitScript(() => {
    localStorage.setItem('fc-analitica', 'no');
    window.llamadasConsentimiento = 0;
    window.googlefc = {
      callbackQueue: { push: comando => comando.CONSENT_API_READY() },
      showRevocationMessage: () => { window.llamadasConsentimiento++; },
    };
  });
  await page.goto('/');
  expect(await page.evaluate(() => window.llamadasConsentimiento)).toBe(0);
  await page.getByRole('button', { name: 'Privacidad y publicidad', exact: true }).click();
  expect(await page.evaluate(() => window.llamadasConsentimiento)).toBe(1);
  expect(await page.evaluate(() => localStorage.getItem('fc-analitica'))).toBe('no');
  await expect(page.locator('#opciones-analitica')).not.toBeVisible();
});

test('si Google no carga, informa del problema sin simular un consentimiento', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Privacidad y publicidad', exact: true }).click();
  await expect(page.locator('#estado-publicidad')).toContainText('no están disponibles', { timeout: 6000 });
  expect(await page.evaluate(() => localStorage.getItem('fc-analitica'))).toBeNull();
});

test('espera a Google cuando el servicio termina de cargar después del clic', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Privacidad y publicidad', exact: true }).click();
  await page.evaluate(() => {
    window.llamadasConsentimiento = 0;
    window.googlefc.showRevocationMessage = () => { window.llamadasConsentimiento++; };
    for (const comando of window.googlefc.callbackQueue) comando.CONSENT_API_READY();
  });
  expect(await page.evaluate(() => window.llamadasConsentimiento)).toBe(1);
  await expect(page.locator('#abrir-publicidad')).not.toHaveAttribute('aria-busy');
});
