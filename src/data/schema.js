export const STATUSES = ['Em andamento', 'Concluído', 'Planejado', 'Pausado', 'Abandonado', 'Arquivado'];
export const TYPES = ['Acadêmico', 'Laboratório', 'Desenvolvimento', 'Pessoal', 'Workshop', 'Profissional', 'Outro'];
export const ICONS = ['network', 'shield', 'code', 'cloud', 'server', 'cpu', 'database', 'terminal'];
export const CASE_FIELDS = {
  challenge: 'Objetivo e desafio',
  approach: 'Método e implementação',
  findings: 'Resultados e aprendizados',
  nextSteps: 'Próximos passos',
  architecture: 'Arquitetura e fluxo',
  metrics: 'Métricas de tráfego',
  clustering: 'Clusterização',
  captures: 'Análise de PCAPs',
};

export function slugify(value) {
  return String(value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 72).replace(/-$/, '');
}

const short = (value, max) => typeof value === 'string' ? value.slice(0, max) : '';
const textList = values => Array.isArray(values)
  ? values.slice(0, 35).map(value => short(value, 220).trim()).filter(Boolean)
  : [];

function httpLink(value, limit) {
  const url = typeof value === 'string' ? value.trim() : '';
  if (url.length > limit || !/^https?:\/\/[^\s\\]+$/i.test(url)) return '';
  try {
    const parsed = new URL(url);
    return parsed.username || parsed.password ? '' : url;
  } catch {
    return '';
  }
}

export function safeImage(value, inlineLimit = 260000) {
  const url = typeof value === 'string' ? value.trim() : '';
  if (url.startsWith('/') && url.length <= 600) {
    try {
      const path = url.split('/').map(decodeURIComponent);
      if (path.slice(1).every(segment => /^[\p{L}\p{N}_. -]+$/u.test(segment) && segment !== '..' && segment !== '.') &&
          /\.(png|jpe?g|webp|gif|avif)$/i.test(path.at(-1))) return path.join('/');
    } catch {
      return '';
    }
  }
  if (/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/]+={0,2}$/i.test(url) && url.length <= inlineLimit) return url;
  return httpLink(url, 1200);
}

export function validateProfile(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('O perfil precisa ser um objeto JSON.');
  return {
    photo: safeImage(value.photo, 650000),
    alt: short(value.alt, 120).trim() || 'Foto de Murilo Francio',
  };
}

function dateValue(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return '';
  const date = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value) ? value : '';
}

function uniqueIds(items) {
  const reserved = new Set();
  return items.map(item => {
    let id = item.id;
    for (let suffix = 2; reserved.has(id); suffix += 1) id = item.id + '-' + suffix;
    reserved.add(id);
    return { ...item, id };
  });
}

export function validateProjects(value) {
  if (!Array.isArray(value) || value.length > 150) throw new Error('O arquivo precisa conter uma lista de até 150 projetos.');
  const ids = new Set();
  return value.map((item, index) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) throw new Error(`Projeto ${index + 1} inválido.`);
    const id = slugify(item.id || item.name);
    if (!id || ids.has(id)) throw new Error(`Identificador vazio ou duplicado: ${id || '(vazio)'}.`);
    ids.add(id);
    const raw = item.progress;
    const number = typeof raw === 'number' || (typeof raw === 'string' && raw.trim()) ? Number(raw) : NaN;
    const mediaInput = Array.isArray(item.media) ? item.media : Array.isArray(item.gallery) ? item.gallery : [];
    const media = uniqueIds(mediaInput.slice(0, 12).map((entry, i) => ({
      id: short(entry?.id, 70) || `imagem-${i + 1}`,
      url: safeImage(typeof entry === 'string' ? entry : entry?.url),
      title: short(entry?.title, 100),
      caption: short(entry?.caption, 350),
      alt: short(entry?.alt, 160),
    })).filter(entry => entry.url));
    const updates = uniqueIds((Array.isArray(item.updates) ? item.updates : []).slice(0, 50).map((entry, i) => ({
      id: short(entry?.id, 70) || `registro-${i + 1}`,
      date: dateValue(entry?.date),
      text: short(entry?.text, 320).trim(),
    })).filter(entry => entry.text));
    return {
      id, name: short(item.name, 100).trim() || id, category: short(item.category, 70),
      type: TYPES.includes(item.type) ? item.type : 'Outro',
      status: STATUSES.includes(item.status) ? item.status : 'Planejado',
      progress: Number.isFinite(number) ? Math.max(0, Math.min(100, Math.round(number))) : null,
      featured: Boolean(item.featured), published: item.published !== false,
      priority: ['Alta', 'Média', 'Baixa'].includes(item.priority) ? item.priority : 'Média',
      icon: ICONS.includes(item.icon) ? item.icon : 'terminal',
      phase: short(item.phase, 130), updatedAt: dateValue(item.updatedAt),
      summary: short(item.summary, 400), details: short(item.details, 4000),
      technologies: textList(item.technologies), highlights: textList(item.highlights),
      links: Object.fromEntries(['github', 'demo', 'docs'].map(key => [key, httpLink(item.links?.[key], 800)])),
      cover: safeImage(item.cover), gallery: media.map(entry => entry.url), media,
      caseStudy: Object.fromEntries(Object.keys(CASE_FIELDS).map(key => [key, short(item.caseStudy?.[key], 2400).trim()])),
      updates,
    };
  });
}

export function makeProject() {
  return validateProjects([{
    id: `novo-projeto-${Date.now().toString(36)}`, name: 'Novo projeto', type: 'Pessoal', published: false,
  }])[0];
}

export function publishedProjects(value) {
  return validateProjects(value.filter(project => project?.published !== false))
    .map(project => Object.fromEntries(Object.entries(project)
      .filter(([key]) => !['priority', 'published', 'gallery'].includes(key))));
}
