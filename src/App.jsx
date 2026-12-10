import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { projects, profile } from 'virtual:portfolio-public';
import { projectIdFromHash, projectUrl } from './data/routes.js';
import ProjectCaseStudy from './projects/ProjectCaseStudy.jsx';
import Portfolio from './site/Portfolio.jsx';
import Tux from './tux/Tux.jsx';

const editor = import.meta.env.DEV
  ? { matches: hash => /^#\/console\/?$/.test(hash), View: lazy(() => import('./editor/Editor.jsx')) }
  : null;
const homeTitle = 'Murilo Francio | Portfólio de cibersegurança e redes';
const isHome = hash => !hash.startsWith('#/') || hash === '#/';
const getHash = () => window.location.hash;

function useActiveSection(enabled) {
  const [section, setSection] = useState('inicio');
  useEffect(() => {
    if (!enabled || !('IntersectionObserver' in window)) return;
    const elements = [...document.querySelectorAll('[data-portfolio-section]')];
    let observer;
    function observe() {
      observer?.disconnect();
      const height = window.innerHeight;
      observer = new IntersectionObserver(entries => {
        const active = entries.find(entry => entry.isIntersecting);
        if (active) setSection(active.target.id);
      }, { rootMargin: `-${Math.round(height * .22)}px 0px -${Math.round(height * .68)}px 0px` });
      elements.forEach(element => observer.observe(element));
    }
    observe();
    window.addEventListener('resize', observe);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', observe);
    };
  }, [enabled]);
  return section;
}

function MissingPage({ onClose }) {
  return <main className="container route-message" id="pagina-indisponivel">
    <h1 tabIndex={-1}>Página não encontrada</h1>
    <p>Confira os estudos de caso disponíveis no portfólio.</p>
    <a href="#projetos" className="primary-btn" onClick={onClose}>Ver projetos</a>
  </main>;
}

export default function App() {
  const [hash, setHash] = useState(getHash);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const returnPoint = useRef(null);
  const fromRoute = useRef(null);
  const terminalTimer = useRef(null);
  const home = isHome(hash);
  const editorOpen = editor?.matches(hash);
  const project = projects.find(entry => entry.id === projectIdFromHash(hash));
  const section = useActiveSection(home);

  useEffect(() => {
    function syncLocation() { setHash(getHash()); }
    window.addEventListener('hashchange', syncLocation);
    window.addEventListener('popstate', syncLocation);
    return () => {
      clearTimeout(terminalTimer.current);
      window.removeEventListener('hashchange', syncLocation);
      window.removeEventListener('popstate', syncLocation);
    };
  }, []);

  useLayoutEffect(() => {
    const previous = fromRoute.current;
    const firstLoad = previous === null;
    fromRoute.current = hash;
    document.title = project ? `${project.name} | Murilo Francio` : homeTitle;
    if (home) {
      if (previous && !isHome(previous) && returnPoint.current?.hash === hash) {
        const { y, node, focusTarget, restorePosition, scrollRestoration } = returnPoint.current;
        returnPoint.current = null;
        const target = focusTarget ? document.getElementById(focusTarget) : node;
        let observer;
        let focusFrame;
        function restoreFocus() {
          const inactiveSlide = target?.closest('[data-project-slide][inert]');
          if (inactiveSlide) {
            observer = new MutationObserver(() => {
              if (inactiveSlide.inert) return;
              observer.disconnect();
              target.focus({ preventScroll: true });
            });
            observer.observe(inactiveSlide, { attributes: true, attributeFilter: ['inert'] });
          } else {
            target?.focus({ preventScroll: true });
          }
        }
        // Restore the viewport after native history handling, then let the carousel update its active slide.
        const frame = window.requestAnimationFrame(() => {
          if (!restorePosition?.()) window.scrollTo({ top: y, behavior: 'instant' });
          window.history.scrollRestoration = scrollRestoration;
          focusFrame = window.requestAnimationFrame(() => {
            focusFrame = window.requestAnimationFrame(restoreFocus);
          });
        });
        return () => {
          window.cancelAnimationFrame(frame);
          window.cancelAnimationFrame(focusFrame);
          observer?.disconnect();
        };
      } else if (firstLoad || (previous && !isHome(previous))) {
        const anchor = hash.slice(1);
        const target = document.getElementById(anchor || 'inicio');
        target?.scrollIntoView({ behavior: 'instant' });
        if (!firstLoad) target?.focus({ preventScroll: true });
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
      document.querySelector('main:not([hidden] main) h1')?.focus({ preventScroll: true });
    }
  }, [hash, home, project]);

  function navigate(target, replace = false) {
    if (replace) window.history.replaceState(null, '', target);
    else window.history.pushState(null, '', target);
    setHash(getHash());
  }

  function followsNativeLink(event) {
    return event && (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey ||
      event.shiftKey || (event.button != null && event.button !== 0));
  }

  function openProject(next, event, options = {}) {
    if (followsNativeLink(event)) return;
    event?.preventDefault?.();
    if (home) {
      returnPoint.current = {
        hash: getHash(), y: window.scrollY, node: event?.currentTarget || document.activeElement,
        focusTarget: options.focusTarget, restorePosition: options.restorePosition,
        scrollRestoration: window.history.scrollRestoration,
      };
      window.history.scrollRestoration = 'manual';
    }
    navigate(projectUrl(next.id), !home && Boolean(returnPoint.current));
    if (home) window.history.scrollRestoration = returnPoint.current.scrollRestoration;
  }

  function closeProject(event) {
    if (followsNativeLink(event)) return;
    event?.preventDefault?.();
    if (returnPoint.current) window.history.back();
    else navigate('#projetos', true);
  }

  function activateTerminal() {
    setTerminalOpen(true);
    clearTimeout(terminalTimer.current);
    terminalTimer.current = setTimeout(() => setTerminalOpen(false), 14000);
  }

  function focusTerminal() {
    activateTerminal();
    document.getElementById('terminal')?.scrollIntoView({ block: 'center' });
    document.getElementById('shell-input')?.focus({ preventScroll: true });
  }

  if (editorOpen) {
    const Editor = editor.View;
    return <Suspense fallback={<div role="status" className="container route-message">Carregando editor local…</div>}>
      <Editor onExit={() => navigate('#inicio')} />
    </Suspense>;
  }

  return <>
    <div hidden={!home} inert={!home}>
      <Portfolio projects={projects} profile={profile} onProject={openProject} section={section} onTerminal={activateTerminal} />
    </div>
    {!home && (project
      ? <ProjectCaseStudy key={project.id} project={project} projects={projects} onClose={closeProject} onOpen={openProject} />
      : <MissingPage onClose={closeProject} />)}
    {(home || project) && <Tux section={section} project={project} terminalOpen={home && terminalOpen} onTerminal={home ? focusTerminal : undefined} />}
  </>;
}
