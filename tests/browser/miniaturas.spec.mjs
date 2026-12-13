import { test, expect } from '@playwright/test';

test('las tarjetas descargan miniaturas y los originales siguen disponibles', async ({ page, context }) => {
  await context.route('**/*', route => new URL(route.request().url()).hostname === '127.0.0.1'
    ? route.continue() : route.abort());
  await page.goto('/nova');
  const card = page.locator('[data-pieza-nova]').filter({ hasText: '¿Por qué hay tantas alergias ahora?' });
  const src = await card.locator('img').getAttribute('src');
  expect(src).toMatch(/^\/miniaturas\//);
  const thumbnail = await page.request.get(src);
  const original = await page.request.get('/nova/infografias/alergias.webp');
  expect(thumbnail.ok()).toBe(true);
  expect(original.ok()).toBe(true);
  const small = (await thumbnail.body()).length;
  const large = (await original.body()).length;
  expect(small).toBeLessThan(large / 10);
  console.log(JSON.stringify({ card: 'alergias', thumbnailBytes: small, originalBytes: large }));
});
