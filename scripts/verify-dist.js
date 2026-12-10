import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { publishedProjects, validateProfile } from '../src/data/schema.js';

const output = 'dist';
const base = '/murilo-francio-portfolio/';
const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'));
const [projects, profile] = await Promise.all([
  readJson('src/data/projects.json'),
  readJson('src/data/profile.json'),
]);

const supportedMedia = /\.(?:avif|gif|jpe?g|png|svg|webp)$/i;
const generatedAsset = /^assets\/[\w-]+-[\w-]{8,}\.(?:css|js|woff2?|avif|gif|jpe?g|png|svg|webp)$/i;
const publicFiles = new Set(['index.html', 'favicon.svg', 'social-card.png', 'robots.txt', 'sitemap.xml']);
const allowedMedia = new Set();
const problems = [];

function registerMedia(value) {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) return;
  const name = value.slice(1);
  if (name.startsWith('media/') && supportedMedia.test(name)) allowedMedia.add(name);
  else if (!publicFiles.has(name)) problems.push(`Mídia pública fora de /media/: ${name}`);
}

registerMedia(validateProfile(profile).photo);
for (const project of publishedProjects(projects)) {
  registerMedia(project.cover);
  for (const item of project.media) registerMedia(item.url);
}

async function filesIn(current, prefix = '') {
  const entries = await readdir(current, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const relativePath = `${prefix}${entry.name}`;
    if (entry.isDirectory()) files.push(...await filesIn(join(current, entry.name), `${relativePath}/`));
    else if (entry.isFile()) files.push(relativePath);
    else problems.push(`Tipo de arquivo inesperado: ${relativePath}`);
  }
  return files;
}

const files = await filesIn(output);
const indexedFiles = new Set(files);
const editorMarkers = /murilo-portfolio-v02-local-draft|murilo-portfolio-v03-profile|Exportar projetos|Importar projetos|Exportar perfil|Importar perfil|class=["']admin-|["']admin-(?:editor|savebar|workspace|panel)|AdminView|EditorLocal/;
const credentialMarkers = /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----|gh[opusr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,}|(?:AKIA|ASIA)[A-Z0-9]{16}|xox[baprs]-[A-Za-z0-9-]{10,}/;
const requiredFiles = ['index.html', 'favicon.svg', 'social-card.png', ...allowedMedia];

for (const file of requiredFiles) {
  if (!indexedFiles.has(file)) problems.push(`Arquivo público ausente: ${file}`);
}

const generatedSizes = [];
for (const relativePath of files) {
  if (!publicFiles.has(relativePath) && !generatedAsset.test(relativePath) && !allowedMedia.has(relativePath)) {
    problems.push(`Arquivo inesperado na publicação: ${relativePath}`);
    continue;
  }

  if (!/\.(?:js|css|html|svg|xml|txt)$/.test(relativePath)) continue;
  const contents = await readFile(join(output, relativePath), 'utf8');
  if (editorMarkers.test(contents)) problems.push(`Código ou dados do editor encontrados em ${relativePath}`);
  if (credentialMarkers.test(contents)) problems.push(`Possível credencial em ${relativePath}`);
  if (/sourceMappingURL\s*=/.test(contents)) problems.push(`Mapa do código-fonte em ${relativePath}`);

  if (generatedAsset.test(relativePath)) {
    generatedSizes.push([relativePath, gzipSync(contents).byteLength]);
  }
  if (relativePath !== 'index.html') continue;

  const referencedPaths = [...contents.matchAll(/\b(?:src|href)=["'](\/[^"'#]+)["']/g)]
    .map(([, url]) => url).filter((url) => !url.startsWith('//'));
  if (!referencedPaths.some((url) => url.endsWith('.js'))) problems.push('O HTML não referencia um script de produção.');
  for (const url of referencedPaths) {
    if (!url.startsWith(base)) problems.push(`Caminho fora da base do Pages: ${url}`);
    else if (!indexedFiles.has(decodeURIComponent(url.slice(base.length)))) problems.push(`Arquivo referenciado no HTML está ausente: ${url}`);
  }
}

if (problems.length) {
  console.error('A publicação contém problemas:\n' + problems.map((problem) => `- ${problem}`).join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Publicação verificada: ${files.length} arquivos sob ${base}`);
  for (const [name, size] of generatedSizes) console.log(`- ${name}: ${(size / 1024).toFixed(2)} KiB gzip`);
}
