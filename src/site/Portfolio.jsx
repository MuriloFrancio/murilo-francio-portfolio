import { useEffect, useState } from 'react';
import { Activity, ArrowDown, ArrowUpRight, Code2, Database, Github, Linkedin, Menu, Network, Server, Terminal, X } from 'lucide-react';
import { ProjectCarousel } from '../projects/ProjectCarousel.jsx';
import { projectUrl } from '../data/routes.js';
import { GITHUB, LINKEDIN, NAV, TECHNOLOGIES } from './profile.js';
import { formatDate, mediaSrc } from './assets.js';
import TerminalPanel from './TerminalPanel.jsx';

const technologyIcons = [Network, Code2, Database, Server];

function ExternalLink({ href, children, className }) {
  return <a className={className} href={href} target="_blank" rel="noopener noreferrer">
    {children} <ArrowUpRight size={16} aria-hidden="true" /><span className="sr-only"> (abre em nova aba)</span>
  </a>;
}

function Heading({ id, kicker, children, summary }) {
  return <div className="section-heading">
    {kicker && <p className="kicker">{kicker}</p>}
    <h2 id={id}>{children}</h2>
    {summary && <p className="section-summary">{summary}</p>}
  </div>;
}

function Header({ section }) {
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    if (!menuOpen) return;
    function escape(event) {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      document.getElementById('nav-toggle')?.focus();
    }
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [menuOpen]);

  return <header className="site-header">
    <div className="container header-inner">
      <a className="brand" href="#inicio" onClick={() => setMenuOpen(false)}>
        <span className="brand-mark" aria-hidden="true">MF</span><span>Murilo Francio</span>
      </a>
      <button id="nav-toggle" type="button" className="nav-toggle" aria-expanded={menuOpen}
        aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'} aria-controls="main-nav" onClick={() => setMenuOpen(value => !value)}>
        {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
      </button>
      <nav id="main-nav" aria-label="Navegação principal" className={menuOpen ? 'site-nav is-open' : 'site-nav'}>
        {NAV.map(([id, name]) => <a key={id} href={`#${id}`} aria-current={section === id ? 'location' : undefined}
          onClick={() => {
            setMenuOpen(false);
            if (menuOpen) requestAnimationFrame(() => document.getElementById(id)?.focus({ preventScroll: true }));
          }}>{name}</a>)}
      </nav>
      <ExternalLink href={GITHUB} className="header-github"><Github size={16} aria-hidden="true" /> GitHub</ExternalLink>
    </div>
  </header>;
}

function Hero({ projects, profile, onProject, onTerminal }) {
  const [brokenPhoto, setBrokenPhoto] = useState(false);
  const complete = projects.filter(project => project.status === 'Concluído').length;
  const inProgress = projects.filter(project => project.status === 'Em andamento').length;

  function focusTerminal() {
    onTerminal();
    const field = document.getElementById('shell-input');
    field?.focus({ preventScroll: true });
    document.getElementById('terminal')?.scrollIntoView({ block: 'center' });
  }

  return <section className="hero" id="inicio" tabIndex={-1} data-portfolio-section aria-labelledby="inicio-titulo">
    <div className="container">
      <div className="hero-layout">
        <div className="hero-copy">
          <p className="kicker"><span /> Ciência da Computação <span className="kicker-divider">/</span> UNIVALI</p>
          <h1 id="inicio-titulo">Murilo <span>Francio</span></h1>
          <p className="hero-specialties">Cibersegurança <span>·</span> Redes <span>·</span> Desenvolvimento</p>
          <p className="hero-summary">Estudo como redes e sistemas se comportam na prática. Reúno aqui projetos acadêmicos e pessoais sobre análise de tráfego, segurança defensiva e construção de software.</p>
          <div className="hero-actions">
            <a className="primary-btn" href="#projetos">Explorar projetos <ArrowDown size={18} aria-hidden="true" /></a>
            <button type="button" className="secondary-btn" onClick={focusTerminal}>Abrir terminal <Terminal size={17} aria-hidden="true" /></button>
          </div>
        </div>
        <div className="hero-side">
          {profile.photo && !brokenPhoto && <img className="hero-photo" src={mediaSrc(profile.photo)}
            alt={profile.alt} width="88" height="88" decoding="async" onError={() => setBrokenPhoto(true)} />}
          <div className="hero-grid-decor" aria-hidden="true"><i /><i /><i /><b /><b /><b /></div>
          <TerminalPanel projects={projects} onProject={onProject} onUse={onTerminal} />
        </div>
      </div>
      <dl className="hero-stats">
        {[[projects.length, 'Projetos publicados'], [inProgress, 'Em andamento'], [complete, 'Concluídos']].map(([count, title]) =>
          <div key={title}><dt>{title}</dt><dd>{count}</dd></div>)}
      </dl>
    </div>
  </section>;
}

