import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Terminal } from 'lucide-react';
import { GITHUB, LINKEDIN, TECHNOLOGIES } from './profile.js';
import { projectUrl } from '../data/routes.js';

const suggestions = ['help', 'whoami', 'projects', 'stack'];
const initialLines = [
  { text: 'Consulte informações públicas e abra os estudos de caso.' },
  { text: 'Digite help para listar os comandos.', tone: 'tip' },
];

const normalize = value => value.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const output = (text, tone = '', href) => ({ text, tone, href });
const stack = () => TECHNOLOGIES.map(group => output(`${group.name} · ${group.words.join(', ')}`));
const about = () => [
  output('Murilo Francio · Ciência da Computação na UNIVALI', 'tip'),
  output('Cerca de dois anos de estágio em Redes de Computadores e Pesquisa e Desenvolvimento (P&D).'),
  output('Interesses em cibersegurança defensiva, Linux, redes e análise de dados.'),
];

const commands = new Map([
  ['help', () => [
    output('Perfil: whoami · about · experience · education · now', 'tip'),
    output('Portfólio: projects · project <id> · stack · skills · status · labs · timeline'),
    output('Contato: github · linkedin · contact'),
    output('Outros: interest <tema> · clear. Use ↑ e ↓ para acessar o histórico.'),
  ]],
  ['whoami', about], ['about', about],
  ['experience', () => [about()[1]]],
  ['education', () => [output('Graduação em Ciência da Computação na Universidade do Vale do Itajaí (UNIVALI).')]],
  ['stack', stack], ['skills', stack],
  ['projects', (_, { projects }) => [
    ...projects.map(project => output(`${project.id} · ${project.name} · ${project.status}`, '', projectUrl(project.id))),
    output(projects.length ? 'Use project <id> ou selecione um dos links.' : 'Nenhum projeto publicado.', 'tip'),
  ]],
  ['project', (argument, { projects, onProject }) => {
    if (!argument) return [output('Informe o identificador. Exemplo: project cloud-telescope.', 'error')];
    const exact = projects.find(project => project.id === argument || normalize(project.name) === argument);
    const matches = exact ? [exact] : projects.filter(project => normalize(project.name).includes(argument));
    if (matches.length === 1) {
      onProject(matches[0], undefined, { focusTarget: 'shell-input' });
      return [output(`Abrindo ${matches[0].name}.`, 'tip', projectUrl(matches[0].id))];
    }
    return matches.length
      ? [output(`Mais de um projeto encontrado. Use um ID: ${matches.map(project => project.id).join(', ')}.`, 'error')]
      : [output('Projeto não encontrado. Use projects para consultar os identificadores.', 'error')];
  }],
  ['status', (_, { projects }) => [
    output(`${projects.length} publicados · ${projects.filter(project => project.status === 'Em andamento').length} em andamento · ${projects.filter(project => project.status === 'Concluído').length} concluídos`, 'tip'),
  ]],
  ['labs', (_, { projects }) => {
    const labs = projects.filter(project => project.type === 'Laboratório');
    return labs.length ? labs.map(project => output(project.name, '', projectUrl(project.id))) : [output('Nenhum laboratório publicado.')];
  }],
  ['timeline', () => [output('Consultar atualizações dos projetos', '', '#atividade')]],
  ['interest', argument => {
    const groups = argument && TECHNOLOGIES.filter(group => [group.name, ...group.words].some(word => normalize(word).includes(argument)));
    return groups?.length ? groups.map(group => output(`${group.name} · ${group.words.join(', ')}`))
      : [output('Informe um tema. Exemplos: interest linux ou interest redes.')];
  }],
  ['now', () => [output('Estudos e projetos com foco em segurança defensiva, redes e análise de tráfego. Consulte o andamento com projects.')]],
  ['github', () => [output('GitHub · MuriloFrancio', '', GITHUB)]],
  ['linkedin', () => [output('LinkedIn · Murilo Francio', '', LINKEDIN)]],
  ['contact', () => [output('LinkedIn · Murilo Francio', '', LINKEDIN), output('GitHub · MuriloFrancio', '', GITHUB)]],
  ['sudo', () => [output('Comando indisponível. Use help para ver os comandos desta simulação.', 'error')]],
]);

export default function TerminalPanel({ projects, onProject, onUse }) {
  const [lines, setLines] = useState(initialLines);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const draft = useRef('');
  const log = useRef(null);
  const sequence = useRef(0);

  useEffect(() => {
    const element = log.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [lines]);

  function execute(raw) {
    const value = raw.trim();
    if (!value) return;
    const [verb, ...args] = normalize(value).split(/\s+/);
    setInput('');
    draft.current = '';
    setHistoryIndex(-1);
    setHistory(old => (old[0] === value ? old : [value, ...old].slice(0, 35)));
    if (verb === 'clear') {
      setLines([]);
      return;
    }
    const result = commands.get(verb)?.(args.join(' '), { projects, onProject }) ??
      [output(`Comando desconhecido: ${verb}. Digite help.`, 'error')];
    const entries = [output(`visitante:~$ ${value}`, 'command'), ...result]
      .map(line => ({ ...line, id: ++sequence.current }));
    setLines(old => [...old, ...entries].slice(-100));
  }

  function recall(event) {
    if (!history.length || !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    if (historyIndex === -1) draft.current = input;
    const index = Math.max(-1, Math.min(history.length - 1, historyIndex + (event.key === 'ArrowUp' ? 1 : -1)));
    setHistoryIndex(index);
    setInput(index < 0 ? draft.current : history[index]);
  }

  return <section id="terminal" className="terminal" aria-labelledby="terminal-title">
    <div className="terminal-header">
      <h2 id="terminal-title"><Terminal size={18} aria-hidden="true" /> Terminal do portfólio</h2>
      <span>Simulação</span>
    </div>
    <div className="terminal-log" ref={log} role="log" aria-live="polite" aria-label="Saída do terminal" tabIndex={0}>
      {lines.map((line, index) => <div className={`terminal-line ${line.tone || ''}`} key={line.id ?? `intro-${index}`}>
        {line.href?.startsWith('https://')
          ? <a href={line.href} target="_blank" rel="noopener noreferrer">{line.text} <ArrowUpRight size={13} aria-hidden="true" /><span className="sr-only"> (abre em nova aba)</span></a>
          : line.href ? <a href={line.href} onClick={event => {
            const project = projects.find(entry => projectUrl(entry.id) === line.href);
            if (project) onProject(project, event);
          }}>{line.text}</a> : line.text}
      </div>)}
    </div>
    <form className="terminal-form" onSubmit={event => { event.preventDefault(); execute(input); }}>
      <span aria-hidden="true">❯</span>
      <input id="shell-input" value={input} aria-label="Comando do terminal"
        onFocus={onUse} onChange={event => setInput(event.target.value)} onKeyDown={recall}
        autoComplete="off" autoCapitalize="off" spellCheck={false} maxLength={180} placeholder="help" />
      <button type="submit">Executar</button>
    </form>
    <div className="terminal-suggestions" aria-label="Sugestões de comandos">
      {suggestions.map(command => <button key={command} type="button" onClick={() => {
        onUse();
        execute(command);
      }}>{command}</button>)}
    </div>
  </section>;
}
