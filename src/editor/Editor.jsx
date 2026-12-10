import { useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { makeProject, publishedProjects, safeImage, slugify, validateProfile, validateProjects } from '../data/schema.js';
import { mediaSrc } from '../site/assets.js';
import ProjectCaseStudy from '../projects/ProjectCaseStudy.jsx';
import ProjectFields, { Field } from './ProjectFields.jsx';
import {
  downloadJson, initialProfile, initialProjects, loadProfile, loadProjects,
  PROFILE_KEY, PROJECTS_KEY, readImage, readJson,
} from './storage.js';
import './editor.css';

function ProfileEditor() {
  const [profile, setProfile] = useState(loadProfile);
  const [message, setMessage] = useState('');
  const profileFile = useRef(null);
  const photoFile = useRef(null);

  function save(next, success) {
    const normalized = validateProfile(next);
    if (typeof next.photo === 'string' && next.photo.trim() && !normalized.photo) throw new Error('Use um endereço HTTP(S), um caminho de imagem em /media/ ou um arquivo compatível.');
    localStorage.setItem(PROFILE_KEY, JSON.stringify(normalized));
    setProfile(normalized);
    setMessage(success);
  }

  async function importFile(event, photo) {
    const input = event.currentTarget;
    if (!input.files[0]) return;
    try {
      const data = photo ? { ...profile, photo: await readImage(input.files[0], 450000) } : await readJson(input.files[0], 750000);
      save(data, photo ? 'Foto salva neste navegador.' : 'Perfil importado.');
    } catch (error) { setMessage(error.message); }
    finally { input.value = ''; }
  }

  return <details className="editor-profile">
    <summary>Foto de apresentação e perfil</summary>
    {safeImage(profile.photo, 650000) && <img className="editor-thumb" src={mediaSrc(profile.photo)} alt={profile.alt} width="130" height="88" />}
    <div className="editor-grid">
      <Field label="URL ou caminho da foto" value={profile.photo.startsWith('data:') ? '' : profile.photo}
        onChange={event => setProfile({ ...profile, photo: event.target.value })} />
      <Field label="Texto alternativo da foto" maxLength={120} value={profile.alt}
        onChange={event => setProfile({ ...profile, alt: event.target.value })} />
    </div>
    <div className="editor-actions">
      <button type="button" className="secondary-btn" onClick={() => {
        try { save(profile, 'Perfil salvo neste navegador.'); } catch (error) { setMessage(error.message); }
      }}>Salvar perfil</button>
      <button type="button" className="secondary-btn" onClick={() => photoFile.current?.click()}>Enviar foto</button>
      <input ref={photoFile} type="file" aria-label="Arquivo de foto" hidden accept="image/jpeg,image/png,image/webp" onChange={event => importFile(event, true)} />
      <button type="button" className="secondary-btn" onClick={() => downloadJson('profile.json', validateProfile(profile))}>Exportar perfil</button>
      <button type="button" className="secondary-btn" onClick={() => profileFile.current?.click()}>Importar perfil</button>
      <input ref={profileFile} type="file" aria-label="Arquivo de perfil" hidden accept=".json,application/json" onChange={event => importFile(event, false)} />
      <button type="button" className="editor-danger" onClick={() => {
        try { save(initialProfile(), 'Foto redefinida.'); } catch (error) { setMessage(error.message); }
      }}>Redefinir perfil</button>
    </div>
    <p role="status">{message}</p>
  </details>;
}

export default function Editor({ onExit }) {
  const [initial] = useState(loadProjects);
  const [projects, setProjects] = useState(initial.data);
  const [selected, setSelected] = useState(initial.data[0]?.id ?? '');
  const [draft, setDraft] = useState(() => initial.data[0] ?? makeProject());
  const [preview, setPreview] = useState(null);
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState(initial.message);
  const upload = useRef(null);
  const selectedIndex = projects.findIndex(project => project.id === selected);
  const matches = projects.filter(project => `${project.name} ${project.id}`.toLocaleLowerCase('pt-BR')
    .includes(query.trim().toLocaleLowerCase('pt-BR')));

  function select(project) {
    setSelected(project?.id ?? '');
    setDraft(project ?? makeProject());
  }

  function commit(next, active, success) {
    setProjects(next);
    select(active);
    try {
      localStorage.setItem(PROJECTS_KEY, JSON.stringify(next));
      setMessage(success);
    } catch {
      setMessage('Armazenamento local indisponível. Exporte os projetos antes de sair desta sessão.');
    }
  }

  function validatedDraft() {
    const id = slugify(draft.id);
    if (!draft.name.trim() || !id) throw new Error('Informe um nome e um identificador para o projeto.');
    if (draft.cover && !safeImage(draft.cover)) throw new Error('Informe um caminho ou uma URL válida para a capa.');
    if (draft.media.some(image => !safeImage(image.url))) throw new Error('Preencha os caminhos das imagens ou remova as entradas incompletas.');
    const candidate = { ...draft, id };
    const next = [...projects];
    if (selectedIndex < 0) next.push(candidate);
    else next[selectedIndex] = candidate;
    return { next: validateProjects(next), id };
  }

  function save(event) {
    event.preventDefault();
    try {
      const { next, id } = validatedDraft();
      commit(next, next.find(project => project.id === id), 'Projeto salvo neste navegador.');
    } catch (error) { setMessage(error.message); }
  }

  function move(delta) {
    const next = [...projects];
    const [project] = next.splice(selectedIndex, 1);
    next.splice(selectedIndex + delta, 0, project);
    commit(next, project, 'Ordem dos projetos atualizada.');
  }

  async function importProjects(event) {
    const input = event.currentTarget;
    if (!input.files[0]) return;
    try {
      const next = validateProjects(await readJson(input.files[0], 16000000));
      const imported = next.length === 1 ? '1 projeto importado' : `${next.length} projetos importados`;
      if (window.confirm(`Substituir o conjunto local por ${imported}?`)) {
        commit(next, next[0], `${imported}.`);
      }
    } catch (error) { setMessage(`Falha ao importar: ${error.message}`); }
    finally { input.value = ''; }
  }

  if (preview) return <ProjectCaseStudy key={preview.id} project={preview} projects={[preview]} preview
    onClose={event => { event?.preventDefault(); setPreview(null); }} onOpen={() => {}} />;

  return <main className="container editor-page">
    <a href="#inicio" className="editor-return" onClick={event => { event.preventDefault(); onExit(); }}><ArrowLeft size={16} aria-hidden="true" /> Voltar ao portfólio</a>
    <h1>Editor local</h1>
    <p className="editor-intro">Cadastre projetos e revise seus estudos de caso. Salve o rascunho no navegador, exporte a versão pública e revise os arquivos antes de enviar as alterações ao GitHub.</p>
    <ProfileEditor />
    <div className="editor-actions editor-toolbar">
      <button type="button" className="secondary-btn" onClick={() => downloadJson('projects-backup.json', projects)}>Exportar projetos</button>
      <button type="button" className="primary-btn" onClick={() => downloadJson('projects.json', publishedProjects(projects))}>Exportar para publicação</button>
      <button type="button" className="secondary-btn" onClick={() => upload.current?.click()}>Importar projetos</button>
      <input type="file" hidden aria-label="Arquivo de projetos" accept=".json,application/json" ref={upload} onChange={importProjects} />
      <button type="button" className="editor-danger" onClick={() => {
        if (window.confirm('Substituir os projetos locais pelos dados versionados?')) {
          const next = initialProjects();
          commit(next, next[0], 'Dados versionados restaurados.');
        }
      }}>Restaurar dados versionados</button>
    </div>
    <p className="editor-status" role="status">{message}</p>
    <div className="editor-layout">
      <aside aria-label="Projetos do editor" className="editor-sidebar">
        <button type="button" className="primary-btn" onClick={() => { select(null); setMessage('Novo projeto em edição.'); }}>Novo projeto</button>
        <Field label="Buscar projetos" value={query} onChange={event => setQuery(event.target.value)} />
        <ul className="editor-records">
          {matches.map(project => <li key={project.id}><button type="button" className="editor-record" aria-current={project.id === selected || undefined}
            onClick={() => { select(project); setMessage(''); }}>
            <strong>{project.name}</strong><small>{project.status} · {project.published ? 'Visível' : 'Rascunho'}</small>
          </button></li>)}
        </ul>
        <div className="editor-actions">
          <button type="button" className="secondary-btn" disabled={selectedIndex <= 0} onClick={() => move(-1)}>Subir projeto</button>
          <button type="button" className="secondary-btn" disabled={selectedIndex < 0 || selectedIndex === projects.length - 1} onClick={() => move(1)}>Descer projeto</button>
        </div>
      </aside>
      <form className="editor-form" onSubmit={save}>
        <h2>{selected ? `Editar ${projects[selectedIndex].name}` : 'Novo projeto'}</h2>
        <ProjectFields draft={draft} change={setDraft} notify={setMessage} />
        <div className="editor-actions editor-save">
          <button className="primary-btn" type="submit">Salvar</button>
          <button className="secondary-btn" type="button" onClick={() => {
            try {
              const { next, id } = validatedDraft();
              setPreview(next.find(project => project.id === id));
              window.scrollTo({ top: 0, behavior: 'instant' });
            } catch (error) { setMessage(error.message); }
          }}>Prévia do projeto</button>
          <button className="secondary-btn" type="button" onClick={() => select(projects[selectedIndex])}>Descartar alterações</button>
          <button className="editor-danger" type="button" disabled={selectedIndex < 0} onClick={() => {
            if (window.confirm(`Excluir ${projects[selectedIndex].name} do rascunho local?`)) {
              const next = projects.filter(project => project.id !== selected);
              commit(next, next[Math.min(selectedIndex, next.length - 1)], 'Projeto removido deste navegador.');
            }
          }}>Excluir projeto</button>
        </div>
      </form>
    </div>
  </main>;
}
