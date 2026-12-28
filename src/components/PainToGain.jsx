import { IconArt } from "./IconArt";
import { CardLine } from "./CardLine";

function PainToGain({ questionsTitle, questions, painIcons, gainsTitle, gains, gainIcons }) {
  const wide = gains.length > 4;
  return <section className="w-full space-y-3">
      <h2 className="text-base font-bold text-white text-center">{questionsTitle}</h2>
      <ul className={`grid grid-cols-2 gap-3 ${questions.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
        {questions.map((question, index) => <li key={question} className="art-step p-4 rounded-lg bg-slate-950 border border-dashed border-slate-700 hover:border-slate-400 transition flex flex-col items-center gap-2 text-center" style={{ animationDelay: `${index * 0.15}s` }}>
            <IconArt name={painIcons[index]} size="lg" />
            <span className="text-xs text-slate-300 leading-relaxed">{question}</span>
          </li>)}
      </ul>

      <IconArt name="chevron-down" size="lg" className="mx-auto" />

      <div className="relative overflow-hidden glass-panel p-5 rounded-lg border border-slate-700 space-y-4">
        <CardLine />
        <h2 className="text-xl font-black text-white text-center">{gainsTitle}</h2>
        <ul className={`grid grid-cols-1 gap-x-4 gap-y-3 ${wide ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
          {gains.map(({ title, text }, index) => <li key={text} className="group flex items-center gap-3 p-2 rounded-lg border border-transparent hover:border-[var(--theme-border)] hover:bg-[var(--theme-accent-soft)] transition">
              <span className="icon-tile w-10 h-10 group-hover:scale-110 transition-transform"><IconArt name={gainIcons[index]} size="md" /></span>
              <span className="text-xs text-slate-300 leading-relaxed">
                {title && <b className="block text-sm text-white">{title}</b>}
                {text}
              </span>
            </li>)}
        </ul>
      </div>
    </section>;
}

export { PainToGain };
