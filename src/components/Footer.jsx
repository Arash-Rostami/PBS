import React, { useState } from "react";
import { pickLang, t } from "../lib/lang";
import {
  MapPin,
  Phone,
  Mail,
  Download,
  Send,
  ChevronUp,
  ChevronDown,
  Keyboard
} from "lucide-react";
import { PBMonogramLogo } from "./PBMonogramLogo";
import { SystemClock } from "./SystemClock";
import { ClientOnly, useSecure } from "./ClientOnly";
import { SystemResourceMonitor, SystemInspectorModal, useSystemResourceMetrics } from "./SystemResourceMonitor";
import { useAnimatedPresence } from "../hooks/useAnimatedPresence";
const focusOnMount = (node) => node?.focus({ preventScroll: true });
const Footer = ({
  lang,
  theme,
  setCurrentTab,
  onOpenProposalModal,
  onOpenCatalogModal,
  onOpenShortcuts
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const { shouldRender: shouldRenderDrawer, isClosing: isClosingDrawer } = useAnimatedPresence(isExpanded);
  const secure = useSecure();
  const resourceMetrics = useSystemResourceMetrics();
  const isLight = theme === "light";
  const toggleRef = React.useRef(null);
  React.useEffect(() => {
    if (!isExpanded) return;
    const onKeyDown = (e) => {
      if (e.key !== "Escape") return;
      setIsExpanded(false);
      toggleRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isExpanded]);
  return <>
    <footer className={`border-t shrink-0 relative z-30 font-sans transition-colors ${isLight ? "bg-slate-50/95 text-slate-800 border-slate-300 shadow-[0_-4px_20px_rgba(15,23,42,0.06)]" : "bg-[#080a10] text-slate-300 border-slate-800"}`}>
      

      {shouldRenderDrawer && <div className={`absolute bottom-full left-0 right-0 border-t border-b p-6 max-h-[60vh] overflow-y-auto custom-scrollbar backdrop-blur-xl transition-colors ${isClosingDrawer ? "os-terminal-out" : "os-terminal-in"} ${isLight ? "bg-slate-100/95 border-slate-300 shadow-[0_-16px_40px_rgba(15,23,42,0.12)]" : "bg-[#0b0e16]/95 border-slate-700/80 shadow-[0_-16px_45px_rgba(0,0,0,0.85)]"}`}>
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-slate-400/60 to-transparent pointer-events-none" />
          <div className={`max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-xs ${isLight ? "text-slate-700" : "text-slate-300"}`}>
            

            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <PBMonogramLogo size="sm" showGlow={false} />
                <span className={`font-bold font-['Orbitron',sans-serif] ${isLight ? "text-slate-900" : "text-white"}`}>
                  {t(lang, "footer.persol_business")}
                </span>
              </div>
              <p className={`text-[11px] leading-relaxed ${isLight ? "text-slate-600" : "text-slate-400 hover-electric-vibrate"}`}>
                {t(lang, "footer.enterprise_ai_agents_bi")}
              </p>
            </div>


            <div className="space-y-2">
              <h2 className={`font-bold ${pickLang(lang, "border-r-2 pr-2", "border-l-2 pl-2")} ${isLight ? "text-slate-900 border-slate-400" : "text-slate-200 border-slate-500"}`}>
                {t(lang, "footer.quick_actions")}
              </h2>
              <div data-quick-actions className="flex flex-wrap gap-2 pt-1">
                <button
    ref={focusOnMount}
    onClick={() => {
      onOpenProposalModal();
      setIsExpanded(false);
    }}
    className={`py-2 px-3 rounded-lg border text-xs flex items-center gap-2 transition-colors cursor-pointer ${isLight ? "bg-slate-200 hover:bg-slate-300 text-slate-900 border-slate-300 font-medium" : "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700"}`}
  >
                  <Send className={`w-3.5 h-3.5 ${isLight ? "text-slate-700" : "text-slate-300"}`} />
                  <span>{t(lang, "footer.request_proposal")}</span>
                </button>
                <button
    onClick={() => {
      onOpenCatalogModal();
      setIsExpanded(false);
    }}
    className={`py-2 px-3 rounded-lg border text-xs flex items-center gap-2 transition-colors cursor-pointer ${isLight ? "bg-white hover:bg-slate-200 text-slate-800 border-slate-300" : "bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-800"}`}
  >
                  <Download className={`w-3.5 h-3.5 ${isLight ? "text-slate-700" : "text-slate-300"}`} />
                  <span>{t(lang, "footer.download_catalog")}</span>
                </button>
              </div>
            </div>


            <div className="space-y-2">
              <h2 className={`font-bold ${pickLang(lang, "border-r-2 pr-2", "border-l-2 pl-2")} ${isLight ? "text-slate-900 border-slate-400" : "text-slate-200 border-slate-500"}`}>
                {t(lang, "footer.contact_center")}
              </h2>
              <div className={`space-y-1.5 text-[11px] font-mono ${isLight ? "text-slate-600" : "text-slate-400"}`}>
                <div className="flex items-center gap-2">
                  <MapPin className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-slate-500" : "text-slate-400"}`} />
                  <span>{t(lang, "footer.tehran_elahiyeh_bidar_st")}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-slate-500" : "text-slate-400"}`} />
                  <a href="tel:02179885" dir="ltr" className={`transition-colors ${isLight ? "hover:text-slate-950" : "hover:text-white"}`}>02179885 (106)</a>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-slate-500" : "text-slate-400"}`} />
                  <a href="mailto:info@persolbs.com" className={`transition-colors ${isLight ? "hover:text-slate-950" : "hover:text-white"}`}>info@persolbs.com</a>
                </div>
              </div>
            </div>


            <div className="space-y-2">
              <h2 className={`font-bold ${pickLang(lang, "border-r-2 pr-2", "border-l-2 pl-2")} ${isLight ? "text-slate-900 border-slate-400" : "text-slate-200 border-slate-500"}`}>
                {t(lang, "footer.terminal_telemetry")}
              </h2>
              <div dir="ltr" lang="en" className={`p-2.5 rounded-lg border text-[11px] font-mono space-y-1 ${isLight ? "bg-white border-slate-300 text-slate-600 shadow-sm" : "bg-slate-950 border-slate-800 text-slate-400"}`}>
                <div className="flex justify-between">
                  <span>SSL STATUS:</span>
                  <span className={`font-bold ${isLight ? "text-slate-900" : "text-slate-300"}`}>{secure ? "256-BIT ENCRYPTED" : "NOT ENCRYPTED"}</span>
                </div>
                <div className="flex justify-between">
                  <span>TERMINAL OS:</span>
                  <span className={`font-semibold ${isLight ? "text-slate-800" : "text-slate-200"}`}>PERSOL OS v4.2</span>
                </div>
                <div className="flex justify-between">
                  <span>FRAMEWORK:</span>
                  <span className={`font-semibold ${isLight ? "text-slate-800" : "text-slate-300"}`}>NEXT 16 + REACT 19</span>
                </div>
              </div>
            </div>

          </div>
        </div>}


      <div className="px-2 sm:px-6 py-2 flex items-center justify-between text-xs font-mono">
        

        <div className="flex items-center gap-1.5 sm:gap-3">
          <button
    ref={toggleRef}
    aria-expanded={isExpanded}
    onClick={() => {
      setIsExpanded(!isExpanded);
      setIsInspectorOpen(false);
    }}
    className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 rounded-lg border text-[11px] transition-colors cursor-pointer ${isLight ? "bg-white hover:bg-slate-200 border-slate-300 text-slate-800 hover:text-slate-950 shadow-xs" : "bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300 hover:text-white"}`}
  >
            <span className="font-bold whitespace-nowrap"><span className="hidden sm:inline">PERSOL </span>TERMINAL</span>
            {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>

          <div className={`flex items-center gap-1.5 border-e pe-1.5 sm:pe-3 sm:me-1 ${isLight ? "border-slate-300" : "border-slate-800"}`}>
            <ClientOnly fallback={<span aria-hidden="true" className="h-[26px] w-[90px] lg:w-[156px]" />}>
            <SystemResourceMonitor
    lang={lang}
    theme={theme}
    metrics={resourceMetrics}
    isOpen={isInspectorOpen}
    onToggle={() => {
      setIsInspectorOpen((prev) => !prev);
      setIsExpanded(false);
    }}
  />
            </ClientOnly>
            {onOpenShortcuts && <button
    type="button"
    onClick={() => {
      onOpenShortcuts();
      setIsExpanded(false);
      setIsInspectorOpen(false);
    }}
    title={t(lang, "footer.keyboard_shortcuts")}
    aria-label={t(lang, "footer.keyboard_shortcuts_2")}
    className={`hidden sm:flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-mono transition-colors cursor-pointer ${isLight ? "bg-white/90 hover:bg-slate-200 border-slate-300 text-slate-700 hover:text-slate-950 shadow-xs" : "bg-slate-900/90 hover:bg-slate-800 border-slate-800 text-slate-300 hover:text-white"}`}
  >
                <Keyboard className="w-3.5 h-3.5 shrink-0" />
                <span className="font-bold">?</span>
              </button>}
          </div>

          <p className="hidden lg:block text-[11px] text-slate-400">
            © 2026 {t(lang, "footer.persol_group")}
          </p>
        </div>


        <div className="flex items-center gap-1 sm:gap-2">
          <button
    onClick={onOpenProposalModal}
    aria-label={t(lang, "footer.proposal")}
    className={`min-h-8 min-w-8 justify-center py-1 px-2.5 rounded-lg border font-bold text-[11px] sm:min-h-0 flex items-center gap-1 transition-colors cursor-pointer ${isLight ? "bg-slate-200 hover:bg-slate-300 border-slate-300 text-slate-900" : "bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200"}`}
  >
            <Send className={`w-3 h-3 ${isLight ? "text-slate-700" : "text-slate-300"}`} />
            <span className="hidden sm:inline whitespace-nowrap">{t(lang, "footer.proposal")}</span>
          </button>

          <button
    onClick={onOpenCatalogModal}
    aria-label={t(lang, "footer.catalog")}
    className={`min-h-8 min-w-8 justify-center py-1 px-2.5 rounded-lg border text-[11px] sm:min-h-0 flex items-center gap-1 transition-colors cursor-pointer ${isLight ? "bg-white hover:bg-slate-200 border-slate-300 text-slate-800" : "bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300"}`}
  >
            <Download className={`w-3 h-3 ${isLight ? "text-slate-600" : "text-slate-400"}`} />
            <span className="hidden sm:inline">{t(lang, "footer.catalog")}</span>
          </button>

          <ClientOnly fallback={<span aria-hidden="true" className="h-[26px] w-[93px] sm:w-[245px]" />}>
            <SystemClock lang={lang} theme={theme} />
          </ClientOnly>
        </div>

      </div>
    </footer>
      <SystemInspectorModal
    isOpen={isInspectorOpen}
    onClose={() => setIsInspectorOpen(false)}
    lang={lang}
    theme={theme}
    metrics={resourceMetrics}
  />
    </>;
};
export {
  Footer
};
