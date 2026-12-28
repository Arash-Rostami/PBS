import { FRAME } from "./IconArt";

const soft = { fill: "currentColor", fillOpacity: 0.1 };
const loop = { pathLength: 1, className: "art-draw art-loop" };

const SCENES = [
  <>
    <rect x="18" y="8" width="44" height="58" rx="5" {...soft} />
    <path d="M27 21h26" {...loop} />
    <path d="M27 31h26" {...loop} style={{ animationDelay: "0.3s" }} />
    <path d="M27 41h14" {...loop} style={{ animationDelay: "0.6s" }} />
    <g className="art-float">
      <circle cx="60" cy="46" r="13" {...soft} />
      <path d="M70 56l10 10" />
    </g>
  </>,
  <>
    <rect x="10" y="12" width="76" height="52" rx="6" {...soft} />
    <path d="M10 24h76" />
    <circle className="art-blink-light" cx="18" cy="18" r="1.5" />
    <path className="art-nudge" style={{ "--nx": "-3px" }} d="M32 36l-9 8 9 8" />
    <path className="art-nudge" style={{ "--nx": "3px" }} d="M64 36l9 8-9 8" />
    <path d="M53 33L43 55" {...loop} />
  </>,
  <>
    <g className="art-beat">
      <path d="M48 8l27 10v17c0 17-11 27-27 33-16-6-27-16-27-33V18z" {...soft} />
    </g>
    <path d="M35 37l9 9 18-19" {...loop} />
    <circle className="art-blink-light" cx="12" cy="24" r="2.5" />
    <circle className="art-blink-light" style={{ animationDelay: "0.8s" }} cx="85" cy="48" r="2.5" />
  </>,
  <>
    <g className="art-float">
      <path d="M48 7c11 8 14 20 10 35H38C34 27 37 15 48 7z" {...soft} />
      <circle cx="48" cy="24" r="5" />
      <path d="M38 33l-10 14h11M58 33l10 14H57" />
      <path className="art-breathe" style={{ transformOrigin: "top" }} d="M42 47q6 18 12 0" />
    </g>
    <path className="art-flow" d="M16 68h64" />
  </>
];

function StepArt({ step, className = "" }) {
  return <svg {...FRAME} viewBox="0 0 96 76" className={`home-art ${className}`}>{SCENES[step]}</svg>;
}

export { StepArt };
