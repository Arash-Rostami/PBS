import { useState, useRef, useEffect } from "react";
import { pickLang, t, withText } from "../lib/lang";
import {
  Bot,
  Smartphone,
  Monitor,
  Globe,
  Sun,
  Moon,
  Palette,
  Layers,
  Check
} from "lucide-react";
import { PBMonogramLogo } from "./PBMonogramLogo";
import { COLOR_THEMES } from "../data/colorThemes";
import { BACKGROUND_PATTERNS } from "../data/backgroundPatterns";
const PatternPreviewGlyph = ({ id }) => {
  return <svg
    viewBox="0 0 24 24"
    className="w-5 h-5 rounded-md border border-slate-500/30 shrink-0 p-0.5"
    aria-hidden="true"
  >
      {id === "matrix-grid" && <g stroke="currentColor" strokeWidth="1" opacity="0.85">
          <path d="M6 0 V24 M12 0 V24 M18 0 V24 M0 6 H24 M0 12 H24 M0 18 H24" fill="none" />
        </g>}
      {id === "circuit-topology" && <g stroke="currentColor" strokeWidth="1.2" fill="none" opacity="0.9">
          <path d="M2 7 H10 L14 11 H22 M2 17 H8 L12 13 H18 L22 17" />
          <circle cx="10" cy="7" r="1.5" fill="currentColor" />
          <circle cx="12" cy="13" r="1.5" fill="currentColor" />
        </g>}
      {id === "iso-blueprint" && <g stroke="currentColor" strokeWidth="1" fill="none" opacity="0.85">
          <path d="M2 12 H22 M12 2 V22 M3 3 L21 21 M21 3 L3 21" />
        </g>}
      {id === "telemetry-horizon" && <g stroke="currentColor" strokeWidth="1.1" fill="none" opacity="0.9">
          <circle cx="12" cy="12" r="4" />
          <circle cx="12" cy="12" r="8.5" strokeDasharray="2 2" />
        </g>}
      {id === "waveform-spectrum" && <g stroke="currentColor" strokeWidth="1.2" fill="none" opacity="0.9">
          <path d="M2 12 C 6 4, 10 4, 12 12 C 14 20, 18 20, 22 12" />
          <line x1="2" y1="12" x2="22" y2="12" strokeWidth="0.6" strokeOpacity="0.45" />
        </g>}
    </svg>;
};
const Header = ({
  setCurrentTab,
  lang,
  setLang,
  theme,
  setTheme,
  colorTheme,
  setColorTheme,
  bgPattern,
  setBgPattern,
  deviceMode,
  setDeviceMode,
  onOpenAiPortal
}) => {
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);
  const [isBgMenuOpen, setIsBgMenuOpen] = useState(false);
  const themeMenuRef = useRef(null);
  const bgMenuRef = useRef(null);
  useEffect(() => {
    if (!isThemeMenuOpen && !isBgMenuOpen) return;
    const handleOutsideClick = (e) => {
      const target = e.target;
      if (isThemeMenuOpen && themeMenuRef.current && !themeMenuRef.current.contains(target)) {
        setIsThemeMenuOpen(false);
      }
      if (isBgMenuOpen && bgMenuRef.current && !bgMenuRef.current.contains(target)) {
        setIsBgMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsThemeMenuOpen(false);
        setIsBgMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isThemeMenuOpen, isBgMenuOpen]);
  const utilityBtnClass = `h-[30px] min-w-[46px] sm:min-w-[66px] px-2.5 rounded-lg border transition-all cursor-pointer text-[11px] flex items-center justify-center gap-1.5 font-sans font-semibold shrink-0 whitespace-nowrap ${theme === "light" ? "bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200 hover:border-slate-400 shadow-xs" : "bg-slate-900/90 border-slate-800 text-slate-200 hover:text-white hover:border-slate-600"}`;
  return <header className={`shrink-0 z-40 backdrop-blur-xl border-b transition-colors relative ${theme === "light" ? "bg-white/95 border-slate-300 shadow-sm text-slate-900" : "bg-[#0e1015]/95 border-slate-800 shadow-[0_4px_25px_rgba(0,0,0,0.7)] text-slate-100"}`}>

      <div
    className="h-0.5 w-full transition-all duration-300"
    style={{
      background: `linear-gradient(to right, transparent, var(--theme-accent), transparent)`,
      boxShadow: `0 0 12px rgba(var(--theme-glow-rgb), 0.5)`
    }}
  />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          

          <div
    onClick={() => setCurrentTab("home")}
    className="flex items-center gap-2.5 cursor-pointer group"
  >
            <PBMonogramLogo size="sm" showGlow={true} />
            
            <div className="flex flex-col">
              <span className={`text-sm sm:text-base font-black tracking-wider transition-colors font-['Orbitron',sans-serif] ${theme === "light" ? "text-slate-900 group-hover:text-slate-700" : "text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-slate-400 group-hover:text-white"}`}>
                {t(lang, "header.persol_business")}
              </span>
              <span className={`text-[9px] font-mono tracking-widest uppercase font-semibold ${theme === "light" ? "text-slate-600" : "text-slate-400"}`}>
                PERSOL BUSINESS SOLUTIONS
              </span>
            </div>
          </div>


          <div className="flex items-center gap-1.5 sm:gap-2">
            

            <div className={`hidden sm:flex items-center h-[30px] p-0.5 rounded-lg border text-[11px] shrink-0 ${theme === "light" ? "bg-slate-100 border-slate-300" : "bg-slate-900/90 border-slate-800"}`}>
              <button
    type="button"
    onClick={() => setDeviceMode("mobile")}
    className={`h-full min-w-[54px] px-2 rounded-md flex items-center justify-center gap-1 transition-all cursor-pointer ${deviceMode === "mobile" ? theme === "light" ? "bg-slate-300 text-slate-900 font-bold border border-slate-400" : "bg-slate-700 text-white border border-slate-500 font-bold" : theme === "light" ? "text-slate-600 hover:text-slate-900" : "text-slate-400 hover:text-white"}`}
    title={t(lang, "header.mobile_screen_app_frame")}
  >
                <Smartphone className="w-3.5 h-3.5 shrink-0" />
                <span className="text-[11px] font-mono">App</span>
              </button>

              <button
    type="button"
    onClick={() => setDeviceMode("expanded")}
    className={`h-full min-w-[56px] px-2 rounded-md flex items-center justify-center gap-1 transition-all cursor-pointer ${deviceMode === "expanded" ? theme === "light" ? "bg-slate-300 text-slate-900 font-bold border border-slate-400" : "bg-slate-700 text-white border border-slate-500 font-bold" : theme === "light" ? "text-slate-600 hover:text-slate-900" : "text-slate-400 hover:text-white"}`}
    title={t(lang, "header.expanded_dashboard_view")}
  >
                <Monitor className="w-3.5 h-3.5 shrink-0" />
                <span className="text-[11px] font-mono">Dash</span>
              </button>
            </div>


            <button
    type="button"
    onClick={() => setLang(pickLang(lang, "en", "fa"))}
    className={utilityBtnClass}
    title={t(lang, "header.switch_language")}
  >
              <Globe className="w-3.5 h-3.5 shrink-0 opacity-85" />
              <span className="font-mono text-[11px] font-bold">{t(lang, "app.switch_label")}</span>
            </button>


            <button
    type="button"
    onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
    className={utilityBtnClass}
    title={t(lang, theme === "dark" ? "header.theme_to_light" : "header.theme_to_dark")}
  >
              {theme === "dark" ? <>
                  <Sun className="w-3.5 h-3.5 shrink-0 opacity-85" />
                  <span className="hidden sm:inline text-[11px] font-bold">{t(lang, "header.light")}</span>
                </> : <>
                  <Moon className="w-3.5 h-3.5 shrink-0 opacity-85" />
                  <span className="hidden sm:inline text-[11px] font-bold">{t(lang, "header.dark")}</span>
                </>}
            </button>


            <div className="relative" ref={themeMenuRef}>
              <button
    type="button"
    onClick={() => {
      setIsThemeMenuOpen((prev) => !prev);
      setIsBgMenuOpen(false);
    }}
    aria-expanded={isThemeMenuOpen}
    className={utilityBtnClass}
    title={t(lang, "header.select_site_color_theme")}
  >
                <Palette className="w-3.5 h-3.5 shrink-0 opacity-85" />
                <span className="hidden sm:inline text-[11px] font-bold">
                  {t(lang, "header.theme")}
                </span>
              </button>

              {isThemeMenuOpen && <div
    className={`absolute top-full mt-2 w-56 rounded-xl border p-2 z-50 backdrop-blur-xl shadow-2xl os-packet-in ${pickLang(lang, "left-0", "right-0")} ${theme === "light" ? "bg-white/95 border-slate-300 text-slate-900" : "bg-slate-950/95 border-slate-700 text-slate-100"}`}
  >
                  <div className={`px-2 py-1.5 mb-1 border-b text-[10px] font-mono uppercase tracking-wider flex items-center justify-between ${theme === "light" ? "border-slate-200 text-slate-500" : "border-slate-800 text-slate-400"}`}>
                    <span>{t(lang, "header.system_color_palette")}</span>
                    <span>{COLOR_THEMES.length}</span>
                  </div>

                  <div className="space-y-1">
                    {withText(lang, "content.themes", COLOR_THEMES).map((option) => {
    const isSelected = option.id === colorTheme;
    return <button
      key={option.id}
      type="button"
      onClick={() => {
        setColorTheme(option.id);
        setIsThemeMenuOpen(false);
      }}
      className={`w-full px-2.5 py-2 rounded-xl text-xs flex items-center justify-between gap-2 transition-all cursor-pointer ${isSelected ? theme === "light" ? "bg-slate-100 font-bold border border-slate-300" : "bg-slate-800/80 font-bold border border-slate-600" : theme === "light" ? "hover:bg-slate-100 border border-transparent" : "hover:bg-slate-900 border border-transparent"}`}
    >
                          <div className="flex items-center gap-2.5">
                            <span
      className="w-3.5 h-3.5 rounded-full border border-white/40 shadow-sm shrink-0"
      style={{
        backgroundColor: option.swatch,
        boxShadow: isSelected ? `0 0 10px ${option.swatch}` : void 0
      }}
    />
                            <span>{option.name}</span>
                          </div>
                          {isSelected && <Check className="w-3.5 h-3.5 shrink-0" style={{ color: option.swatch }} />}
                        </button>;
  })}
                  </div>
                </div>}
            </div>


            <div className="relative" ref={bgMenuRef}>
              <button
    type="button"
    onClick={() => {
      setIsBgMenuOpen((prev) => !prev);
      setIsThemeMenuOpen(false);
    }}
    aria-expanded={isBgMenuOpen}
    className={utilityBtnClass}
    title={t(lang, "header.select_system_canvas_background")}
  >
                <Layers className="w-3.5 h-3.5 shrink-0 opacity-85" />
                <span className="hidden sm:inline text-[11px] font-bold">
                  {t(lang, "header.canvas")}
                </span>
              </button>

              {isBgMenuOpen && <div
    className={`absolute top-full mt-2 w-64 rounded-xl border p-2 z-50 backdrop-blur-xl shadow-2xl os-packet-in ${pickLang(lang, "left-0", "right-0")} ${theme === "light" ? "bg-white/95 border-slate-300 text-slate-900" : "bg-slate-950/95 border-slate-700 text-slate-100"}`}
  >
                  <div className={`px-2 py-1.5 mb-1 border-b text-[10px] font-mono uppercase tracking-wider flex items-center justify-between ${theme === "light" ? "border-slate-200 text-slate-500" : "border-slate-800 text-slate-400"}`}>
                    <span>{t(lang, "header.system_canvas_pattern")}</span>
                    <span>{BACKGROUND_PATTERNS.length}</span>
                  </div>

                  <div className="space-y-1">
                    {withText(lang, "content.patterns", BACKGROUND_PATTERNS).map((item) => {
    const isSelected = item.id === bgPattern;
    return <button
      key={item.id}
      type="button"
      onClick={() => {
        setBgPattern(item.id);
        setIsBgMenuOpen(false);
      }}
      className={`w-full px-2.5 py-2 rounded-xl text-xs flex items-center justify-between gap-2 text-start transition-all cursor-pointer ${isSelected ? theme === "light" ? "bg-slate-100 font-bold border border-slate-300" : "bg-slate-800/80 font-bold border border-slate-600" : theme === "light" ? "hover:bg-slate-100 border border-transparent" : "hover:bg-slate-900 border border-transparent"}`}
    >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <PatternPreviewGlyph id={item.id} />
                            <div className="min-w-0">
                              <span className="block truncate">
                                {item.name}
                              </span>
                              <span className={`block text-[10px] font-normal truncate ${theme === "light" ? "text-slate-500" : "text-slate-400"}`}>
                                {item.desc}
                              </span>
                            </div>
                          </div>
                          {isSelected && <Check className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--theme-accent)" }} />}
                        </button>;
  })}
                  </div>
                </div>}
            </div>


            <button
    type="button"
    onClick={onOpenAiPortal}
    className="h-[30px] px-3 rounded-lg bg-gradient-to-r from-slate-100 via-slate-200 to-slate-300 hover:from-white hover:to-slate-200 text-slate-950 font-bold text-[11px] flex items-center justify-center gap-1.5 border border-slate-300 shadow-sm transition-all cursor-pointer font-sans shrink-0 whitespace-nowrap"
  >
              <Bot className="w-3.5 h-3.5 text-slate-900 shrink-0" />
              <span className="hidden sm:inline">{t(lang, "header.ai_portal")}</span>
            </button>
          </div>
        </div>
      </div>
    </header>;
};
export {
  Header
};
