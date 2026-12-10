import seedProjects from '../data/projects.json';
import seedProfile from '../data/profile.json';
import { validateProfile, validateProjects } from '../data/schema.js';

export const PROJECTS_KEY = 'murilo-portfolio-v02-local-draft';
export const PROFILE_KEY = 'murilo-portfolio-v03-profile';
export const initialProjects = () => validateProjects(seedProjects);
export const initialProfile = () => validateProfile(seedProfile);

export function loadProjects() {
  try {
    const raw = localStorage.getItem(PROJECTS_KEY);
    if (!raw) return { data: initialProjects(), message: '' };
    const saved = JSON.parse(raw);
    const migrated = Array.isArray(saved) ? saved.map(project => {
      const previous = seedProjects.find(seed => seed.id === project?.id);
      return project && !project.caseStudy && previous?.caseStudy ? { ...project, caseStudy: previous.caseStudy } : project;
    }) : saved;
    return { data: validateProjects(migrated), message: '' };
  } catch {
    return { data: initialProjects(), message: 'O rascunho anterior não pôde ser lido. Os dados iniciais foram carregados.' };
  }
}

export function loadProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? validateProfile(JSON.parse(raw)) : initialProfile();
  } catch {
    return initialProfile();
  }
}

export function downloadJson(name, data) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2) + '\n'], { type: 'application/json' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function readJson(file, limit) {
  if (file.size > limit) throw new Error('O arquivo excede o limite de importação.');
  return JSON.parse(await file.text());
}

export function readImage(file, limit) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > limit) {
    throw new Error(`Use PNG, JPEG ou WebP com até ${Math.floor(limit / 1000)} KB.`);
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('A imagem não pôde ser lida.'));
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}
