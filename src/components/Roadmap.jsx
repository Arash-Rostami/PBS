import { IconArt } from "./IconArt";
import { toLocalizedDigits } from "../lib/lang";
import { CardLine } from "./CardLine";
import { CARD_SCAN } from "../lib/ui";

const ARROW = "absolute z-10 w-7 h-7 rounded-lg border border-slate-700 bg-slate-950 flex items-center justify-center";

function Path({ d, height }) {
  return <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" fill="none" className="absolute inset-0 w-full h-full overflow-visible text-slate-500">
      <path d={d} stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" className="art-flow" />
    </svg>;
}

function RoadmapStep({ lang, step, icon, index, last }) {
  const row = Math.floor(index / 3);
  const back = row % 2 === 1;
  const turns = index % 3 === 2;
  const place = { "--row": Math.ceil((last + 1) / 3) - row, "--col": back ? 3 - index % 3 : index % 3 + 1, animationDelay: `${index * 0.25}s` };
  return <li className="art-step group relative flex sm:flex-col items-center gap-3 sm:gap-2 sm:h-32 sm:[grid-row:var(--row)] sm:[grid-column:var(--col)]" style={place}>
      {index < last && !turns && <span aria-hidden="true" className={`hidden sm:block absolute top-[21px] w-full h-0.5 ${back ? "right-1/2" : "left-1/2"}`}>
          <Path d={back ? "M100 1 H0" : "M0 1 H100"} height={2} />
          <span className={`${ARROW} -top-[13px] ${back ? "right-1/2 translate-x-1/2" : "left-1/2 -translate-x-1/2"}`}><IconArt name={back ? "chevron-left" : "chevron-right"} size="xs" className="art-beat" /></span>
        </span>}
      {index < last && turns && <span aria-hidden="true" className={`hidden sm:block absolute -top-[107px] h-[130px] w-[40%] ${back ? "right-1/2" : "left-1/2"}`}>
          <Path d={back ? "M100 99 H60 Q0 99 0 50 Q0 1 60 1 H100" : "M0 99 H40 Q100 99 100 50 Q100 1 40 1 H0"} height={100} />
          <span className={`${ARROW} top-1/2 -translate-y-1/2 ${back ? "-left-[14px]" : "-right-[14px]"}`}><IconArt name="chevron-up" size="xs" className="art-beat" /></span>
        </span>}
      <span className="road-lit relative z-10 shrink-0 w-11 h-11 rounded-full bg-slate-950 border-2 border-slate-600 flex items-center justify-center transition group-hover:scale-110 group-hover:border-slate-200" style={{ animationDelay: `${index}s` }}>
        <IconArt name={icon} size="md" />
        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-slate-200 text-slate-950 text-[10px] font-black flex items-center justify-center">{toLocalizedDigits(index + 1, lang)}</span>
      </span>
      <span dir={lang === "fa" ? "rtl" : "ltr"} className="flex-1 min-w-0 text-start sm:flex-none sm:max-w-[9rem] sm:text-center text-xs font-bold text-white leading-relaxed">{step}</span>
    </li>;
}

function MapArt() {
  return <svg aria-hidden="true" viewBox="0 0 120 110" fill="none" className="hidden lg:block w-full text-slate-500">
      <path d="M6 18 L42 8 L78 18 L114 8 V92 L78 102 L42 92 L6 102 Z" className="fill-slate-950" stroke="currentColor" strokeWidth="2" />
      <path d="M42 8 V92 M78 18 V102" stroke="currentColor" strokeDasharray="2 3" />
      <path d="M20 40 C26 90 58 82 44 62 C34 46 66 50 68 70 C72 96 84 30 66 34 C58 40 84 92 96 34" stroke="rgb(var(--theme-glow-rgb))" strokeWidth="2.5" strokeLinecap="round" className="art-flow" />
      {[[20, 40], [44, 62], [68, 70]].map(([x, y]) => <g key={x} className="art-nudge">
          <path d={`M${x} ${y} c-9-9-6-16 0-16 s9 7 0 16Z`} className="fill-slate-200" />
          <circle cx={x} cy={y - 10} r="2" className="fill-slate-950" />
        </g>)}
      <g className="art-beat text-slate-200" stroke="currentColor" strokeWidth="2">
        <circle cx="96" cy="34" r="10" />
        <circle cx="96" cy="34" r="4" />
      </g>
    </svg>;
}

