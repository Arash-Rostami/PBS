import { pickLang, t, withText } from "../lib/lang";
import {
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  ShieldCheck
} from "lucide-react";
import { SIDEBAR_NAV_ITEMS } from "../data/navigation";
const TerminalSideDock = ({
  currentTab,
  onSelectTab,
  lang,
  theme,
  isGlitching,
  isDocked = true,
  onToggleDock
}) => {
  const navItems = withText(lang, "content.nav", SIDEBAR_NAV_ITEMS);
  return <aside
    className={`relative z-20 flex flex-col items-center justify-between py-3 px-2 border-x transition-all duration-300 select-none h-full ${theme === "light" ? "bg-slate-100/95 border-slate-300 text-slate-800" : "bg-[#10131b]/95 border-slate-800/80 text-slate-200"}`}
  >

      <button
    type="button"
    className="flex flex-col items-center gap-1 mb-2 cursor-pointer group focus:outline-none"
    onClick={onToggleDock}
    title={isDocked ? t(lang, "dock.undock") : t(lang, "dock.dock")}
  >
        <div className={`p-1.5 rounded-lg border flex items-center justify-center transition-colors ${theme === "light" ? "bg-slate-100 border-slate-300 group-hover:bg-slate-600/15" : "bg-slate-900 border-slate-800 group-hover:bg-slate-800"}`}>
          {pickLang(lang, isDocked ? <PanelRightClose className={`w-4 h-4 transition-transform group-hover:scale-105 ${theme === "light" ? "text-slate-700" : "text-slate-300"}`} /> : <PanelRightOpen className={`w-4 h-4 transition-transform group-hover:scale-105 ${theme === "light" ? "text-slate-700" : "text-slate-300"}`} />, isDocked ? <PanelLeftClose className={`w-4 h-4 transition-transform group-hover:scale-105 ${theme === "light" ? "text-slate-700" : "text-slate-300"}`} /> : <PanelLeftOpen className={`w-4 h-4 transition-transform group-hover:scale-105 ${theme === "light" ? "text-slate-700" : "text-slate-300"}`} />)}
        </div>
        <span className={`text-[9px] font-mono uppercase font-semibold tracking-tighter transition-opacity ${isDocked ? "opacity-80" : "opacity-60 group-hover:opacity-100"}`}>
          {isDocked ? t(lang, "dock.pinned") : t(lang, "dock.floating")}
        </span>
      </button>


      <nav className="flex flex-col gap-1.5 my-auto w-full">
        {navItems.map((item) => {
    const Icon = item.icon;
    const isActive = currentTab === item.id;
    return <div key={item.id} className="relative group flex items-center justify-center">
              <button
      onClick={() => onSelectTab(item.id)}
      disabled={isGlitching}
      className={`relative w-10 h-10 sm:w-11 sm:h-11 rounded-lg flex items-center justify-center transition-all duration-200 cursor-pointer ${isActive ? theme === "light" ? "bg-slate-300 border-2 border-slate-400 text-white font-bold shadow-md scale-105" : "bg-slate-200 border-2 border-white text-slate-950 font-bold shadow-[0_0_15px_rgba(255,255,255,0.4)] scale-105" : theme === "light" ? "bg-white/80 hover:bg-slate-200 border border-slate-300 text-slate-700 hover:text-slate-950" : "bg-slate-900/80 hover:bg-slate-800/80 border border-slate-800 text-slate-400 hover:text-slate-100"}`}
      title={item.label}
    >
                <Icon className={`w-4 h-4 sm:w-5 sm:h-5 transition-transform group-hover:scale-110 ${isActive ? theme === "light" ? "text-white" : "text-slate-950" : ""}`} />


                {isActive && <span className={`absolute -top-0.5 -end-0.5 w-2.5 h-2.5 rounded-full border ${theme === "light" ? "bg-slate-900 border-white" : "bg-slate-200 border-slate-900 shadow-[0_0_8px_rgba(255,255,255,0.8)]"}`} />}
              </button>


              <div
      className={`absolute top-1/2 -translate-y-1/2 whitespace-nowrap z-50 pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-200 px-3 py-1.5 rounded-lg border text-xs font-mono font-medium shadow-xl flex items-center gap-2 ${t(lang, "dock.tip_side")} ${theme === "light" ? "bg-slate-900 text-white border-slate-800" : "bg-slate-900 text-slate-100 border-slate-700 shadow-[0_0_15px_rgba(0,0,0,0.8)]"}`}
    >
                <span className="text-[10px] opacity-60 font-mono">[{item.code}]</span>
                <span>{item.label}</span>
              </div>
            </div>;
  })}
      </nav>


      <div className="flex flex-col items-center gap-1 mt-2">
        <div className={`p-1.5 rounded-lg border flex items-center justify-center ${theme === "light" ? "bg-slate-100 border-slate-300 text-slate-700" : "bg-slate-900 border-slate-800 text-slate-400"}`}>
          <ShieldCheck className="w-3.5 h-3.5" />
        </div>
        <div className="w-1.5 h-1.5 rounded-full bg-slate-300 animate-pulse" />
      </div>
    </aside>;
};
export {
  TerminalSideDock
};
