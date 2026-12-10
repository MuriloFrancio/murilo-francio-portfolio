import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Expand, Image, X } from 'lucide-react';
import { ProjectImage } from './projectMedia.jsx';

export default function ProjectGallery({ project }) {
  const [selected, setSelected] = useState(0);
  const dialog = useRef(null);
  const gallery = project.media ?? [];
  const images = project.cover && !gallery.some(({ url }) => url === project.cover)
    ? [{ id: 'cover', url: project.cover, title: 'Capa do projeto', alt: `Capa de ${project.name}` }, ...gallery]
    : gallery;
  const current = images[selected];
  const imageTitle = current?.title || `Imagem ${selected + 1}`;

  const move = (offset) => setSelected((index) => (index + offset + images.length) % images.length);
  const navigateByKey = (event) => {
    if (images.length < 2) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }
  };

  return <section className="project-case-gallery" aria-labelledby="project-gallery-heading">
    <h2 id="project-gallery-heading">Galeria</h2>
    {current ? <>
      <figure>
        <button type="button" className="project-gallery-frame" onClick={() => dialog.current.showModal()} aria-label={`Ampliar imagem: ${imageTitle}`}>
          <ProjectImage source={current.url} alt={current.alt || imageTitle} />
          <span className="project-gallery-expand"><Expand size={16} aria-hidden="true" /> Ampliar imagem</span>
        </button>
        <figcaption aria-live="polite"><strong>{imageTitle}</strong>{current.caption && <span>{current.caption}</span>}</figcaption>
      </figure>
      {images.length > 1 && <div className="project-gallery-thumbs" role="group" aria-label="Selecionar imagem">
        {images.map((entry, index) => <button type="button" key={`${entry.id}-${index}`} aria-current={index === selected ? 'true' : undefined}
          aria-label={`Ver imagem ${index + 1}${entry.title ? ` — ${entry.title}` : ''}`} onClick={() => setSelected(index)}>
          <ProjectImage source={entry.url} alt="" />
        </button>)}
      </div>}
      <dialog ref={dialog} className="project-lightbox" aria-label="Imagem ampliada" onKeyDown={navigateByKey}
        onClick={(event) => { if (event.currentTarget === event.target) dialog.current.close(); }}>
        <div className="project-lightbox-content">
          <button type="button" className="project-lightbox-close" onClick={() => dialog.current.close()} aria-label="Fechar imagem"><X size={22} aria-hidden="true" /></button>
          <div className="project-lightbox-image"><ProjectImage source={current.url} alt={current.alt || imageTitle} loading="eager" /></div>
          <div className="project-lightbox-controls">
            {images.length > 1 && <button type="button" onClick={() => move(-1)} aria-label="Imagem anterior"><ArrowLeft size={19} aria-hidden="true" /></button>}
            <span aria-live="polite">{imageTitle} · {selected + 1} de {images.length}</span>
            {images.length > 1 && <button type="button" onClick={() => move(1)} aria-label="Próxima imagem"><ArrowRight size={19} aria-hidden="true" /></button>}
          </div>
        </div>
      </dialog>
    </> : <p className="project-empty"><Image size={21} aria-hidden="true" /> Nenhuma imagem publicada.</p>}
  </section>;
}