function About() {
  return <section className="site-section" id="sobre" tabIndex={-1} data-portfolio-section aria-labelledby="sobre-titulo">
    <div className="container about-layout">
      <Heading id="sobre-titulo" kicker="Sobre mim">Formação e experiência</Heading>
      <div className="about-copy">
        <p>Sou estudante de Ciência da Computação na Universidade do Vale do Itajaí (UNIVALI). Tenho cerca de dois anos de experiência de estágio nas áreas de Redes de Computadores e Pesquisa e Desenvolvimento (P&D).</p>
        <p>Tenho interesse em operações de segurança (SOC), Blue Team e Threat Hunting. Nos projetos, combino Linux, redes, infraestrutura e programação para investigar problemas e documentar o que encontrei.</p>
      </div>
    </div>
  </section>;
}

function Technologies() {
  return <section className="site-section" id="stack" tabIndex={-1} data-portfolio-section aria-labelledby="stack-titulo">
    <div className="container">
      <Heading id="stack-titulo" kicker="Ferramentas e conceitos" summary="Tecnologias usadas nos projetos e nos meus estudos.">Tecnologias</Heading>
      <ul className="technology-grid">
        {TECHNOLOGIES.map((group, index) => {
          const Icon = technologyIcons[index];
          return <li key={group.name}>
            <Icon size={23} aria-hidden="true" />
            <h3>{group.name}</h3>
            <ul className="technology-list">{group.words.map(word => <li key={word}>{word}</li>)}</ul>
          </li>;
        })}
      </ul>
    </div>
  </section>;
}

function ActivityLog({ projects, onProject }) {
  const updates = projects.flatMap(project => project.updates.map(entry => ({ ...entry, project })))
    .sort((first, second) => second.date.localeCompare(first.date)).slice(0, 10);
  return <section className="site-section" id="atividade" tabIndex={-1} data-portfolio-section aria-labelledby="atividade-titulo">
    <div className="container">
      <Heading id="atividade-titulo" kicker="Atividade" summary="Registros recentes dos projetos, em ordem de data.">Evolução documentada</Heading>
      {updates.length ? <ul className="activity-list">
        {updates.map(entry => <li key={`${entry.project.id}-${entry.id}`}>
          <a href={projectUrl(entry.project.id)} onClick={event => onProject(entry.project, event)}>
            <Activity size={18} aria-hidden="true" />
            {entry.date ? <time dateTime={entry.date}>{formatDate(entry.date)}</time> : <span>Sem data</span>}
            <span className="activity-note"><strong>{entry.project.name}</strong><span>{entry.text}</span></span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </li>)}
      </ul> : <p className="empty-note">Nenhuma atualização publicada.</p>}
    </div>
  </section>;
}

export default function Portfolio({ projects, profile, onProject, section, onTerminal }) {
  return <>
    <a href="#conteudo" className="skip-link">Pular para o conteúdo</a>
    <Header section={section} />
    <main id="conteudo" tabIndex={-1}>
      <Hero projects={projects} profile={profile} onProject={onProject} onTerminal={onTerminal} />
      <About />
      <Technologies />
      <section className="site-section projects-section" id="projetos" tabIndex={-1} data-portfolio-section aria-labelledby="projetos-titulo">
        <div className="container">
          <Heading id="projetos-titulo" kicker="Estudos de caso" summary="Conheça o contexto, o método e o que já foi documentado em cada projeto.">Projetos</Heading>
          <ProjectCarousel projects={projects} onOpen={onProject} />
        </div>
      </section>
      <ActivityLog projects={projects} onProject={onProject} />
      <section className="site-section" id="contato" tabIndex={-1} data-portfolio-section aria-labelledby="contato-titulo">
        <div className="container contact-panel">
          <Heading id="contato-titulo" summary="Para conversar sobre projetos, pesquisa ou oportunidades na área de tecnologia.">Contato</Heading>
          <div className="contact-links">
            <ExternalLink className="primary-btn" href={LINKEDIN}><Linkedin size={19} aria-hidden="true" /> LinkedIn</ExternalLink>
            <ExternalLink className="secondary-btn" href={GITHUB}><Github size={19} aria-hidden="true" /> GitHub</ExternalLink>
          </div>
        </div>
      </section>
    </main>
    <footer className="site-footer"><div className="container">
      <span>© {new Date().getFullYear()} Murilo Francio</span>
      <a href="#inicio">Voltar ao início ↑</a>
    </div></footer>
  </>;
}
