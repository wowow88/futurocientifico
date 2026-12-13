import { test, expect } from '@playwright/test';

test.beforeEach(async ({ context }) => {
  // Local regression tests do not send traffic to advertising/analytics providers.
  await context.route('**/*', route => {
    const host = new URL(route.request().url()).hostname;
    return host === '127.0.0.1' ? route.continue() : route.abort();
  });
});

for (const route of ['/', '/nova', '/recursos', '/revistas', '/reto-nova', '/misiones-nova/quimica-del-agua']) {
  test(`móvil: ${route} sin desbordamiento ni errores de JavaScript`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(route);
    await expect(page.locator('h1')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    expect(errors).toEqual([]);
  });
}

test('el menú móvil abre, cierra y permite navegar', async ({ page }) => {
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Menú', exact: true });
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.locator('#mobile-menu').getByRole('link', { name: 'Recursos', exact: true }).click();
  await expect(page).toHaveURL(/\/recursos$/);
  await page.getByRole('button', { name: 'Menú', exact: true }).click();
  await page.getByRole('button', { name: 'Menú', exact: true }).click();
  await expect(page.locator('#mobile-menu')).toBeHidden();
});

test('el buscador de artículos filtra y carga más sin perder los filtros', async ({ page }) => {
  await page.goto('/revistas');
  await page.locator('#filtros-articulos [name="tema"]').fill('Mars');
  await page.locator('#filtros-articulos').getByRole('button', { name: 'Buscar', exact: true }).click();
  await expect(page.locator('#estado-articulos')).toContainText('Mostrando');
  expect(await page.locator('#articles-block article').count()).toBeGreaterThan(0);
  await expect(page.locator('#articles-block article h3').first()).not.toBeEmpty();
  const before = await page.locator('#articles-block article').count();
  await page.locator('#loadMore').click();
  await expect(page.locator('#articles-block article')).toHaveCount(before + 5);
});

test('el catálogo responde a los filtros de ciencias', async ({ page }) => {
  await page.goto('/recursos');
  await page.locator('[data-filtros] [name="tema"]').fill('zzzzsinresultados');
  await expect(page.locator('#catalogo-ciencias')).toContainText(/No hay|0 recursos/);
});

test('el reto avanza y muestra las explicaciones en modo sin cronómetro', async ({ page }) => {
  await page.goto('/reto-nova');
  await page.locator('#modo-practica').check();
  await page.locator('#empezar-reto').click();
  await expect(page.locator('#opciones-reto button')).toHaveCount(4);
  await page.locator('#opciones-reto button').first().click();
  await expect(page.locator('#respuesta-reto')).toBeVisible();
  await expect(page.locator('#explicacion-reto')).not.toBeEmpty();
  await page.locator('#siguiente-reto').click();
  await expect(page.locator('#avance-reto')).toContainText('2');
});

test('rechazar la analítica no añade Google Analytics y la elección persiste', async ({ page }) => {
  await page.goto('/');
  await page.locator('#abrir-analitica').click();
  await page.getByRole('button', { name: 'Rechazar', exact: true }).click();
  await page.reload();
  expect(await page.locator('script[src*="googletagmanager.com"]').count()).toBe(0);
  expect(await page.evaluate(() => localStorage.getItem('fc-analitica'))).toBe('no');
});

test('el teclado alcanza el contenido y Escape cierra la navegación móvil', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Saltar al contenido', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#contenido')).toBeFocused();
  const toggle = page.getByRole('button', { name: 'Menú', exact: true });
  await toggle.click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#mobile-menu')).toBeHidden();
  await expect(toggle).toBeFocused();
});
