import { useState, useRef, useEffect } from "react";
import { pickLang, t, toLocalizedDigits, withText } from "../lib/lang";
import { IconArt } from "./IconArt";
import { PBMonogramLogo } from "./PBMonogramLogo";
import { ShareButton } from "./ShareButton";
import { useInstall } from "../hooks/useInstall";
import { useAnimatedPresence } from "../hooks/useAnimatedPresence";
import { COLOR_THEMES } from "../data/colorThemes";
import { BACKGROUND_PATTERNS } from "../data/backgroundPatterns";
import { COMPACT_BUTTON } from "../lib/ui";
const PatternPreviewGlyph = ({ id }) => {
  return <svg
    viewBox="0 0 24 24"
    className="w-5 h-5 rounded-lg border border-slate-500/30 shrink-0 p-0.5"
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
const Menu = ({ open, className, children }) => {
  const { shouldRender, isClosing } = useAnimatedPresence(open);
  return shouldRender ? <div className={`${className} ${isClosing ? "os-packet-out" : "os-packet-in"}`}>{children}</div> : null;
};
const DEVICE_MODES = [["mobile", "smartphone", "App", "header.mobile_screen_app_frame"], ["expanded", "dashboard", "Dash", "header.expanded_dashboard_view"]];
const Header = ({
  currentTab,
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
  onOpenAiPortal,
  lite,
  onToggleLite,
  textScale,
  onToggleTextSize,
  isNarrow,
  sound,
  onToggleSound
}) => {
  const install = useInstall();
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const moreRef = useRef(null);
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);
  const [isBgMenuOpen, setIsBgMenuOpen] = useState(false);
  const themeMenuRef = useRef(null);
  const bgMenuRef = useRef(null);
  useEffect(() => {
    if (!isThemeMenuOpen && !isBgMenuOpen && !isMoreOpen) return;
    const handleOutsideClick = (e) => {
      const target = e.target;
      if (isMoreOpen && moreRef.current && !moreRef.current.contains(target)) {
        setIsMoreOpen(false);
      }
      if (isThemeMenuOpen && themeMenuRef.current && !themeMenuRef.current.contains(target)) {
        setIsThemeMenuOpen(false);
      }
      if (isBgMenuOpen && bgMenuRef.current && !bgMenuRef.current.contains(target)) {
        setIsBgMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        const menu = (isThemeMenuOpen ? themeMenuRef : isBgMenuOpen ? bgMenuRef : moreRef).current;
        if (menu?.contains(document.activeElement)) menu.querySelector("button").focus();
        setIsThemeMenuOpen(false);
        setIsBgMenuOpen(false);
        if (!isThemeMenuOpen && !isBgMenuOpen) setIsMoreOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isThemeMenuOpen, isBgMenuOpen, isMoreOpen]);
  const utilityBtnClass = `h-[30px] min-w-[32px] lg:min-w-[66px] px-1.5 sm:px-2.5 rounded-lg border transition cursor-pointer text-[11px] flex items-center justify-center gap-1.5 font-sans font-semibold shrink-0 whitespace-nowrap ${theme === "light" ? "bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200 hover:border-slate-400 shadow-xs" : "bg-slate-900/90 border-slate-800 text-slate-200 hover:text-white hover:border-slate-600"}`;
  const languageButton = <button
    type="button"
    onClick={() => setLang(pickLang(lang, "en", "fa"))}
    className={utilityBtnClass}
    title={t(lang, "header.switch_language")}
  >
      <IconArt name="globe" size="xs" still className="hidden sm:block opacity-85" />
      <span lang={pickLang(lang, "en", "fa")} className="font-mono text-[11px] font-bold">{t(lang, "app.switch_label")}</span>
    </button>;
  return <header className={`shrink-0 z-40 backdrop-blur-xl border-b transition-colors relative ${theme === "light" ? "bg-white/95 border-slate-300 shadow-sm text-slate-900" : "bg-[#0e1015]/95 border-slate-800 shadow-[0_4px_25px_rgba(0,0,0,0.7)] text-slate-100"}`}>

      <div
    className="h-0.5 w-full transition"
    style={{
      background: `linear-gradient(to right, transparent, var(--theme-accent), transparent)`,
      boxShadow: `0 0 12px rgba(var(--theme-glow-rgb), 0.5)`
    }}
  />

      <div className="px-2 sm:px-4">
        <div className="flex items-center justify-between gap-2 h-16">
          

          <a
    href="/"
    onClick={(e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      setCurrentTab("home");
    }}
    className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 cursor-pointer group"
  >
            <PBMonogramLogo size="sm" showGlow={true} />
            
            <div className="flex flex-col">
              <span className={`text-xs sm:text-base font-black tracking-wider leading-tight sm:whitespace-nowrap transition-colors font-['Orbitron',sans-serif] ${theme === "light" ? "text-slate-900 group-hover:text-slate-700" : "text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-slate-400 group-hover:text-white"}`}>
                {t(lang, "header.persol_business")}
              </span>
              <span lang="en" className={`hidden lg:block text-[9px] font-mono tracking-widest uppercase font-semibold ${theme === "light" ? "text-slate-600" : "text-slate-400"}`}>
                PERSOL BUSINESS SOLUTIONS
              </span>
            </div>
          </a>


          <div className="flex items-center gap-1 md:gap-2">


            <div role="group" aria-label={t(lang, "a11y.device_view")} className={`hidden sm:flex items-center h-[30px] p-0.5 rounded-lg border text-[11px] shrink-0 ${theme === "light" ? "bg-slate-100 border-slate-300" : "bg-slate-900/90 border-slate-800"}`}>
              {DEVICE_MODES.map(([mode, icon, label, hint]) => <button
    key={mode}
    type="button"
    onClick={() => setDeviceMode(mode)}
    aria-pressed={deviceMode === mode}
    className={`h-full min-w-[56px] px-2 rounded-lg flex items-center justify-center gap-1 transition cursor-pointer ${deviceMode === mode ? theme === "light" ? "bg-slate-300 text-slate-900 font-bold border border-slate-400" : "bg-slate-700 text-white border border-slate-500 font-bold" : theme === "light" ? "text-slate-600 hover:text-slate-900" : "text-slate-400 hover:text-white"}`}
    title={t(lang, hint)}
  >
                <IconArt name={icon} size="xs" still />
                <span className="text-[11px] font-mono">{label}</span>
              </button>)}
            </div>


            {isNarrow && languageButton}

            <div ref={moreRef} className="sm:contents">
            <button
    type="button"
    onClick={() => {
      setIsMoreOpen((prev) => !prev);
      setIsThemeMenuOpen(false);
      setIsBgMenuOpen(false);
    }}
    aria-expanded={isMoreOpen}
    aria-label={t(lang, "header.more")}
    title={t(lang, "header.more")}
    className={`sm:hidden ${utilityBtnClass}`}
  >
              <span aria-hidden="true" className="text-base leading-none">⋯</span>
            </button>
            <div className={`sm:contents ${isMoreOpen ? `os-packet-in absolute top-full end-2 mt-2 z-50 flex items-center gap-1 rounded-lg border p-2 shadow-2xl ${theme === "light" ? "bg-white border-slate-300" : "bg-slate-950 border-slate-700"}` : "hidden"}`}>

            {install && <button type="button" onClick={install} className={utilityBtnClass} title={t(lang, "install.button")} aria-label={t(lang, "install.button")}>
              <IconArt name="download" size="xs" still className="opacity-85" />
              <span className="hidden xl:inline text-[11px] font-bold">{t(lang, "install.button")}</span>
            </button>}

            <ShareButton view={currentTab} lang={lang} className={utilityBtnClass} />


            <div className="hidden sm:block">
              <button type="button" onClick={onToggleLite} aria-pressed={lite === true} className={utilityBtnClass} title={t(lang, lite ? "videos.full" : "videos.lite")} aria-label={t(lang, lite ? "videos.full" : "videos.lite")}>
                {lite ? <IconArt name="video" size="xs" still className="opacity-85" /> : <IconArt name="zap" size="xs" still className="opacity-85" />}
                <span className="hidden xl:inline text-[11px] font-bold">{t(lang, lite ? "videos.full" : "videos.lite")}</span>
              </button>
            </div>

            <div className="hidden sm:block">
              <a href="https://persolbs.com/" target="_blank" rel="noopener noreferrer" className={utilityBtnClass} title={t(lang, "header.legacy_site")} aria-label={t(lang, "header.legacy_site")}>
                <IconArt name="external" size="xs" still className="opacity-85" />
                <span className="hidden xl:inline text-[11px] font-bold">{t(lang, "header.legacy_site")}</span>
              </a>
            </div>

            <button
    type="button"
    onClick={onToggleTextSize}
    aria-pressed={textScale === "large"}
    className={utilityBtnClass}
    title={t(lang, "header.text_size")}
  >
              <span className="font-mono text-[11px] font-bold">{textScale === "large" ? "A" : "A+"}</span>
            </button>


            {!isNarrow && languageButton}

            <button
    type="button"
    data-sound-toggle
    onClick={onToggleSound}
    aria-pressed={sound === "off"}
    className={utilityBtnClass}
    title={t(lang, sound === "off" ? "header.sound_on" : "header.sound_off")}
    aria-label={t(lang, sound === "off" ? "header.sound_on" : "header.sound_off")}
  >
              <IconArt name={sound === "off" ? "muted" : "sound"} size="xs" still className="opacity-85" />
            </button>


            <button
    type="button"
    onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
    className={utilityBtnClass}
    title={t(lang, theme === "dark" ? "header.theme_to_light" : "header.theme_to_dark")}
    aria-label={t(lang, theme === "dark" ? "header.theme_to_light" : "header.theme_to_dark")}
  >
              {theme === "dark" ? <>
                  <IconArt name="sun" size="xs" still className="opacity-85" />
                  <span className="hidden lg:inline text-[11px] font-bold">{t(lang, "header.light")}</span>
                </> : <>
                  <IconArt name="moon" size="xs" still className="opacity-85" />
                  <span className="hidden lg:inline text-[11px] font-bold">{t(lang, "header.dark")}</span>
                </>}
            </button>


            <div className="sm:relative" ref={themeMenuRef}>
              <button
    type="button"
    onClick={() => {
      setIsThemeMenuOpen((prev) => !prev);
      setIsBgMenuOpen(false);
    }}
    aria-expanded={isThemeMenuOpen}
    className={utilityBtnClass}
    title={t(lang, "header.select_site_color_theme")}
    aria-label={t(lang, "header.select_site_color_theme")}
  >
                <IconArt name="palette" size="xs" still className="opacity-85" />
                <span className="hidden lg:inline text-[11px] font-bold">
                  {t(lang, "header.theme")}
                </span>
              </button>

              <Menu open={isThemeMenuOpen}
    className={`absolute top-full mt-2 w-56 rounded-lg border p-2 z-50 backdrop-blur-xl shadow-2xl ${pickLang(lang, "left-0", "right-0")} ${theme === "light" ? "bg-white/95 border-slate-300 text-slate-900" : "bg-slate-950/95 border-slate-700 text-slate-100"}`}
  >
                  <div className={`px-2 py-1.5 mb-1 border-b text-[10px] font-mono uppercase tracking-wider flex items-center justify-between ${theme === "light" ? "border-slate-200 text-slate-500" : "border-slate-800 text-slate-400"}`}>
                    <span>{t(lang, "header.system_color_palette")}</span>
                    <span>{toLocalizedDigits(COLOR_THEMES.length, lang)}</span>
                  </div>

                  <div className="space-y-1">
                    {withText(lang, "content.themes", COLOR_THEMES).map((option) => {
    const isSelected = option.id === colorTheme;
    return <button
      key={option.id}
      type="button"
      aria-pressed={isSelected}
      onClick={() => {
        setColorTheme(option.id);
        setIsThemeMenuOpen(false);
      }}
      className={`w-full px-2.5 py-2 rounded-lg text-xs flex items-center justify-between gap-2 transition cursor-pointer ${isSelected ? theme === "light" ? "bg-slate-100 font-bold border border-slate-300" : "bg-slate-800/80 font-bold border border-slate-600" : theme === "light" ? "hover:bg-slate-100 border border-transparent" : "hover:bg-slate-900 border border-transparent"}`}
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
                          {isSelected && <IconArt name="check" size="xs" still style={{ color: option.swatch }} />}
                        </button>;
  })}
                  </div>
                </Menu>
            </div>


            <div className="sm:relative" ref={bgMenuRef}>
              <button
    type="button"
    onClick={() => {
      setIsBgMenuOpen((prev) => !prev);
      setIsThemeMenuOpen(false);
    }}
    aria-expanded={isBgMenuOpen}
    className={utilityBtnClass}
    title={t(lang, "header.select_system_canvas_background")}
    aria-label={t(lang, "header.select_system_canvas_background")}
  >
                <IconArt name="layers" size="xs" still className="opacity-85" />
                <span className="hidden lg:inline text-[11px] font-bold">
                  {t(lang, "header.canvas")}
                </span>
              </button>

              <Menu open={isBgMenuOpen}
    className={`absolute top-full mt-2 w-64 rounded-lg border p-2 z-50 backdrop-blur-xl shadow-2xl ${pickLang(lang, "left-0", "right-0")} ${theme === "light" ? "bg-white/95 border-slate-300 text-slate-900" : "bg-slate-950/95 border-slate-700 text-slate-100"}`}
  >
                  <div className={`px-2 py-1.5 mb-1 border-b text-[10px] font-mono uppercase tracking-wider flex items-center justify-between ${theme === "light" ? "border-slate-200 text-slate-500" : "border-slate-800 text-slate-400"}`}>
                    <span>{t(lang, "header.system_canvas_pattern")}</span>
                    <span>{toLocalizedDigits(BACKGROUND_PATTERNS.length, lang)}</span>
                  </div>

                  <div className="space-y-1">
                    {withText(lang, "content.patterns", BACKGROUND_PATTERNS).map((item) => {
    const isSelected = item.id === bgPattern;
    return <button
      key={item.id}
      type="button"
      aria-pressed={isSelected}
      onClick={() => {
        setBgPattern(item.id);
        setIsBgMenuOpen(false);
      }}
      className={`w-full px-2.5 py-2 rounded-lg text-xs flex items-center justify-between gap-2 text-start transition cursor-pointer ${isSelected ? theme === "light" ? "bg-slate-100 font-bold border border-slate-300" : "bg-slate-800/80 font-bold border border-slate-600" : theme === "light" ? "hover:bg-slate-100 border border-transparent" : "hover:bg-slate-900 border border-transparent"}`}
    >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <PatternPreviewGlyph id={item.id} />
                            <div className="min-w-0">
                              <span className="block truncate">
                                {item.name}
                              </span>
                              <span className={`block text-[10px] font-normal sm:truncate ${theme === "light" ? "text-slate-500" : "text-slate-400"}`}>
                                {item.desc}
                              </span>
                            </div>
                          </div>
                          {isSelected && <IconArt name="check" size="xs" still style={{ color: "var(--theme-accent)" }} />}
                        </button>;
  })}
                  </div>
                </Menu>
            </div>
            </div>
            </div>


            <button
    type="button"
    onClick={onOpenAiPortal}
    aria-label={t(lang, "header.ai_portal")}
    className={COMPACT_BUTTON}
  >
              <IconArt name="bot" size="xs" still className="text-slate-900" />
              <span className="hidden lg:inline">{t(lang, "header.ai_portal")}</span>
            </button>
          </div>
        </div>
      </div>
    </header>;
};
export {
  Header
};
