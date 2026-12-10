import { readFile } from 'node:fs/promises';
import { test, expect, devUrl } from './fixtures.js';

const editorUrl = `${devUrl}#/console`;
const pixel = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+cUGkAAAAASUVORK5CYII=';
const fixtureProject = {
  id: 'projeto-teste-galeria',
  name: 'Projeto de teste da galeria',
  category: 'E2E',
  type: 'Pessoal',
  status: 'Concluído',
  progress: 100,
  published: true,
  summary: 'Dados artificiais do teste local.',
  media: [
    { id: 'imagem-teste', url: pixel, alt: 'Pixel de teste', title: 'Imagem de teste', caption: 'Legenda de teste' },
    { id: 'imagem-seguinte', url: pixel, alt: 'Segundo pixel', title: 'Segunda imagem', caption: 'Segunda legenda' },
  ],
};

function jsonUpload(data, name) {
  return { name, mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(data)) };
}

async function downloadJson(page, name) {
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name, exact: true }).click();
  const download = await pending;
  return JSON.parse(await readFile(await download.path(), 'utf8'));
}

test('edita e salva rascunhos locais e exporta os dados após recarregar', async ({ page }) => {
  await page.goto(editorUrl);
  await page.getByRole('button', { name: 'Novo projeto', exact: true }).click();
  await page.getByLabel('Nome do projeto').fill('Projeto criado no teste');
  await page.getByLabel('Resumo', { exact: true }).fill('Atualização feita no navegador de teste.');
  await page.getByRole('button', { name: 'Salvar', exact: true }).click();
  await expect(page.getByRole('button', { name: /projeto criado no teste/i })).toBeVisible();

  await page.reload();
  const projects = await downloadJson(page, 'Exportar projetos');
  expect(projects).toEqual(expect.arrayContaining([
    expect.objectContaining({ name: 'Cloud Telescope' }),
    expect.objectContaining({ name: 'Projeto criado no teste', summary: 'Atualização feita no navegador de teste.', published: false }),
  ]));
  const publicProjects = await downloadJson(page, 'Exportar para publicação');
  expect(publicProjects).not.toEqual(expect.arrayContaining([expect.objectContaining({ name: 'Projeto criado no teste' })]));
  expect(publicProjects.find(({ id }) => id === 'cloud-telescope')).not.toHaveProperty('priority');
});

test('importa projetos e perfil locais e exibe a galeria com mídia real', async ({ page }) => {
  await page.goto(editorUrl);
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByLabel('Arquivo de projetos', { exact: true }).setInputFiles(jsonUpload([fixtureProject], 'projetos-teste.json'));
  await expect(page.getByRole('heading', { level: 2, name: `Editar ${fixtureProject.name}` })).toBeVisible();
  const projects = await downloadJson(page, 'Exportar projetos');
  expect(projects).toHaveLength(1);
  expect(projects[0]).toMatchObject(fixtureProject);

  const profile = { photo: pixel, alt: 'Foto sintética de teste' };
  await page.getByText('Foto de apresentação e perfil', { exact: true }).click();
  await page.getByLabel('Arquivo de perfil', { exact: true }).setInputFiles(jsonUpload(profile, 'perfil-teste.json'));
  await expect(page.getByText('Perfil importado.', { exact: true })).toBeVisible();
  expect(await downloadJson(page, 'Exportar perfil')).toMatchObject(profile);

  await page.getByRole('button', { name: 'Prévia do projeto' }).click();
  await expect(page.getByRole('heading', { level: 1, name: fixtureProject.name })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Galeria' })).toBeVisible();
  const picture = page.getByRole('img', { name: 'Pixel de teste' });
  await picture.scrollIntoViewIfNeeded();
  await expect.poll(() => picture.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(page.getByText('Legenda de teste', { exact: true })).toBeVisible();
  const expand = page.getByRole('button', { name: 'Ampliar imagem: Imagem de teste' });
  await expand.click();
  const dialog = page.getByRole('dialog', { name: 'Imagem ampliada' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('img', { name: 'Pixel de teste' })).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(dialog.getByRole('img', { name: 'Segundo pixel' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(page.getByRole('button', { name: 'Ampliar imagem: Segunda imagem' })).toBeFocused();
});
