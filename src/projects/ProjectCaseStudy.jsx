import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, BookOpen, Github, Globe2, Link2 } from 'lucide-react';
import { projectUrl } from '../data/routes.js';
import { formatDate } from '../site/assets.js';
import ProjectGallery from './ProjectGallery.jsx';
import { ProjectProgress, ProjectStatus, ProjectVisual } from './projectMedia.jsx';
import './projects.css';

const caseSections = [
  ['challenge', 'Objetivo e desafio'],
  ['approach', 'Abordagem'],
  ['findings', 'Resultados e aprendizados'],
  ['nextSteps', 'Próximos passos'],
];

const evidenceSections = [
  ['captures', 'Análise de capturas'],
  ['metrics', 'Métricas de tráfego'],
  ['clustering', 'Agrupamento de perfis'],
];

const referenceLinks = [
  ['github', 'Código-fonte', Github],
  ['demo', 'Demonstração', Globe2],
  ['docs', 'Documentação', BookOpen],
];

function CaseSummary({ info }) {
  return <div className="project-case-story">
    {caseSections.map(([field, title]) => <section key={field} className="project-case-note">
      <h3>{title}</h3>
      <p className={info[field] ? undefined : 'project-case-muted'}>{info[field] || 'Ainda não publicado.'}</p>
    </section>)}
  </div>;
}

function CaseEvidence({ info }) {
  const steps = (info.architecture || '').split('\n').map((value) => value.trim()).filter(Boolean);
  const evidence = evidenceSections.filter(([field]) => info[field]);
  if (!steps.length && !evidence.length) return null;

  return <section className="project-case-evidence" aria-labelledby="project-evidence-heading">
    <h2 id="project-evidence-heading">Método e evidências</h2>
    {steps.length > 0 && <div className="project-case-architecture">
      <h3>Fluxo de trabalho</h3>
      {steps.length === 1 ? <p>{steps[0]}</p> : <ol role="list">{steps.map((step, index) => <li key={`${step}-${index}`}>{step}</li>)}</ol>}
    </div>}
    {evidence.length > 0 && <div className="project-case-evidence-grid">
      {evidence.map(([field, title]) => <section key={field} className="project-case-note"><h3>{title}</h3><p>{info[field]}</p></section>)}
    </div>}
  </section>;
}

function CaseTimeline({ updates }) {
  const entries = [...updates].reverse().sort((first, second) => second.date.localeCompare(first.date));
  return <section aria-labelledby="project-history-heading">
    <h2 id="project-history-heading">Histórico de versões</h2>
    {entries.length > 0 ? <ol className="project-case-timeline">
      {entries.map((entry, index) => <li key={`${entry.id}-${index}`}>
        {entry.date ? <time dateTime={entry.date}>{formatDate(entry.date)}</time> : <span>Data não informada</span>}
        <p>{entry.text}</p>
      </li>)}
    </ol> : <p className="project-case-muted">Nenhuma atualização publicada.</p>}
  </section>;
}

export default function ProjectCaseStudy({ project, projects, onClose, onOpen, preview = false }) {
  const titleRef = useRef(null);
  const copyTimer = useRef(0);
  const [shareStatus, setShareStatus] = useState('');
  const [showShareUrl, setShowShareUrl] = useState(false);
  const info = project.caseStudy ?? {};
  const references = referenceLinks.filter(([key]) => project.links?.[key]);
  const next = projects.length > 1 ? projects[(projects.findIndex(({ id }) => id === project.id) + 1) % projects.length] : null;
  const localPreview = import.meta.env.DEV && preview;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    titleRef.current?.focus({ preventScroll: true });
    return () => window.clearTimeout(copyTimer.current);
  }, [project.id]);

  const copyUrl = async () => {
    window.clearTimeout(copyTimer.current);
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareStatus('Link copiado.');
      setShowShareUrl(false);
      copyTimer.current = window.setTimeout(() => setShareStatus(''), 3000);
    } catch {
      setShowShareUrl(true);
      setShareStatus('Selecione o endereço para copiar.');
    }
  };

  return <div className="project-case-page" onKeyDown={(event) => {
    if (event.key === 'Escape' && !event.target.closest('dialog[open]')) onClose();
  }}>
    <header className="project-case-header"><div className="container">
      <a href={localPreview ? '#/console' : '#projetos'} onClick={onClose}>
        <ArrowLeft size={18} aria-hidden="true" /> {localPreview ? 'Voltar ao editor' : 'Voltar ao portfólio'}
      </a>
      {!localPreview && <>
        <button type="button" onClick={copyUrl}><Link2 size={16} aria-hidden="true" /> Copiar link</button>
        <div className="project-case-share" role="status">
          {shareStatus}
          {showShareUrl && <input aria-label="Endereço do projeto" value={window.location.href} readOnly onFocus={(event) => event.currentTarget.select()} />}
        </div>
      </>}
    </div></header>
    <main className="container project-case-main" id="conteudo-projeto">
      <div className="project-case-hero">
        <div className="project-case-lead">
          <div className="project-case-kicker">{project.category || project.type}</div>
          <h1 ref={titleRef} tabIndex={-1}>{project.name}</h1>
          {project.summary && <p>{project.summary}</p>}
          <div className="project-case-meta">
            <ProjectStatus status={project.status} />
            {project.type !== project.category && project.category && <span>{project.type}</span>}
            {project.updatedAt && <time dateTime={project.updatedAt}>Atualizado em {formatDate(project.updatedAt)}</time>}
          </div>
          {project.phase && <p className="project-case-phase">{project.phase}</p>}
          <ProjectProgress progress={project.progress} />
        </div>
        <ProjectVisual project={project} />
      </div>
      <section className="project-case-overview" aria-labelledby="project-overview-heading">
        <h2 id="project-overview-heading">Visão geral</h2>
        <p>{project.details || 'A descrição detalhada ainda não foi publicada.'}</p>
        <CaseSummary info={info} />
      </section>
      <CaseEvidence info={info} />
      <ProjectGallery key={project.id} project={project} />
      <div className="project-case-bottom">
        <section aria-labelledby="project-deliverables-heading">
          <h2 id="project-deliverables-heading">Marcos e tecnologias</h2>
          {project.highlights.length > 0 ? <ul className="project-case-highlights">
            {project.highlights.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}
          </ul> : <p className="project-case-muted">Nenhum marco publicado.</p>}
          {project.technologies.length > 0 ? <ul className="project-tags" aria-label="Tecnologias utilizadas">
            {project.technologies.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}
          </ul> : <p className="project-case-muted">Tecnologias ainda não informadas.</p>}
        </section>
        <CaseTimeline updates={project.updates} />
      </div>
      <section className="project-case-references" aria-labelledby="project-reference-heading">
        <h2 id="project-reference-heading">Referências e código</h2>
        {references.length > 0 ? <ul>
          {references.map(([key, text, Icon]) => <li key={key}>
            <a href={project.links[key]} target="_blank" rel="noopener noreferrer" aria-label={`${text} (abre em nova aba)`}>
              <Icon size={19} aria-hidden="true" /> {text} <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </li>)}
        </ul> : <p className="project-case-muted">Nenhum link publicado.</p>}
      </section>
      {next && <a className="project-case-next" href={projectUrl(next.id)} onClick={(event) => onOpen(next, event)}>
        <span><small>Próximo projeto</small><strong>{next.name}</strong></span><ArrowUpRight size={22} aria-hidden="true" />
      </a>}
    </main>
  </div>;
}
