import test from 'node:test';
import assert from 'node:assert/strict';
import { validateProjects, makeProject, publishedProjects, safeImage, slugify, validateProfile } from '../src/data/schema.js';

test('normaliza título, tags, progresso e galeria', () => {
  const p = makeProject();
  p.id = 'teste';
  p.name = 'Teste';
  p.progress = 45;
  p.technologies = ['Python', '', 'Docker'];
  delete p.media; // simula projeto salvo antes da v0.8
  p.gallery = ['https://example.com/capa.png','javascript:alert(1)'];
  const [result] = validateProjects([p]);
  assert.equal(result.progress,45);
  assert.deepEqual(result.technologies,['Python','Docker']);
  assert.deepEqual(result.gallery,['https://example.com/capa.png']);
});

test('sem progresso é não informado', () => {
  const result = validateProjects([makeProject()]);
  assert.equal(result[0].progress,null);
});

test('bloqueia URLs não HTTP(S)', () => {
  const p=makeProject();p.links.github='javascript:alert(1)';
  assert.equal(validateProjects([p])[0].links.github,'');
});

test('rejeita IDs duplicados', () => {
  const a=makeProject();const b={...makeProject(),id:a.id};
  assert.throws(()=>validateProjects([a,b]),/duplicado/);
});

test('gera slugs previsíveis', () => assert.equal(slugify('Meu Portfólio de Redes'),'meu-portfolio-de-redes'));

test('a fonte do build exclui rascunhos e atributos administrativos', () => {
  const draft = { ...makeProject(), id: 'registro-local', summary: 'Descrição local', cover: '/media/local.png' };
  const visible = { ...makeProject(), id: 'registro-publico', published: true, adminNotes: 'Anotação local' };
  const result = publishedProjects([draft, visible]);
  assert.deepEqual(result.map(({ id }) => id), ['registro-publico']);
  for (const field of ['priority', 'published', 'gallery', 'adminNotes']) {
    assert.equal(Object.hasOwn(result[0], field), false);
  }
});

test('bloqueia mídias com credenciais, esquemas não previstos e caminhos que saem da pasta', () => {
  for (const image of ['https://usuario:senha@example.com/imagem.png', '//example.com/imagem.png',
    '/media/../imagem.png', '/media/%2e%2e/imagem.png', 'data:image/svg+xml;base64,PHN2Zz4=']) {
    assert.equal(safeImage(image), '');
  }
  assert.deepEqual(validateProfile({ photo: '/media/avatar.webp', alt: 'Retrato', privateNote: 'Nota local' }),
    { photo: '/media/avatar.webp', alt: 'Retrato' });
});
