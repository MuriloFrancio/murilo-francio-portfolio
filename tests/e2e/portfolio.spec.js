/* global getComputedStyle, window */
import { readFileSync } from 'node:fs';
import { publishedProjects } from '../../src/data/schema.js';
import { test, expect, draftKey, profileKey, openProjects } from './fixtures.js';

const projectRoute = (slug) => `./#/projeto/${slug}`;
const projectFile = new URL('../../src/data/projects.json', import.meta.url);
const published = publishedProjects(JSON.parse(readFileSync(projectFile, 'utf8')));
const projectTitles = published.map(({ name }) => name);

test('carrega, navega pelo menu e preserva os links profissionais', async ({ page }) => {
  const response = await page.goto('./');
  expect(response.ok()).toBe(true);
  await expect(page).toHaveTitle(/Murilo Francio/);
  await expect(page.getByRole('heading', { level: 1, name: 'Murilo Francio' })).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: /pular|ir para o conteúdo/i })).toBeFocused();

  const navigation = page.getByRole('navigation', { name: 'Navegação principal' });
  await navigation.getByRole('link', { name: 'Contato', exact: true }).click();
  await expect(page).toHaveURL(/#contato$/);
  const contact = page.locator('#contato');
  const github = contact.getByRole('link', { name: /github/i });
  await expect(github).toHaveAttribute('href', 'https://github.com/MuriloFrancio');
  const linkedIn = contact.getByRole('link', { name: /linkedin/i });
  await expect(linkedIn).toHaveAttribute('href', 'https://www.linkedin.com/in/murilo-francio/');
  await expect(linkedIn).toHaveAttribute('rel', /noopener/);
});

test('publica favicon, metadados de compartilhamento e rotas diretas', async ({ page, request }) => {
  await page.goto('./');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Murilo Francio/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /https:\/\/murilofrancio\.github\.io\/murilo-francio-portfolio\/social-card\.png/i);
  for (const asset of ['./favicon.svg', './social-card.png']) expect((await request.get(asset)).ok()).toBe(true);

  for (const { id, name } of published) {
    await page.goto(projectRoute(id));
    await expect(page.getByRole('heading', { level: 1, name, exact: true })).toBeInViewport();
  }
});

test('apresenta todos os cartões por teclado e volta ao fluxo da página', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  const projects = await openProjects(page);
  const stage = projects.getByLabel('Cartões de projetos', { exact: true });
  await stage.focus();
  await stage.press('Home');
  for (const [index, title] of projectTitles.entries()) {
    if (index > 0) await stage.press('ArrowRight');
    await expect(projects.getByRole('status')).toContainText(`${index + 1} de ${projectTitles.length}`);
    await expect(projects.getByRole('link', { name: `Ler estudo de caso de ${title}` })).toBeInViewport({ ratio: 0.8 });
  }

  await expect(projects.getByRole('button', { name: 'Próximo projeto' })).toBeDisabled();
  await page.getByRole('heading', { name: 'Evolução documentada' }).scrollIntoViewIfNeeded();
  await expect(page.getByRole('heading', { name: 'Evolução documentada' })).toBeInViewport();
});

