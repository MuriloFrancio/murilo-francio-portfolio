import { useRef } from 'react';
import { CASE_FIELDS, ICONS, STATUSES, TYPES, safeImage } from '../data/schema.js';
import { mediaSrc } from '../site/assets.js';
import { readImage } from './storage.js';

export function Field({ label, multiline, children, ...props }) {
  return <label className="editor-field">{label}
    {children ?? (multiline ? <textarea rows={multiline} {...props} /> : <input {...props} />)}
  </label>;
}

export default function ProjectFields({ draft, change, notify }) {
  const upload = useRef(null);
  const set = (key, value) => change(current => ({ ...current, [key]: value }));
  const setLink = (key, value) => change(current => ({ ...current, links: { ...current.links, [key]: value } }));
  const setCase = (key, value) => change(current => ({ ...current, caseStudy: { ...current.caseStudy, [key]: value } }));
  const emptyImage = () => ({ id: crypto.randomUUID(), url: '', title: '', caption: '', alt: '' });

  function list(field, update) {
    change(current => ({ ...current, [field]: update(current[field]) }));
  }

  function patch(field, id, key, value) {
    list(field, records => records.map(record => record.id === id ? { ...record, [key]: value } : record));
  }

  function move(field, index, delta) {
    list(field, records => {
      const reordered = [...records];
      const [record] = reordered.splice(index, 1);
      reordered.splice(index + delta, 0, record);
      return reordered;
    });
  }

  async function addImage(event) {
    const input = event.currentTarget;
    const file = input.files[0];
    if (!file) return;
    try {
      const url = await readImage(file, 170000);
      if (!safeImage(url)) throw new Error('Formato de imagem inválido.');
      change(current => current.id === draft.id && current.media.length < 12 ? {
        ...current, media: [...current.media, { ...emptyImage(), url, title: file.name.replace(/\.[^.]+$/, '') }],
      } : current);
    } catch (error) { notify(error.message); }
    finally { input.value = ''; }
  }

  return <>
    <fieldset className="editor-group">
      <legend>Identificação e andamento</legend>
      <div className="editor-grid">
        <Field label="Nome do projeto" required maxLength={100} value={draft.name} onChange={event => set('name', event.target.value)} />
        <Field label="Identificador (slug)" required maxLength={72} value={draft.id} onChange={event => set('id', event.target.value)} />
        <Field label="Categoria" maxLength={70} value={draft.category} onChange={event => set('category', event.target.value)} />
        {[
          ['type', 'Tipo', TYPES], ['status', 'Status', STATUSES],
          ['priority', 'Prioridade local', ['Alta', 'Média', 'Baixa']], ['icon', 'Ícone', ICONS],
        ].map(([key, label, values]) => <Field key={key} label={label}>
          <select value={draft[key]} onChange={event => set(key, event.target.value)}>
            {values.map(value => <option key={value}>{value}</option>)}
          </select>
        </Field>)}
        <Field label="Progresso estimado (%)" type="number" min="0" max="100" placeholder="Não informado"
          value={draft.progress ?? ''} onChange={event => set('progress', event.target.value === '' ? null : event.target.valueAsNumber)} />
        <Field label="Fase atual" maxLength={130} value={draft.phase} onChange={event => set('phase', event.target.value)} />
        <Field label="Data de atualização" type="date" value={draft.updatedAt} onChange={event => set('updatedAt', event.target.value)} />
      </div>
      <div className="editor-actions editor-checks">
        <label><input type="checkbox" checked={draft.published} onChange={event => set('published', event.target.checked)} /> Visível no portfólio público</label>
        <label><input type="checkbox" checked={draft.featured} onChange={event => set('featured', event.target.checked)} /> Destacar projeto</label>
      </div>
    </fieldset>
    <fieldset className="editor-group">
      <legend>Apresentação</legend>
      <Field label="Resumo" multiline={2} maxLength={400} value={draft.summary} onChange={event => set('summary', event.target.value)} />
      <Field label="Descrição detalhada" multiline={4} maxLength={4000} value={draft.details} onChange={event => set('details', event.target.value)} />
      <div className="editor-grid">
        {[['technologies', 'Tecnologias (uma por linha)'], ['highlights', 'Marcos e resultados (um por linha)']].map(([key, label]) =>
          <Field key={key} label={label} multiline={3} value={draft[key].join('\n')} onChange={event => set(key, event.target.value.split('\n'))} />)}
        {[['github', 'URL do repositório'], ['demo', 'URL da demonstração'], ['docs', 'URL da documentação']].map(([key, label]) =>
          <Field key={key} label={label} type="url" value={draft.links[key]} onChange={event => setLink(key, event.target.value)} />)}
        <Field label="Imagem de capa" value={draft.cover} placeholder="/media/projeto/capa.webp" onChange={event => set('cover', event.target.value)} />
      </div>
    </fieldset>
    <fieldset className="editor-group">
      <legend>Estudo de caso</legend>
      <div className="editor-grid">
        {Object.entries(CASE_FIELDS).map(([key, label]) => <Field key={key} label={label} multiline={4} maxLength={2400}
          placeholder={key === 'architecture' ? 'Uma etapa por linha' : undefined}
          value={draft.caseStudy[key]} onChange={event => setCase(key, event.target.value)} />)}
      </div>
    </fieldset>
    <fieldset className="editor-group">
      <legend>Galeria</legend>
      <div className="editor-actions">
        <button type="button" className="secondary-btn" disabled={draft.media.length >= 12}
          onClick={() => list('media', items => [...items, emptyImage()])}>Adicionar imagem por URL</button>
        <button type="button" className="secondary-btn" disabled={draft.media.length >= 12}
          onClick={() => upload.current?.click()}>Enviar imagem pequena</button>
        <input ref={upload} type="file" hidden aria-label="Arquivo de imagem" accept="image/jpeg,image/png,image/webp" onChange={addImage} />
      </div>
      <p>Use arquivos públicos em <code>/media/</code> ou imagens de até 170 KB incorporadas no JSON.</p>
      {draft.media.map((image, index) => <div key={image.id} className="editor-item">
        {safeImage(image.url) && <img className="editor-thumb" width="130" height="88" loading="lazy" src={mediaSrc(image.url)} alt={image.alt} />}
        <div className="editor-grid">
          {[['url', 'URL ou caminho da imagem'], ['title', 'Título'], ['caption', 'Legenda'], ['alt', 'Texto alternativo']].map(([key, label]) =>
            <Field key={key} label={label} value={image[key]} onChange={event => patch('media', image.id, key, event.target.value)} />)}
        </div>
        <div className="editor-actions">
          <button type="button" className="secondary-btn" disabled={index === 0} onClick={() => move('media', index, -1)}>Subir imagem</button>
          <button type="button" className="secondary-btn" disabled={index === draft.media.length - 1} onClick={() => move('media', index, 1)}>Descer imagem</button>
          <button type="button" className="secondary-btn" disabled={!safeImage(image.url)} onClick={() => set('cover', image.url)}>Usar como capa</button>
          <button type="button" className="editor-danger" onClick={() => list('media', items => items.filter(entry => entry.id !== image.id))}>Remover imagem</button>
        </div>
      </div>)}
    </fieldset>
    <fieldset className="editor-group">
      <legend>Histórico de atualizações</legend>
      <button type="button" className="secondary-btn" disabled={draft.updates.length >= 50}
        onClick={() => list('updates', items => [...items, { id: crypto.randomUUID(), date: '', text: '' }])}>Adicionar registro</button>
      {draft.updates.map(entry => <div key={entry.id} className="editor-item">
        <div className="editor-grid">
          <Field label="Data do registro" type="date" value={entry.date} onChange={event => patch('updates', entry.id, 'date', event.target.value)} />
          <Field label="Descrição do registro" maxLength={320} value={entry.text} onChange={event => patch('updates', entry.id, 'text', event.target.value)} />
        </div>
        <button type="button" className="editor-danger" onClick={() => list('updates', items => items.filter(item => item.id !== entry.id))}>Remover registro</button>
      </div>)}
    </fieldset>
  </>;
}
