/* global getComputedStyle */
import { test as base, expect } from '@playwright/test';

export const devUrl = 'http://127.0.0.1:4174/';
export const draftKey = 'murilo-portfolio-v02-local-draft';
export const profileKey = 'murilo-portfolio-v03-profile';
export { expect };

export const test = base.extend({
  page: async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('response', (response) => {
      if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
    });
    await use(page);
    expect(errors, 'Erros JavaScript, no console ou no carregamento de recursos').toEqual([]);
  },
});

export async function openProjects(page) {
  const nav = page.getByRole('navigation', { name: 'Navegação principal' });
  const projectLink = nav.getByRole('link', { name: 'Projetos', exact: true });
  if (!await projectLink.isVisible()) {
    await page.getByRole('button', { name: /menu|navegação/i }).click();
  }
  await projectLink.click();
  await expect(page).toHaveURL(/#projetos$/);
  await expect(page.getByRole('heading', { name: 'Projetos', exact: true })).toBeVisible();
  await expect.poll(() => page.locator('#projetos').evaluate((section) => {
    return Math.abs(section.getBoundingClientRect().top - parseFloat(getComputedStyle(section).scrollMarginTop));
  })).toBeLessThan(3);
  return page.getByRole('region', { name: 'Projetos publicados' });
}