test('a roda percorre os projetos com o painel fixo e libera a seção de evolução', async ({ page }) => {
  await page.goto('./');
  const panel = page.getByRole('region', { name: 'Projetos publicados' });
  const coordinates = await panel.evaluate((element, steps) => {
    const track = element.closest('.project-carousel-track');
    const pinnedAt = parseFloat(getComputedStyle(element).top);
    return {
      pinnedAt,
      start: Math.ceil(window.scrollY + track.getBoundingClientRect().top - pinnedAt),
      step: Math.round((track.offsetHeight - element.offsetHeight) / steps),
    };
  }, projectTitles.length - 0.6);

  expect(coordinates.step).toBeGreaterThan(0);
  await page.evaluate((start) => window.scrollTo({ top: start, behavior: 'instant' }), coordinates.start);
  await page.mouse.move(10, 580);
  const activity = page.getByRole('heading', { name: 'Evolução documentada' });
  for (const [index, title] of projectTitles.entries()) {
    if (index > 0) await page.mouse.wheel(0, coordinates.step);
    await expect(panel.getByRole('status')).toContainText(`${index + 1} de ${projectTitles.length}`);
    await expect(panel.getByRole('link', { name: `Ler estudo de caso de ${title}` })).toBeInViewport({ ratio: 0.8 });
    await expect.poll(async () => Math.abs((await panel.boundingBox()).y - coordinates.pinnedAt)).toBeLessThan(3);
    await expect(activity).not.toBeInViewport();
  }
  await page.mouse.wheel(0, Math.round(page.viewportSize().height * 0.72));
  await expect(activity).toBeInViewport();
});

