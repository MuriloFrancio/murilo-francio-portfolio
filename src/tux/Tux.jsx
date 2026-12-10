import { useId, useRef, useState } from 'react';
import { EyeOff, MessageCircle, Pause, Play, Terminal, X } from 'lucide-react';
import { describeScene } from './behavior.js';
import useTuxBehavior from './useTuxBehavior.js';
import TuxSprite from './TuxSprite.jsx';
import './tux.css';

const preferenceKey = 'murilo-tux-preference';

function readPreference() {
  try {
    const saved = localStorage.getItem(preferenceKey);
    return ['hidden', 'paused'].includes(saved) ? saved : 'active';
  } catch {
    return 'active';
  }
}

export default function Tux({ section = 'inicio', project, terminalOpen = false, onTerminal }) {
  const [preference, setPreference] = useState(readPreference);
  const [popup, setPopup] = useState(false);
  const launcher = useRef(null);
  const id = useId();
  const enabled = preference !== 'hidden';
  const paused = preference === 'paused';
  const { pose, tip, terminal } = describeScene(section, project, terminalOpen);
  const sprite = useTuxBehavior({ enabled, paused, popup, pose, sceneKey: project?.id });

  function savePreference(next) {
    setPreference(next);
    try {
      localStorage.setItem(preferenceKey, next);
    } catch {
      // The control remains usable for the current visit.
    }
  }

  function closeTip() {
    setPopup(false);
    launcher.current?.focus();
  }

  function openTerminal() {
    setPopup(false);
    if (onTerminal) {
      onTerminal();
      return;
    }
    const panel = document.getElementById('terminal');
    panel?.scrollIntoView({ block: 'center' });
    panel?.querySelector('input')?.focus({ preventScroll: true });
  }

  return <aside className="tux" aria-label="Tux, mascote do portfólio" data-tux-paused={paused} onKeyDown={event => {
    if (event.key === 'Escape' && popup) {
      event.preventDefault();
      event.stopPropagation();
      closeTip();
    }
  }}>
    {enabled && <div className="tux-wanderer" ref={sprite} data-tux-state="sit"><TuxSprite /></div>}
    <div className="tux-dock">
      <button className="tux-launcher" type="button" ref={launcher}
        aria-label={enabled ? 'Dica do Tux' : 'Mostrar Tux'}
        aria-expanded={enabled ? popup : undefined}
        aria-controls={enabled && popup ? id : undefined}
        onClick={() => enabled ? setPopup(open => !open) : savePreference('active')}>
        <MessageCircle size={16} aria-hidden="true" />
        {enabled ? 'Tux' : 'Mostrar Tux'}
      </button>
      {enabled && popup && <section className="tux-tip" id={id} aria-label="Dica do Tux">
        <div className="tux-tip-heading">
          <strong>Dica do Tux</strong>
          <button type="button" className="tux-tip-dismiss" aria-label="Fechar dica" onClick={closeTip}>
            <X size={17} aria-hidden="true" />
          </button>
        </div>
        <p>{tip}</p>
        {terminal && <button type="button" className="tux-terminal" onClick={openTerminal}>
          <Terminal size={15} aria-hidden="true" />Abrir terminal
        </button>}
        <div className="tux-tip-settings">
          <button type="button" onClick={() => savePreference(paused ? 'active' : 'paused')}>
            {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
            {paused ? 'Retomar Tux' : 'Pausar Tux'}
          </button>
          <button type="button" onClick={() => { closeTip(); savePreference('hidden'); }}>
            <EyeOff size={15} aria-hidden="true" />Ocultar Tux
          </button>
        </div>
      </section>}
    </div>
  </aside>;
}
