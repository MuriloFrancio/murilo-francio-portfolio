/* global document, getComputedStyle, window */
import AxeBuilder from '@axe-core/playwright';
import { test, expect, openProjects } from './fixtures.js';

const screenSizes = [
  { width: 1920, height: 1080 },
  { width: 1366, height: 768 },
  { width: 3440, height: 1440 },
  { width: 390, height: 844, mobile: true },
  { width: 360, height: 800, mobile: true },
];

async function verifyHorizontalFit(page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, 'A página não deve exigir rolagem horizontal').toBeLessThanOrEqual(1);
}

for (const { width, height, mobile = false } of screenSizes) {
  const size = `${width}x${height}`;
  test.describe(size, () => {
    test.use({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile });

    test('mantém o layout da home, carrossel e estudo de caso', async ({ page }, testInfo) => {
      async function capture(scene) {
        await page.screenshot({ path: testInfo.outputPath(`${size}-${scene}.png`), animations: 'disabled' });
      }

      await page.goto('./');
      await expect(page.getByRole('heading', { level: 1, name: 'Murilo Francio' })).toBeInViewport();
      await page.evaluate(() => document.fonts.ready);
      await verifyHorizontalFit(page);
      await capture('inicio');

      const projects = await openProjects(page);
      const first = projects.getByRole('link', { name: 'Ler estudo de caso de Cloud Telescope' });
      await projects.evaluate((panel) => {
        const style = getComputedStyle(panel);
        const sticky = style.position === 'sticky';
        const target = sticky ? panel.closest('.project-carousel-track') : panel;
        const top = sticky ? parseFloat(style.top) : document.querySelector('.site-header').offsetHeight + 12;
        window.scrollTo({ top: Math.ceil(window.scrollY + target.getBoundingClientRect().top - top), behavior: 'instant' });
      });
      await expect(first).toBeInViewport({ ratio: 0.8 });
      await verifyHorizontalFit(page);
      await capture('projetos');

      await first.click();
      await expect(page.getByRole('heading', { level: 1, name: 'Cloud Telescope' })).toBeInViewport();
      await verifyHorizontalFit(page);
      await capture('estudo');
    });
  });
}

test('a home e o estudo de caso passam na análise automatizada de acessibilidade', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1, name: 'Murilo Francio' })).toBeVisible();
  const rules = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
  const home = await new AxeBuilder({ page }).withTags(rules).analyze();
  expect(home.violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })) }))).toEqual([]);

  await page.goto('./#/projeto/cloud-telescope');
  await expect(page.getByRole('heading', { level: 1, name: 'Cloud Telescope' })).toBeVisible();
  const study = await new AxeBuilder({ page }).withTags(rules).analyze();
  expect(study.violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })) }))).toEqual([]);
});