test('abre um caso por URL direta, mostra lacunas e retorna aos projetos', async ({ page }) => {
  await page.goto(projectRoute('cloud-telescope'));
  await expect(page.getByRole('heading', { level: 1, name: 'Cloud Telescope' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Visão geral' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Galeria' })).toBeVisible();
  await expect(page.getByText('Nenhuma imagem publicada.', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Histórico de versões' })).toBeVisible();
  await expect(page.locator('a[href="https://github.com/MuriloFrancio/analise-ip-s-cloud-telescope"]')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Cloud Telescope' })).toBeVisible();
  await page.getByRole('link', { name: 'Voltar ao portfólio' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Murilo Francio' })).toBeVisible();
  await expect(page).not.toHaveURL(/#\/projeto\//);
});

test('a navegação do navegador restaura a seleção de projetos', async ({ page }) => {
  await page.goto('./');
  const projects = await openProjects(page);
  const selected = projects.getByRole('link', { name: 'Ler estudo de caso de Cybersecurity Lab' });
  await projects.getByRole('button', { name: 'Próximo projeto' }).click();
  await expect(selected).toBeInViewport({ ratio: 0.85 });
  await selected.click();
  await expect(page.getByRole('heading', { level: 1, name: 'Cybersecurity Lab' })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/#projetos$/);
  await expect(selected).toBeInViewport({ ratio: 0.85 });
  await expect(selected).toBeFocused();
});

test('oferece comandos públicos, erros claros e histórico no terminal', async ({ page }) => {
  await page.goto('./');
  const terminal = page.locator('#terminal');
  const input = terminal.getByRole('textbox', { name: 'Comando do terminal' });
  const output = terminal.getByRole('log');
  async function run(command) {
    await input.fill(command);
    await input.press('Enter');
  }

  await terminal.getByRole('button', { name: 'help', exact: true }).click();
  await expect(output).toContainText(/perfil: whoami/i);
  const samples = {
    whoami: /Murilo Francio/, about: /estágio em Redes/, projects: /cloud-telescope · Cloud Telescope/,
    'project projeto-inexistente': /projeto não encontrado/i, stack: /Segurança e redes/, skills: /Wireshark/,
    experience: /dois anos de estágio/, education: /Graduação em Ciência da Computação/,
    github: /GitHub · MuriloFrancio/, linkedin: /LinkedIn · Murilo Francio/, contact: /LinkedIn · Murilo Francio/,
    status: new RegExp(`${projectTitles.length} publicados`), now: /Estudos e projetos com foco/,
  };
  for (const [command, result] of Object.entries(samples)) {
    await run('clear');
    await run(command);
    await expect(output).toContainText(result);
  }
  await run('github');
  await expect(output.getByRole('link', { name: /github/i })).toHaveAttribute('href', 'https://github.com/MuriloFrancio');
  await run('linkedin');
  await expect(output.getByRole('link', { name: /linkedin/i })).toHaveAttribute('href', 'https://www.linkedin.com/in/murilo-francio/');
  await run('clear');
  await expect(output).not.toContainText('Murilo Francio');
  await run('comando-inexistente');
  await expect(output).toContainText(/comando (desconhecido|não encontrado|não reconhecido)/i);
  await input.press('ArrowUp');
  await expect(input).toHaveValue('comando-inexistente');
  await input.press('ArrowDown');
  await expect(input).toHaveValue('');
  await run('project cloud-telescope');
  await expect(page.getByRole('heading', { level: 1, name: 'Cloud Telescope' })).toBeVisible();
});

test('o build ignora rascunhos do navegador e não oferece o editor', async ({ page, request }) => {
  await page.addInitScript(({ draftKey, profileKey }) => {
    localStorage.setItem(draftKey, JSON.stringify([{ id: 'segredo-teste', name: 'Rascunho de teste', published: true }]));
    localStorage.setItem(profileKey, JSON.stringify({ photo: '/media/foto-de-rascunho.png', alt: 'Rascunho de perfil' }));
  }, { draftKey, profileKey });
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1, name: 'Murilo Francio' })).toBeVisible();
  await expect(page.getByAltText('Rascunho de perfil')).toHaveCount(0);

  await page.goto('./#/console');
  await expect(page.getByRole('heading', { level: 1, name: /não encontrada/i })).toBeVisible();
  await expect(page.getByLabel('Nome do projeto')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Exportar projetos' })).toHaveCount(0);
  await page.goto(projectRoute('segredo-teste'));
  await expect(page.getByRole('heading', { level: 1, name: /não encontrad/i })).toBeVisible();

  for (const path of ['./src/data/projects.json', './src/admin/AdminView.jsx']) {
    const response = await request.get(path);
    if (response.ok()) expect(response.headers()['content-type']).toMatch(/text\/html/);
    else expect(response.status()).toBe(404);
    expect(await response.text()).not.toContain(draftKey);
  }
});

test('Tux abre uma dica, pausa, retorna e mantém a preferência de ocultar', async ({ page }) => {
  await page.goto('./');
  const tux = page.getByRole('complementary', { name: 'Tux, mascote do portfólio' });
  const tooltip = page.getByRole('region', { name: 'Dica do Tux' });
  await tux.getByRole('button', { name: 'Dica do Tux' }).click();
  await expect(tooltip).toBeVisible();
  await tooltip.getByRole('button', { name: 'Pausar Tux' }).click();
  await expect(tux).toHaveAttribute('data-tux-paused', 'true');
  await tooltip.getByRole('button', { name: 'Retomar Tux' }).click();
  await expect(tux).not.toHaveAttribute('data-tux-paused', 'true');
  await tooltip.getByRole('button', { name: 'Ocultar Tux' }).click();
  await expect(tux.locator('[data-tux-state]')).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Mostrar Tux' })).toBeVisible();
  await page.getByRole('button', { name: 'Mostrar Tux' }).click();
  await expect(tux).toBeVisible();
});

test('Tux reage ao cursor e reconhece quando um projeto concluído é aberto', async ({ page }) => {
  await page.goto('./');
  const sprite = page.locator('[data-tux-state]');
  await expect(sprite).toBeVisible();
  const bounds = await sprite.boundingBox();
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await expect(sprite).toHaveAttribute('data-tux-state', /run|look/);

  await page.goto(projectRoute('aws-threat-hunting'));
  await expect(page.getByRole('heading', { level: 1, name: 'AWS Threat Hunting' })).toBeVisible();
  await expect(sprite).toHaveAttribute('data-tux-state', 'celebrate', { timeout: 2_000 });
});

test('Tux respeita a preferência de movimento reduzido', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(projectRoute('aws-threat-hunting'));
  const sprite = page.locator('[data-tux-state]');
  await expect(sprite).toHaveAttribute('data-tux-state', 'sit');
  await page.getByRole('button', { name: 'Dica do Tux' }).click();
  await expect(page.getByRole('region', { name: 'Dica do Tux' })).toBeVisible();
  await expect(sprite).toHaveAttribute('data-tux-state', 'sit');
});
