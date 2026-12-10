const terminalTip = 'Digite help no terminal para ver os comandos disponíveis.';

const sectionTips = {
  inicio: 'Olá! Sou o Tux. Quer explorar o portfólio? Comece pelos projetos ou pelo terminal.',
  sobre: 'Nesta seção você encontra a formação e a experiência do Murilo em redes e P&D.',
  stack: 'Comece por Linux e redes para conhecer as ferramentas usadas nos projetos.',
  projetos: 'Abra um cartão para ler o estudo de caso e acompanhar o histórico do projeto.',
  atividade: 'Confira as atualizações registradas para cada projeto ao longo do tempo.',
  contato: 'O GitHub reúne os repositórios públicos. Para conversar, use o LinkedIn.',
  terminal: terminalTip,
};

export function describeScene(section, project, terminalOpen) {
  if (project?.status === 'Concluído') {
    return { pose: 'celebrate', tip: 'Projeto concluído! Confira as etapas registradas no estudo de caso.' };
  }
  if (project) {
    return { pose: 'point', tip: 'Veja o objetivo do projeto e acompanhe as etapas no histórico.' };
  }
  if (section === 'terminal' || (section === 'inicio' && terminalOpen)) {
    return { pose: 'point', tip: terminalTip, terminal: true };
  }

  const currentSection = Object.hasOwn(sectionTips, section) ? section : 'inicio';
  const pose = { inicio: 'wave', stack: 'look', projetos: 'point' }[currentSection] ?? 'idle';
  return { pose, tip: sectionTips[currentSection], terminal: currentSection === 'inicio' };
}

export const home = { x: 0, y: 0 };

const destinations = [
  home,
  { x: -46, y: 0 },
  { x: -108, y: -6 },
  { x: -172, y: 0 },
  { x: -230, y: -8 },
  { x: 0, y: -77 },
  { x: -51, y: -77 },
  { x: -112, y: -83 },
  { x: 0, y: -158 },
];

export const restingPhases = [
  { pose: 'look', delay: 2300 },
  { pose: 'walk', delay: 4200 },
  { pose: 'sit', delay: 6000 },
  { pose: 'walk', delay: 3900 },
  { pose: 'sleep', delay: 7600 },
];

const obstruction = 'a, button, input, label, textarea, select, h1, h2, h3, p, pre, img, figure, [role="log"], [data-tux-obstacle]';

export function chooseDestination(available, current, center, pointer) {
  const distance = target => Math.hypot(target.x - current.x, target.y - current.y);
  const candidates = available.filter(target => distance(target) > 27 && distance(target) <= 205);
  if (!pointer) {
    return candidates[Math.floor(Math.random() * candidates.length)] ?? current;
  }

  const distanceFromPointer = target => Math.hypot(
    center.x + target.x - current.x - pointer.x,
    center.y + target.y - current.y - pointer.y,
  );
  return candidates.reduce((farthest, target) => (
    distanceFromPointer(target) > distanceFromPointer(farthest) ? target : farthest
  ), current);
}

export function freeDestinations(rect, current) {
  const center = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  const points = [[0, 0], [-17, -21], [17, -21], [-17, 20], [17, 20]];
  return destinations.filter(target => points.every(([dx, dy]) => {
    const x = center.x + target.x - current.x + dx;
    const y = center.y + target.y - current.y + dy;
    if (x < 0 || x >= document.documentElement.clientWidth || y < 64 || y >= window.innerHeight) {
      return false;
    }
    return !document.elementsFromPoint(x, y).some(element => element.closest(obstruction) && !element.closest('.tux'));
  }));
}
