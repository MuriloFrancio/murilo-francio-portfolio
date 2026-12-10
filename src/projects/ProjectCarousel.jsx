import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { projectUrl } from '../data/routes.js';
import { ProjectProgress, ProjectStatus, ProjectVisual } from './projectMedia.jsx';
import './projects.css';

const clamp = (position, last) => Math.max(0, Math.min(last, position));
const lastProjectHold = 0.4;

function stickyGeometry(track, panel, last) {
  const style = window.getComputedStyle(panel);
  if (style.position !== 'sticky') return null;

  const start = window.scrollY + track.getBoundingClientRect().top - parseFloat(style.top);
  const runway = track.getBoundingClientRect().height - panel.getBoundingClientRect().height;
  return { start, step: Math.max(1, runway / (last + lastProjectHold)) };
}

function ProjectCard({ project, onOpen, showImage }) {
  return <article className="project-card">
    <ProjectVisual project={project} showImage={showImage} />
    <div className="project-card__body">
      <div className="project-card__meta"><span>{project.category || project.type}</span><ProjectStatus status={project.status} /></div>
      <h3>{project.name}</h3>
      <p>{project.summary || 'Resumo ainda não publicado.'}</p>
      {project.technologies.length > 0 && <ul className="project-tags" aria-label="Tecnologias em destaque">
        {project.technologies.slice(0, 4).map((technology, index) => <li key={`${technology}-${index}`}>{technology}</li>)}
      </ul>}
      <div className="project-card__footer">
        <ProjectProgress progress={project.progress} />
        <a className="project-card__link" href={projectUrl(project.id)} onClick={(event) => onOpen(project, event)} aria-label={`Ler estudo de caso de ${project.name}`}>
          Ler estudo de caso <ArrowUpRight size={17} aria-hidden="true" />
        </a>
      </div>
    </div>
  </article>;
}

export function ProjectCarousel({ projects, onOpen }) {
  const trackRef = useRef(null);
  const panelRef = useRef(null);
  const stageRef = useRef(null);
  const [active, setActive] = useState(0);
  const last = Math.max(0, projects.length - 1);
  const current = clamp(active, last);

  useEffect(() => {
    const track = trackRef.current;
    const panel = panelRef.current;
    const stage = stageRef.current;
    if (!track || !last) return undefined;

    let frame = 0;
    let renderedPosition = NaN;
    let wasSticky = false;
    const update = () => {
      frame = 0;
      if (!stage.clientWidth) return;
      const geometry = stickyGeometry(track, panel, last);
      if (!geometry && wasSticky) {
        stage.scrollLeft = clamp(Math.round(renderedPosition), last) * stage.clientWidth;
      }
      wasSticky = Boolean(geometry);

      const raw = geometry ? (window.scrollY - geometry.start) / geometry.step : stage.scrollLeft / stage.clientWidth;
      const position = clamp(raw, last);
      if (position === renderedPosition) return;

      const index = Math.round(position);
      const focusedSlide = document.activeElement?.closest('[data-project-slide]');
      if (focusedSlide?.parentElement === stage && Number(focusedSlide.dataset.projectSlide) !== index) {
        stage.focus({ preventScroll: true });
      }
      renderedPosition = position;
      if (geometry) stage.style.setProperty('--project-position', String(position));
      setActive(index);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    const preferences = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sizeObserver = new ResizeObserver(schedule);
    sizeObserver.observe(track);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    stage.addEventListener('scroll', schedule, { passive: true });
    preferences.addEventListener('change', schedule);
    return () => {
      sizeObserver.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      stage.removeEventListener('scroll', schedule);
      preferences.removeEventListener('change', schedule);
      window.cancelAnimationFrame(frame);
    };
  }, [last]);

  function scrollToCard(index, behavior) {
    const stage = stageRef.current;
    if (!stage || !last) return false;
    const geometry = stickyGeometry(trackRef.current, panelRef.current, last);
    if (geometry) {
      window.scrollTo({ top: geometry.start + index * geometry.step, behavior });
      return true;
    }
    stage.scrollTo({ left: index * stage.clientWidth, behavior });
    return false;
  }

  const select = (index) => {
    const target = clamp(index, last);
    if (target === current) return;
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
    scrollToCard(target, behavior);
  };

  const navigateByKey = (event) => {
    if (!last || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const choices = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: last };
    if (!Object.hasOwn(choices, event.key)) return;

    event.preventDefault();
    select(choices[event.key]);
  };

  if (!projects.length) return <p className="project-empty">Nenhum projeto publicado.</p>;

  return <div className="project-carousel-track" ref={trackRef} data-sequence={last > 0}
    style={{ '--project-steps': last, '--project-hold': lastProjectHold }}>
    <div className="project-carousel-panel" ref={panelRef} role="region" aria-label="Projetos publicados" aria-roledescription="carrossel">
      {last > 0 && <div className="project-carousel-bar">
        <div className="project-carousel-guide"><ArrowDown size={16} aria-hidden="true" /><span>Role para percorrer os projetos</span></div>
        <div className="project-carousel-controls">
          <button type="button" onClick={() => select(current - 1)} aria-disabled={current === 0} aria-controls="projetos-cartoes" aria-label="Projeto anterior"><ArrowLeft size={18} aria-hidden="true" /></button>
          <span className="project-carousel-position" role="status">{current + 1} de {projects.length}</span>
          <button type="button" onClick={() => select(current + 1)} aria-disabled={current === last} aria-controls="projetos-cartoes" aria-label="Próximo projeto"><ArrowRight size={18} aria-hidden="true" /></button>
        </div>
      </div>}
      <div className="project-carousel-stage" id="projetos-cartoes" ref={stageRef}
        role="group" aria-label="Cartões de projetos" tabIndex={last ? 0 : undefined} onKeyDown={navigateByKey}>
        {projects.map((project, index) => <div className="project-carousel-slide" key={project.id} data-project-slide={index}
          data-current={current === index} inert={current !== index} style={{ '--project-index': index }}>
          <ProjectCard project={project} showImage={Math.abs(current - index) <= 1}
            onOpen={(selected, event) => onOpen(selected, event, { restorePosition: () => scrollToCard(index, 'instant') })} />
        </div>)}
      </div>
      {last > 0 && last < 12 && <div className="project-carousel-markers" role="group" aria-label="Selecionar projeto">
        {projects.map((project, index) => <button type="button" key={project.id} onClick={() => select(index)}
          aria-label={`Exibir ${project.name}`} aria-controls="projetos-cartoes" aria-current={current === index ? 'true' : undefined}><span /></button>)}
      </div>}
    </div>
  </div>;
}
