import { readFileSync, realpathSync } from 'node:fs';
import { isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { publishedProjects, validateProfile } from './src/data/schema.js';

const root = fileURLToPath(new URL('./', import.meta.url));
const publicRoot = resolve(root, 'public');
const data = file => resolve(root, 'src/data', file);
const staticFiles = ['favicon.svg', 'social-card.png', 'robots.txt'];
const publicModule = '\0virtual:portfolio-public';

function publicContent(building) {
  let assets;
  return {
    name: 'portfolio-public-content',
    resolveId(id) {
      if (id === 'virtual:portfolio-public') return publicModule;
    },
    load(id) {
      if (id !== publicModule) return;
      const files = ['projects.json', 'profile.json'].map(data);
      for (const file of files) this.addWatchFile(file);
      const [rawProjects, rawProfile] = files.map(file => JSON.parse(readFileSync(file, 'utf8')));
      const projects = publishedProjects(rawProjects);
      const profile = validateProfile(rawProfile);
      assets = new Set([
        ...staticFiles,
        ...[profile.photo, ...projects.flatMap(project => [project.cover, ...project.media.map(image => image.url)])]
          .filter(url => url.startsWith('/') && !url.startsWith('//')).map(url => url.slice(1)),
      ]);
      return `export const projects = ${JSON.stringify(projects)}; export const profile = ${JSON.stringify(profile)};`;
    },
    generateBundle(_options, bundle) {
      if (!building) return;
      const internalModule = /[\\/]src[\\/](?:editor[\\/]|data[\\/](?:projects|profile)\.json$)/;
      for (const entry of Object.values(bundle)) {
        if (entry.type === 'chunk' && entry.moduleIds.some(id => internalModule.test(id))) {
          this.error(`Módulo interno incluído no build: ${entry.fileName}`);
        }
      }
      for (const fileName of assets) {
        if (!staticFiles.includes(fileName) && !fileName.startsWith('media/')) {
          this.error(`Mova a mídia pública para public/media: ${fileName}`);
        }
        const sourcePath = realpathSync(resolve(publicRoot, fileName));
        const publicPath = relative(realpathSync(publicRoot), sourcePath);
        if (publicPath.startsWith('..') || isAbsolute(publicPath)) this.error(`Arquivo fora de public: ${fileName}`);
        this.addWatchFile(sourcePath);
        this.emitFile({ type: 'asset', fileName, source: readFileSync(sourcePath) });
      }
    },
  };
}

export default defineConfig(({ command, isPreview }) => ({
  plugins: [react(), publicContent(command === 'build')],
  base: command === 'build' || isPreview ? '/murilo-francio-portfolio/' : '/',
  publicDir: command === 'build' ? false : 'public',
  server: { host: '127.0.0.1' },
  preview: { host: '127.0.0.1' },
  build: { sourcemap: false },
}));
