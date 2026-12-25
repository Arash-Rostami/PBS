import { Keyboard, X, ArrowUpDown, Compass } from "lucide-react";
import { pickLang, t, withText } from "../lib/lang";
import { SIDEBAR_NAV_ITEMS } from "../data/navigation";
import { ModalFrame } from "./ModalFrame";
const KeyboardShortcutsModal = ({
  isOpen,
  onClose,
  lang,
  theme,
  currentTab,
  onSelectTab
}) => {
  const isLight = theme === "light";
  const paneShortcuts = t(lang, "shortcuts.panes");
  return (
    <ModalFrame
      isOpen={isOpen}
      onClose={onClose}
      data-shortcuts-modal="true"
      panelClassName="w-full max-w-2xl max-h-[88vh] overflow-y-auto custom-scrollbar glass-panel p-5 sm:p-6 rounded-lg border border-slate-600/40 relative"
    >
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-700/70 mb-4 gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-lg bg-slate-600/20 border border-slate-600/40 shrink-0">
              <Keyboard className="w-5 h-5" style={{ color: "var(--theme-accent)" }} />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-white truncate">
                {t(lang, "shortcuts.title")}
              </h3>
              <p className="text-[11px] text-slate-400 truncate">
                {t(lang, "shortcuts.subtitle")}
              </p>
            </div>
          </div>

          <button
    type="button"
    onClick={onClose}
    aria-label={t(lang, "shortcuts.close")}
    className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white border border-slate-700 cursor-pointer shrink-0"
  >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 text-xs">

          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400">
              <ArrowUpDown className="w-3.5 h-3.5" style={{ color: "var(--theme-accent)" }} />
              <span>{t(lang, "shortcuts.pane_heading")}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {paneShortcuts.map((item, idx) => <div
    key={idx}
    className="flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg bg-slate-950/60 border border-slate-700/80"
  >
                  <span className="text-slate-200 font-medium leading-snug">
                    {item.text}
                  </span>
                  <div dir="ltr" className="flex items-center gap-1 shrink-0 font-mono">
                    {item.keys.map(
    (k, kIdx) => k === "\u2013" ? <span key={kIdx} className="text-[10px] text-slate-400 px-0.5">
                          –
                        </span> : <kbd
      key={kIdx}
      className={`px-1.5 py-0.5 rounded-lg border text-[10px] font-bold tabular-nums ${isLight ? "bg-white border-slate-300 text-slate-900 shadow-xs" : "bg-slate-900 border-slate-600 text-white"}`}
    >
                          {k}
                        </kbd>
  )}
                  </div>
                </div>)}
            </div>
          </div>


          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-slate-400">
              <span className="flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" style={{ color: "var(--theme-accent)" }} />
                <span>{t(lang, "shortcuts.modules_heading")}</span>
              </span>
              <span className="font-mono text-[10px] opacity-75">
                {t(lang, "shortcuts.modules_hint")}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {withText(lang, "content.nav", SIDEBAR_NAV_ITEMS).map((item) => {
    const Icon = item.icon;
    const active = currentTab === item.id;
    return <button
      key={item.id}
      type="button"
      onClick={() => {
        onSelectTab(item.id);
        onClose();
      }}
      className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-start transition-all cursor-pointer ${active ? "bg-slate-200 text-slate-950 border-white font-bold" : "bg-slate-950/60 border-slate-700/80 text-white hover:border-slate-500"}`}
    >
                    <span className="flex items-center gap-2 min-w-0">
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate text-[11px]">
                        {item.label}
                      </span>
                    </span>
                    <kbd
      dir="ltr"
      className={`px-1.5 py-0.5 rounded-lg border text-[10px] font-mono font-bold tabular-nums shrink-0 ${active ? "bg-slate-950/15 border-slate-950/30 text-slate-950" : isLight ? "bg-white border-slate-300 text-slate-900" : "bg-slate-900 border-slate-600 text-slate-200"}`}
    >
                      {item.shortcutKey}
                    </kbd>
                  </button>;
  })}
            </div>
          </div>
        </div>
    </ModalFrame>
  );
};
export {
  KeyboardShortcutsModal
};
