import { useState } from 'react';
import { Cloud, Code2, Cpu, Database, ImageOff, Network, Server, ShieldCheck, Terminal } from 'lucide-react';
import { mediaSrc } from '../site/assets.js';

const icons = { cloud: Cloud, code: Code2, cpu: Cpu, database: Database, network: Network, server: Server, shield: ShieldCheck, terminal: Terminal };

export function ProjectImage({ source, alt, loading = 'lazy' }) {
  const [failedSource, setFailedSource] = useState('');
  if (!source || source === failedSource) {
    return <span className="project-image-fallback"><ImageOff size={24} aria-hidden="true" /> Imagem indisponível</span>;
  }

  return <img src={mediaSrc(source)} alt={alt} loading={loading} decoding="async"
    referrerPolicy="no-referrer" onError={() => setFailedSource(source)} />;
}

export function ProjectVisual({ project, showImage = true }) {
  const Icon = icons[project.icon] ?? Terminal;

  return <div className="project-visual" data-symbol={project.icon}>
    {project.cover && showImage ? <ProjectImage source={project.cover} alt={`Capa de ${project.name}`} /> :
      <div className="project-visual-symbol" aria-hidden="true"><Icon size={62} strokeWidth={1.2} /></div>}
  </div>;
}

export function ProjectStatus({ status }) {
  return <span className="project-status" data-complete={status === 'Concluído'}>{status}</span>;
}

export function ProjectProgress({ progress }) {
  return <div className="project-progress">
    <div><span>Progresso</span><strong>{progress == null ? 'Não informado' : `${progress}%`}</strong></div>
    {progress != null && <progress max="100" value={progress} aria-label="Progresso do projeto" />}
  </div>;
}
