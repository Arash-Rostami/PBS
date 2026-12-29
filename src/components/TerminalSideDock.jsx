import { pickLang, t, withText } from "../lib/lang";
import { IconArt } from "./IconArt";
import { StatusLed } from "./StatusLed";
import { Glide } from "./Glide";
import { SIDEBAR_NAV_ITEMS } from "../data/navigation";
import { viewUrl } from "../lib/views";
const TerminalSideDock = ({
  currentTab,
  onSelectTab,
  lang,
  theme,
  isDocked = true,
  onToggleDock,
  onOpenAdmin
}) => {
  const navItems = withText(lang, "content.nav", SIDEBAR_NAV_ITEMS);
  return <aside
    className={`relative z-20 flex flex-col items-center justify-between py-3 px-2 border-x transition select-none h-full ${theme === "light" ? "bg-slate-100/95 border-slate-300 text-slate-800" : "bg-[#10131b]/95 border-slate-800/80 text-slate-200"}`}
  >

      <button
    type="button"
    className="flex flex-col items-center gap-1 mb-2 cursor-pointer group"
    onClick={onToggleDock}
    aria-pressed={isDocked}
    aria-label={t(lang, "dock.pinned")}
    title={isDocked ? t(lang, "dock.undock") : t(lang, "dock.dock")}
  >
        <span className={`p-1.5 rounded-lg border flex items-center justify-center transition-colors ${theme === "light" ? "bg-slate-100 border-slate-300 group-hover:bg-slate-600/15" : "bg-slate-900 border-slate-800 group-hover:bg-slate-800"}`}>
          {pickLang(lang, isDocked ? <IconArt name="panel-right-close" still className={`transition-transform group-hover:scale-105 ${theme ==="light"? "text-slate-700":"text-slate-300"}`} /> : <IconArt name="panel-right-open" still className={`transition-transform group-hover:scale-105 ${theme ==="light"? "text-slate-700":"text-slate-300"}`} />, isDocked ? <IconArt name="panel-left-close" still className={`transition-transform group-hover:scale-105 ${theme ==="light"? "text-slate-700":"text-slate-300"}`} /> : <IconArt name="panel-left-open" still className={`transition-transform group-hover:scale-105 ${theme ==="light"? "text-slate-700":"text-slate-300"}`} />)}
        </span>
        <span className={`text-[9px] font-mono uppercase font-semibold tracking-tighter transition-opacity ${isDocked ? "opacity-80" : "opacity-60 group-hover:opacity-100"}`}>
          {isDocked ? t(lang, "dock.pinned") : t(lang, "dock.floating")}
        </span>
      </button>


      <nav aria-label={t(lang, "a11y.main_nav")} className="relative flex flex-col gap-1.5 mt-2 mb-auto w-full">
        {navItems.map((item) => {
    const isActive = currentTab === item.id;
    return <div key={item.id} className="relative group flex items-center justify-center">
              <a
      href={viewUrl(item.id)}
      onClick={(e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        onSelectTab(item.id);
      }}
      aria-current={isActive ? "page" : undefined}
      className={`relative w-10 h-10 sm:w-11 sm:h-11 rounded-lg flex items-center justify-center transition cursor-pointer ${isActive ? theme === "light" ? "bg-slate-300 border-2 border-slate-400 text-white font-bold shadow-md scale-105" : "bg-slate-200 border-2 border-white text-slate-950 font-bold shadow-[0_0_15px_rgba(var(--theme-glow-rgb),0.4)] scale-105" : theme === "light" ? "bg-white/80 hover:bg-slate-200 border border-slate-300 text-slate-700 hover:text-slate-950" : "bg-slate-900/80 hover:bg-slate-800/80 border border-slate-800 text-slate-400 hover:text-slate-100"}`}
      title={item.label}
      aria-label={item.label}
    >
                <IconArt name={item.icon} size="md" className={`transition-transform group-hover:scale-110 ${isActive ? theme === "light" ? "text-white" : "text-slate-950" : ""}`} />


                {isActive && <span className="absolute -top-0.5 -end-0.5 flex"><StatusLed /></span>}
              </a>


              <div
      aria-hidden="true"
      className={`absolute top-1/2 -translate-y-1/2 whitespace-nowrap z-50 pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition px-3 py-1.5 rounded-lg border text-xs font-mono font-medium shadow-xl flex items-center gap-2 ${t(lang, "dock.tip_side")} ${theme === "light" ? "bg-slate-900 text-white border-slate-800" : "bg-slate-900 text-slate-100 border-slate-700 shadow-[0_0_15px_rgba(0,0,0,0.8)]"}`}
    >
                <span className="text-[10px] opacity-60 font-mono">[{item.code}]</span>
                <span>{item.label}</span>
              </div>
            </div>;
  })}
        <Glide className={theme === "light" ? "bg-slate-300 !border-2 border-slate-400 shadow-md" : "bg-slate-200 !border-2 border-white shadow-[0_0_15px_rgba(var(--theme-glow-rgb),0.4)]"} />
      </nav>


      <div className="flex flex-col items-center gap-1 mt-2">
        <button
    type="button"
    onClick={onOpenAdmin}
    title={t(lang, "admin.title")}
    aria-label={t(lang, "admin.title")}
    className={`p-1.5 rounded-lg border flex items-center justify-center cursor-pointer transition-colors ${theme === "light" ? "bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-600/15" : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-100"}`}
  >
          <IconArt name="shield" size="xs" />
        </button>
        <StatusLed />
      </div>
    </aside>;
};
export {
  TerminalSideDock
};
