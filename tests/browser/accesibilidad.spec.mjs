import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for (const route of ['/', '/nova', '/recursos', '/revistas', '/reto-nova', '/misiones-nova/quimica-del-agua', '/formacion', '/contacto']) {
  test(`accesibilidad: ${route}`, async ({ page, context }) => {
    await context.route('**/*', request => new URL(request.request().url()).hostname === '127.0.0.1'
      ? request.continue() : request.abort());
    await page.goto(route);
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    const failures = result.violations.map(rule => ({
      rule: rule.id, impact: rule.impact,
      nodes: rule.nodes.slice(0, 8).map(node => ({ target: node.target, reason: node.failureSummary })),
    }));
    console.log(JSON.stringify({ route, failures }));
    expect(failures).toEqual([]);
  });
}
