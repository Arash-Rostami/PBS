import { IconArt } from "./IconArt";
import { CardLine } from "./CardLine";
import { DecodeTitle } from "./DecodeTitle";

function SlideHero({ icon, chip, title, body, children, below }) {
  return <section className="relative glass-panel p-5 sm:p-6 rounded-lg border border-slate-700 overflow-hidden w-full">
      <CardLine />
      <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-slate-400/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-xs font-mono">
            <IconArt name={icon} className="animate-pulse" />
            <span>{chip}</span>
          </div>
          <div className="flex flex-wrap gap-2 justify-center sm:justify-start">{children}</div>
        </div>

        <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-white leading-tight tracking-tight"><DecodeTitle text={title} /></h1>
        <p className="text-xs text-slate-300 leading-relaxed hover-electric-vibrate font-sans">{body}</p>
        {below}
      </div>
    </section>;
}

export { SlideHero };
