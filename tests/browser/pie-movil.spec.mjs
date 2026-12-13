import { test, expect } from '@playwright/test';

for (const width of [360, 390, 430]) {
  test(`pie móvil a ${width}px: correo separado, enlaces compactos y controles pulsables`, async ({ page, context }) => {
    await context.route('**/*', route => new URL(route.request().url()).hostname === '127.0.0.1'
      ? route.continue() : route.abort());
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    const result = await page.locator('#pie-web').evaluate(footer => {
      const contact = footer.querySelector('[data-footer-contacto]').getBoundingClientRect();
      const links = footer.querySelector('[data-footer-enlaces]').getBoundingClientRect();
      const email = footer.querySelector('a[href^="mailto:"]').getBoundingClientRect();
      const bounds = footer.getBoundingClientRect();
      return {
        separate: contact.bottom <= links.top,
        contained: email.left >= bounds.left && email.right <= bounds.right,
        height: bounds.height,
        columns: getComputedStyle(footer.querySelector('[data-footer-enlaces] ul')).gridTemplateColumns.split(' ').length,
        protected: footer.classList.contains('google-anno-skip'),
      };
    });
    expect(result.separate).toBe(true);
    expect(result.contained).toBe(true);
    expect(result.columns).toBe(2);
    expect(result.height).toBeLessThan(1000);
    expect(result.protected).toBe(true);
    const button = page.getByRole('button', { name: 'Privacidad y publicidad', exact: true });
    const box = await button.boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
    console.log(JSON.stringify({ width, footerHeight: result.height }));
  });
}