function Roadmap({ lang, title, steps, icons }) {
  return <div className="space-y-4">
      <h2 className="text-xl font-black text-white text-center">{title}</h2>
      <div dir="ltr" className="glass-panel p-4 sm:pt-6 rounded-lg border border-slate-800 grid grid-cols-1 lg:grid-cols-[3fr_1fr] gap-4 items-center">
        <ol className="road-timeline grid grid-cols-1 sm:grid-cols-3 gap-y-3 sm:gap-y-0" style={{ "--road-dir": lang === "fa" ? "rtl" : "ltr" }}>
          {steps.map((step, index) => <RoadmapStep key={step} lang={lang} step={step} icon={icons[index]} index={index} last={steps.length - 1} />)}
        </ol>
        <MapArt />
      </div>
    </div>;
}

function StepCards({ lang, title, steps, icons }) {
  return <div className="space-y-4">
      <h2 className="text-xl font-black text-white text-center">{title}</h2>
      <ol className="stage-cards grid grid-cols-2 sm:grid-cols-3 gap-4">
        {steps.map((step, index) => <li key={step} className="art-step relative" style={{ animationDelay: `${index * 0.15}s` }}>
            <div className={`group relative h-full overflow-hidden glass-panel p-4 rounded-lg border border-slate-700 flex flex-col items-center gap-2 text-center ${CARD_SCAN} hover:bg-[var(--theme-accent-soft)]`}>
              <CardLine hover />
              <span aria-hidden="true" className="absolute top-1 end-2 text-4xl font-black text-slate-500 opacity-20 group-hover:opacity-50 transition">{toLocalizedDigits(index + 1, lang)}</span>
              <span className="road-lit icon-tile w-12 h-12" style={{ animationDelay: `${index}s` }}><IconArt name={icons[index]} size="lg" /></span>
              <span className="text-xs font-bold text-white leading-relaxed">{step}</span>
            </div>
            {index % 3 < 2 && index < steps.length - 1 && <IconArt name={lang === "fa" ? "chevron-left" : "chevron-right"} size="xs" className="art-beat hidden sm:block absolute top-1/2 -translate-y-1/2 -end-3.5 text-slate-400" />}
          </li>)}
      </ol>
    </div>;
}

function CheckPanel({ title, intro, items, icons, row }) {
  return <div className={`glass-panel rounded-lg border border-slate-700 ${row ? "p-4 space-y-3" : "p-5 sm:p-6 space-y-4"}`}>
      <div className="text-center space-y-1.5">
        <h2 className={`font-black text-white ${row ? "text-base" : "text-xl"}`}>{title}</h2>
        {intro && <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{intro}</p>}
      </div>
      <ul className={`stage-cards grid grid-cols-2 lg:grid-cols-4 ${row ? "gap-2" : "gap-3"}`}>
        {items.map((item, index) => <li key={item} className="art-step" style={{ animationDelay: `${index * 0.1}s` }}>
            <div className={`group relative h-full overflow-hidden flex items-center rounded-lg bg-slate-950 border border-slate-700 ${row ? "gap-2.5 p-2.5 text-start" : "flex-col gap-3 p-4 text-center"} ${CARD_SCAN} hover:bg-[var(--theme-accent-soft)]`}>
              <CardLine hover />
              <span className={`icon-tile shrink-0 group-hover:scale-110 transition-transform ${row ? "w-9 h-9" : "w-12 h-12"}`}><IconArt name={icons[index]} size={row ? "md" : "lg"} /></span>
              <span className={`font-semibold text-slate-200 leading-relaxed ${row ? "text-xs" : "text-[13px]"}`}>{item}</span>
            </div>
          </li>)}
      </ul>
    </div>;
}

export { CheckPanel, Roadmap, StepCards };
