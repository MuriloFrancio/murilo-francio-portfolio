import { useId } from 'react';

export default function TuxSprite() {
  const id = useId();

  return <svg className="tux-sprite" viewBox="0 0 96 106" width="62" height="68" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={`${id}-coat`} x2=".9" y2="1">
        <stop stopColor="#3d5273" />
        <stop offset=".55" stopColor="#13263f" />
        <stop offset="1" stopColor="#0b1525" />
      </linearGradient>
      <linearGradient id={`${id}-belly`} x2=".35" y2="1">
        <stop stopColor="#f1f8ff" />
        <stop offset="1" stopColor="#adc8df" />
      </linearGradient>
      <linearGradient id={`${id}-amber`} x2=".25" y2="1">
        <stop stopColor="#ffd98a" />
        <stop offset="1" stopColor="#df8d42" />
      </linearGradient>
    </defs>
    <ellipse className="tux-sprite-shadow" cx="48" cy="96" rx="31" ry="5" fill="#070b16" />
    <g className="tux-sprite-character">
      <g fill={`url(#${id}-amber)`} stroke="#6c492e" strokeWidth="1.3">
        <path className="tux-foot-left" d="M39 81c-8-3-18 1-23 7-4 6 4 8 12 8 9 0 16-3 17-8 0-3-2-6-6-7Z" />
        <path className="tux-foot-right" d="M57 81c8-3 18 1 23 7 4 6-4 8-12 8-9 0-16-3-17-8 0-3 2-6 6-7Z" />
      </g>
      <g fill={`url(#${id}-coat)`} stroke="#60799d" strokeWidth="1.35" strokeLinejoin="round">
        <path className="tux-wing-left" d="M28 47C20 47 12 58 12 74c0 6 5 7 9 3l15-14Z" />
        <path className="tux-wing-right" d="M68 47c8 0 16 11 16 27 0 6-5 7-9 3L60 63Z" />
        <path d="M48 13c-15 0-24 11-24 29-3 7-6 18-5 27 1 13 11 22 29 22s28-9 29-22c1-9-2-20-5-27 0-18-9-29-24-29Z" />
      </g>
      <path d="M29 39c1-11 6-17 13-20" fill="none" stroke="#9bbadc" strokeWidth="2" strokeLinecap="round" opacity=".55" />
      <path d="M48 46c-13-6-25 7-24 24 1 12 9 18 24 18s23-6 24-18c1-17-11-30-24-24Z" fill={`url(#${id}-belly)`} />
      <path className="tux-wing-line" d="M61 79c-5 3-10 4-15 3" fill="none" stroke="#7aa0bd" strokeWidth="1.4" strokeLinecap="round" opacity=".65" />
      <g className="tux-eyes">
        <ellipse cx="39" cy="37" rx="9" ry="10.5" fill="#f1f8ff" />
        <ellipse cx="57" cy="37" rx="9" ry="10.5" fill="#f1f8ff" />
        <g className="tux-pupils" fill="#142238">
          <ellipse cx="41" cy="38.5" rx="3.5" ry="4.8" />
          <ellipse cx="59" cy="38.5" rx="3.5" ry="4.8" />
          <circle cx="42" cy="37" r="1.1" fill="#fff" />
          <circle cx="60" cy="37" r="1.1" fill="#fff" />
        </g>
      </g>
      <path className="tux-eyes-asleep" d="M34 39q5 5 10 0m8 0q5 5 10 0" fill="none" stroke="#a9bdd4" strokeWidth="2" strokeLinecap="round" />
      <path d="M37 45q11-7 22 0l-6 7c-3 3-7 3-10 0Z" fill={`url(#${id}-amber)`} stroke="#915b33" strokeWidth="1.15" strokeLinejoin="round" />
    </g>
    <g className="tux-sparkles" fill="none" stroke="#8cd7f8" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d="M77 16v8m-4-4h8M87 29v6m-3-3h6M19 16v6m-3-3h6" />
    </g>
    <path className="tux-dream" d="M69 15h7l-7 7h7m3-12h5l-5 5h5" fill="none" stroke="#b5bcf4" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}
