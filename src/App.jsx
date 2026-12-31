"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { t, toLocalizedDigits } from "./lib/lang";
import { IconArt } from "./components/IconArt";
import { PBMonogramLogo, logoIcon } from "./components/PBMonogramLogo";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { TerminalSideDock } from "./components/TerminalSideDock";
import { AiAssistantModal } from "./components/AiAssistantModal";
import { ProposalModal } from "./components/ProposalModal";
import { CatalogModal } from "./components/CatalogModal";
import { AdminModal } from "./components/AdminModal";
import { KeyboardShortcutsModal } from "./components/KeyboardShortcutsModal";
import { DeviceModeContext, LangContext, SlideControlsSetter } from "./components/SlideCarousel";
import { CatalogContext } from "./components/ProductShowcase";
import { SystemBackground } from "./components/SystemBackground";
import { SIDEBAR_NAV_ITEMS, isTypingTarget } from "./data/navigation";
import { HomeView } from "./views/HomeView";
import { AiSolutionsView } from "./views/AiSolutionsView";
import { BiSolutionsView } from "./views/BiSolutionsView";
import { WebAppsView } from "./views/WebAppsView";
import { BpmSolutionsView } from "./views/BpmSolutionsView";
import { BlogView } from "./views/BlogView";
import { ContactView } from "./views/ContactView";
import { COLOR_THEMES, getColorThemeOption } from "./data/colorThemes";
import { StatusLed } from "./components/StatusLed";
import { Toaster } from "./components/Toaster";
import { notify } from "./lib/toast";
import { PRODUCTS } from "./data/products";
import { toView, viewMeta, viewUrl, VIEW_IDS } from "./lib/views";
import { BACKGROUND_PATTERNS } from "./data/backgroundPatterns";
import { useAnimatedPresence } from "./hooks/useAnimatedPresence";
import { usePreference } from "./hooks/usePreference";
import { useStartupChime } from "./hooks/useStartupChime";
import { useAppFeel } from "./hooks/useAppFeel";
import { AppMenu } from "./components/AppMenu";
import { Screensaver } from "./components/Screensaver";
import { AppStatus } from "./components/AppStatus";
import { SOUND_KEY } from "./lib/sound";
import { ENTER_MS, EXIT_MS, motionMs } from "./lib/ui";
const BOOT_STEPS = [["boot_modules", 25], ["boot_agents", 45], ["boot_telemetry", 65], ["boot_ui", 85], ["boot_ready", 100]];
function App({ initialView = "" }) {
  const [isBooting, setIsBooting] = useState(!initialView);
  const [bootProgress, setBootProgress] = useState(0);
  useEffect(() => {
    if (initialView) return;
    let target = 40;
    let shown = 0;
    let done;
    const reach = (value) => {
      target = Math.max(target, value);
    };
    const finish = () => reach(100);
    Promise.resolve(document.fonts?.ready).then(() => reach(75));
    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish, { once: true });
    const cap = setTimeout(finish, 4000);
    const interval = setInterval(() => {
      shown = Math.min(target, shown + 3);
      setBootProgress(shown);
      if (shown < 100) return;
      clearInterval(interval);
      done = setTimeout(() => setIsBooting(false), 500);
    }, 35);
    return () => {
      clearInterval(interval);
      clearTimeout(cap);
      clearTimeout(done);
      window.removeEventListener("load", finish);
    };
  }, []);
  const [currentTab, setCurrentTab] = useState(initialView || "home");
  const [lang, setLang] = usePreference("persol_lang", "fa", (value) => value === "fa" || value === "en");
  const [theme, setTheme] = usePreference("persol_theme", "light", (value) => value === "light" || value === "dark");
  const switchTheme = (next) => {
    notify(t(lang, "toast.theme"));
    if (!document.startViewTransition) return setTheme(next);
    document.documentElement.classList.add("theme-instant");
    document.startViewTransition(() => flushSync(() => setTheme(next))).finished.finally(() => document.documentElement.classList.remove("theme-instant"));
  };
  const [colorTheme, setColorTheme] = usePreference("persol_color_theme", "cyan", (value) => COLOR_THEMES.some((item) => item.id === value));
  const [bgPattern, setBgPattern] = usePreference("persol_bg_pattern", "matrix-grid", (value) => BACKGROUND_PATTERNS.some((item) => item.id === value));
  const [textScale, setTextScale] = usePreference("persol_text_scale", "normal", (value) => value === "normal" || value === "large");
  useEffect(() => {
    document.documentElement.style.fontSize = textScale === "large" ? "112.5%" : "";
  }, [textScale]);
  const [deviceMode, setDeviceMode] = useState("expanded");
  const [isPhoneLandscape, setIsPhoneLandscape] = useState(false);
  const [slideControls, setSlideControls] = useState(null);
  const [isSidebarDocked, setIsSidebarDocked] = useState(true);
  const [isNarrow, setIsNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => {
      setIsNarrow(mq.matches);
      setIsSidebarDocked(!mq.matches);
      setIsSidebarHovered(false);
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  const [isSidebarHovered, setIsSidebarHovered] = useState(false);
  const [lite, setLite] = useState(null);
  const toggleLite = () => {
    setLite(!lite);
    try {
      localStorage.setItem("persol_lite", lite ? "0" : "1");
    } catch {
    }
  };
  useEffect(() => {
    try {
      setLite(localStorage.getItem("persol_lite") === "1");
    } catch {
      setLite(false);
    }
  }, []);
  const [sound, setSound] = usePreference(SOUND_KEY,"on", (value) => value === "on" || value === "off");
  const toggleSound = () => setSound(sound === "on" ? "off" : "on");
  useStartupChime(!isBooting && lite !== null, sound === "on");
  useAppFeel();
  useEffect(() => {
    document.documentElement.dir = t(lang, "app.dir");
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => {
    document.documentElement.setAttribute("data-color-theme", colorTheme);
    document.documentElement.classList.toggle("light-theme", theme === "light");
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "light" ? "#ffffff" : "#0e1015");
  }, [colorTheme, theme]);
  useEffect(() => {
    const { swatch, secondaryHex } = getColorThemeOption(colorTheme);
    for (const link of document.querySelectorAll('link[rel="icon"]')) Object.assign(link, { type: "image/svg+xml", href: logoIcon(swatch, secondaryHex) });
  }, [colorTheme, currentTab]);
  const [isGlitching, setIsGlitching] = useState(false);
  const [isStabilizing, setIsStabilizing] = useState(false);
  const [stageRefreshKey, setStageRefreshKey] = useState(0);
  const [isAiPortalOpen, setIsAiPortalOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [isProposalOpen, setIsProposalOpen] = useState(false);
  const [proposalService, setProposalService] = useState("");
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setIsAdminOpen(params.has("admin"));
    if (params.has("assistant")) setIsAiPortalOpen(true);
    const service = params.get("proposal");
    if (!Object.hasOwn(PRODUCTS, service ?? "")) return;
    setProposalService(service);
    setIsProposalOpen(true);
  }, []);
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const [catalogProduct, setCatalogProduct] = useState("");
  const openCatalog = useCallback((id) => {
    setCatalogProduct(id);
    setIsCatalogOpen(true);
  }, []);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const glitchTimer = useRef(null);
  const targetTab = useRef(currentTab);
  const glitchThen = (apply) => {
    clearTimeout(glitchTimer.current);
    setIsStabilizing(false);
    setIsGlitching(true);
    glitchTimer.current = setTimeout(() => {
      apply();
      setIsGlitching(false);
      setIsStabilizing(true);
      glitchTimer.current = setTimeout(() => setIsStabilizing(false), motionMs(ENTER_MS));
    }, motionMs(EXIT_MS));
  };
  useEffect(() => () => clearTimeout(glitchTimer.current), []);
  const showTab = (newTab) => {
    targetTab.current = newTab;
    glitchThen(() => {
      setCurrentTab(newTab);
      requestAnimationFrame(() => document.activeElement === document.body && document.getElementById("main")?.focus({ preventScroll: true }));
    });
  };
  const handleTabChange = (newTab) => {
    if (newTab === targetTab.current) return;
    window.history.pushState(null, "", viewUrl(newTab));
    showTab(newTab);
  };
  useEffect(() => {
    const showUrlView = () => {
      const view = toView(new URLSearchParams(window.location.search).get("view")) || "home";
      if (view !== targetTab.current) showTab(view);
    };
    window.addEventListener("popstate", showUrlView);
    return () => window.removeEventListener("popstate", showUrlView);
  }, []);
  useEffect(() => {
    document.title = viewMeta(currentTab, lang).title;
  }, [currentTab, lang]);
  const themeXfadeRan = useRef(false);
  useEffect(() => {
    if (themeXfadeRan.current) {
      const root = document.querySelector("[data-color-theme]");
      root?.classList.add("theme-xfade");
      const t = setTimeout(() => root?.classList.remove("theme-xfade"), 500);
      return () => clearTimeout(t);
    }
    themeXfadeRan.current = true;
  }, [colorTheme, theme]);
  useEffect(() => {
    if (isBooting) return;
    const getDigitIndex = (e) => {
      if (e.code && /^(Digit|Numpad)[1-9]$/.test(e.code)) {
        return Number(e.code.slice(-1)) - 1;
      }
      if (/^[1-9]$/.test(e.key)) {
        return Number(e.key) - 1;
      }
      const persianDigits = "\u06F1\u06F2\u06F3\u06F4\u06F5\u06F6\u06F7\u06F8\u06F9";
      const faIdx = persianDigits.indexOf(e.key);
      if (faIdx !== -1) return faIdx;
      return null;
    };
    const handleGlobalKeyDown = (e) => {
      if (e.metaKey || e.altKey) return;
      if (isTypingTarget(e.target)) return;
      const hasOtherModal = Boolean(
        document.querySelector('[data-os-modal="true"]:not([data-shortcuts-modal="true"])')
      );
      if (e.ctrlKey) {
        const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
        const view = VIEW_IDS[VIEW_IDS.indexOf(currentTab) + step];
        if (!step || e.shiftKey || document.querySelector('[data-os-modal="true"]')) return;
        e.preventDefault();
        if (view !== undefined) handleTabChange(view);
        return;
      }
      if (e.key === "?" || e.key === "\u061F" || e.code === "Slash" && e.shiftKey) {
        if (hasOtherModal) return;
        e.preventDefault();
        setIsShortcutsOpen((prev) => !prev);
        return;
      }
      const digitIdx = getDigitIndex(e);
      if (digitIdx !== null && digitIdx >= 0 && digitIdx < SIDEBAR_NAV_ITEMS.length) {
        if (hasOtherModal) return;
        e.preventDefault();
        setIsShortcutsOpen(false);
        const targetItem = SIDEBAR_NAV_ITEMS[digitIdx];
        if (targetItem) {
          handleTabChange(targetItem.id);
        }
      }
    };
    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, [isBooting, currentTab, isGlitching]);
  const handleRefreshCurrentTab = () => {
    if (isGlitching) return;
    glitchThen(() => setStageRefreshKey((prev) => prev + 1));
  };
  const { shouldRender: showBoot, isClosing: isBootClosing } = useAnimatedPresence(isBooting);
  const bootScreen = <div
      dir={t(lang, "app.dir")}
      data-color-theme={colorTheme}
      className={`${lite === null ? "invisible " : ""}fixed inset-0 flex flex-col items-center justify-center p-6 font-mono z-[100] ${isBootClosing ? "animate-fadeOut" : ""} ${theme === "light" ? "light-theme bg-[#f1f3f7] text-slate-900" : "bg-slate-950 text-slate-300"}`}
    >
        <div className={`w-full max-w-md space-y-6 ${isBootClosing ? "launch-zoom" : "os-packet-in"}`}>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="icon-tile w-10 h-10 animate-pulse">
                <IconArt name="ai-solutions" size="md" />
              </div>
              <div className="space-y-1">
                <p className="text-base font-bold text-white tracking-widest">
                  {t(lang, "app.brand")}
                </p>
                <p className="text-xs text-slate-500">
                  {t(lang, "app.kernel")}
                </p>
              </div>
            </div>

            <button
      type="button"
      onClick={() => setLang(lang === "fa" ? "en" : "fa")}
      className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white text-xs font-mono transition-colors cursor-pointer flex items-center gap-1.5"
      title={t(lang, "app.switch_title")}
    >
              <IconArt name="globe" size="xs" still className="text-slate-400" />
              <span>{t(lang, "app.switch_label")}</span>
            </button>
          </div>

          <div className="flex flex-col items-center gap-5 py-4">
            <div className="icon-tile w-24 h-24 !rounded-[22px] shadow-[0_14px_30px_-12px_rgba(var(--theme-glow-rgb),0.45)]">
              <div className={bootProgress < 100 ? "boot-flicker" : ""}>
                <PBMonogramLogo size="lg" showGlow={bootProgress >= 100} />
              </div>
            </div>
            <div className="w-full max-w-72 space-y-2">
              <div
      role="progressbar"
      aria-label={t(lang, "app.boot")}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={bootProgress}
      className="mac-bar"
    >
                <div style={{ width: `${bootProgress}%` }} />
              </div>
              <p dir="ltr" className="text-center text-[11px] text-slate-400 tabular-nums">{toLocalizedDigits(bootProgress, lang)}%</p>
            </div>
          </div>

          <ul className="text-xs font-mono space-y-1.5 border-t border-slate-800 pt-4">
            {BOOT_STEPS.map(([key, end], index) => {
              const installed = bootProgress >= end;
              const installing = !installed && bootProgress >= (BOOT_STEPS[index - 1]?.[1] ?? 0);
              const label = t(lang, `app.${key}`);
              return <li key={key} className={`flex items-center gap-2 transition-opacity ${installed ? "text-slate-400" : installing ? "text-white" : "text-slate-500 opacity-40"}`}>
                <IconArt name={installing ? "refresh" : "check-circle"} size="xs" still className={installing ? "animate-spin" : installed ? "text-[var(--theme-accent)]" : "invisible"} />
                <span>{installed ? label : label.replace(/^\[[^\]]*\]\s*/, "")}</span>
              </li>;
            })}
          </ul>
        </div>
      </div>;
  const openAiPortal = (prompt) => {
    if (typeof prompt === "string") setAiPrompt(prompt);
    setIsAiPortalOpen(true);
  };
  const openProposal = () => setIsProposalOpen(true);
  const solutionProps = { lang, onOpenProposalModal: openProposal };
  const stageView = <>
      {currentTab === "home" && <HomeView
        lang={lang}
        setCurrentTab={handleTabChange}
        onOpenAiPortal={openAiPortal}
        onOpenProposalModal={openProposal}
        lite={lite}
        onToggleLite={toggleLite}
      />}
      {currentTab === "ai-solutions" && <AiSolutionsView lang={lang} onOpenAiPortal={openAiPortal} onOpenProposalModal={openProposal} />}
      {currentTab === "bi-solutions" && <BiSolutionsView {...solutionProps} />}
      {currentTab === "web-apps" && <WebAppsView {...solutionProps} setCurrentTab={handleTabChange} />}
      {currentTab === "bpm-solutions" && <BpmSolutionsView {...solutionProps} />}
      {currentTab === "blog" && <BlogView lang={lang} onOpenProposalModal={openProposal} />}
      {currentTab === "contact" && <ContactView lang={lang} onOpenProposalModal={openProposal} onOpenCatalogModal={() => openCatalog("")} onNavigate={handleTabChange} />}
    </>;
  const ribbonDivider = <div aria-hidden="true" className="w-px h-4 bg-[rgba(var(--theme-glow-rgb),0.15)]" />;
  const ribbonStatus = <>
      <div aria-hidden="true" className="flex items-center gap-1.5 opacity-80 text-[11px]">
        <IconArt name="radio" size="xs" className="animate-pulse" />
        <span>{t(lang, "app.signal_status")}</span>
      </div>
      {ribbonDivider}
      <button
    type="button"
    onClick={handleRefreshCurrentTab}
    disabled={isGlitching}
    className="flex items-center gap-1.5 opacity-80 hover:opacity-100 text-[11px] cursor-pointer disabled:opacity-30"
    title={t(lang, "app.reload")}
    aria-label={t(lang, "app.reload")}
  >
        <IconArt name="refresh" size="xs" still className={`${isGlitching ? "animate-spin":""}`} />
        <span>{t(lang, "app.reload_short")}</span>
      </button>
    </>;
  const ribbonHomeEnd = !isSidebarDocked && VIEW_IDS.indexOf(currentTab) !== -1 ? <>
      <button
    type="button"
    onClick={() => handleTabChange(VIEW_IDS[VIEW_IDS.indexOf(currentTab) + 1])}
    disabled={VIEW_IDS.indexOf(currentTab) === VIEW_IDS.length - 1}
    title={`${t(lang, "a11y.next_view")} (Ctrl + →)`}
    aria-label={`${t(lang, "a11y.next_view")} (Ctrl + →)`}
    className="flex items-center leading-none opacity-80 hover:opacity-100 font-mono text-[11px] cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
  >
        <IconArt name="play" size="xs" still className="rotate-180" />
        <span dir="ltr" className="translate-y-0.25"> End</span>
      </button>
      {ribbonDivider}
      <button
    type="button"
    onClick={() => handleTabChange(VIEW_IDS[VIEW_IDS.indexOf(currentTab) - 1])}
    disabled={VIEW_IDS.indexOf(currentTab) === 0}
    title={`${t(lang, "a11y.previous_view")} (Ctrl + ←)`}
    aria-label={`${t(lang, "a11y.previous_view")} (Ctrl + ←)`}
    className="flex items-center leading-none opacity-80 hover:opacity-100 font-mono text-[11px] cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
  >
        <span dir="ltr" className="translate-y-0.25">Home </span>
        <IconArt name="play" size="xs" still />
      </button>
    </> : null;
  return <>
    {showBoot && bootScreen}
    <div
    inert={isBooting}
    dir={t(lang, "app.dir")}
    data-color-theme={colorTheme}
    className={`${lite === null ? "invisible " : ""}app-shell ${initialView || isBooting ? "" : "app-launch "}h-dvh w-screen overflow-hidden flex flex-col font-sans selection:bg-slate-300 selection:text-slate-900 relative antialiased transition-colors ${theme === "light" ? "light-theme bg-[#f1f3f7] text-slate-900" : "bg-[#0e1015] text-[#e2e8f0]"}`}
  >

      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:start-2 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-slate-200 focus:text-slate-950 focus:text-sm focus:font-bold">{t(lang, "a11y.skip")}</a>

      <SystemBackground pattern={bgPattern} theme={theme} />

      <Toaster />

      <Screensaver lang={lang} active={!isBooting} />

      <AppStatus lang={lang} theme={theme} />

      <AppMenu lang={lang} theme={theme} sound={sound} onReload={handleRefreshCurrentTab} onToggleTheme={() => switchTheme(theme === "dark" ? "light" : "dark")} onToggleSound={toggleSound} />

      <SlideControlsSetter.Provider value={setSlideControls}>

      <Header
    currentTab={currentTab}
    setCurrentTab={handleTabChange}
    lite={lite}
    onToggleLite={toggleLite}
    isNarrow={isNarrow}
    sound={sound}
    onToggleSound={toggleSound}
    lang={lang}
    setLang={setLang}
    theme={theme}
    setTheme={switchTheme}
    colorTheme={colorTheme}
    setColorTheme={(id) => {
      setColorTheme(id);
      notify(t(lang, "toast.theme"));
    }}
    bgPattern={bgPattern}
    setBgPattern={setBgPattern}
    deviceMode={deviceMode}
    setDeviceMode={setDeviceMode}
    onOpenAiPortal={() => setIsAiPortalOpen(true)}
    onOpenProposalModal={() => setIsProposalOpen(true)}
    textScale={textScale}
    onToggleTextSize={() => setTextScale(textScale === "large" ? "normal" : "large")}
  />


      <div className="app-stage flex-1 min-h-0 flex overflow-hidden relative">


        <div
    className={`h-full flex-shrink-0 transition-transform duration-(--dur-enter) ${isSidebarDocked ? "relative z-20" : `absolute z-30 start-0 ${isSidebarHovered ? "" : lang === "fa" ? "translate-x-20 sm:translate-x-24" : "-translate-x-20 sm:-translate-x-24"}`}`}
    onMouseEnter={() => !isSidebarDocked && !isNarrow && setIsSidebarHovered(true)}
    onMouseLeave={() => !isSidebarDocked && setIsSidebarHovered(false)}
  >
          <TerminalSideDock
    currentTab={currentTab}
    onSelectTab={(tab) => {
      if (isNarrow) setIsSidebarHovered(false);
      handleTabChange(tab);
    }}
    lang={lang}
    theme={theme}
    isDocked={isSidebarDocked}
    onOpenAdmin={() => setIsAdminOpen(true)}
    onToggleDock={() => {
      setIsSidebarDocked((prev) => {
        const next = !prev;
        if (!next) setIsSidebarHovered(false);
        return next;
      });
    }}
  />
        </div>
        

        {!isSidebarDocked && !isSidebarHovered && <div
    aria-label={t(lang, "a11y.toggle_dock")}
    onClick={() => setIsSidebarHovered(true)}
    onMouseEnter={() => !isNarrow && setIsSidebarHovered(true)}
    className={`absolute top-0 bottom-0 w-4 z-20 cursor-pointer ${lang === "fa" ? "right-0" : "left-0"}`}
  />}

        {!isSidebarDocked && isSidebarHovered && isNarrow && <div
    aria-hidden="true"
    onClick={() => setIsSidebarHovered(false)}
    className="absolute inset-0 z-20 cursor-pointer bg-slate-950/25"
  />}



        <main id="main" tabIndex={-1} className="flex-1 h-full min-h-0 overflow-hidden relative flex flex-col bg-slate-950/20">
          <div id="scroll-progress" aria-hidden="true" className="scroll-progress absolute top-0 start-0 h-0.5 w-0 z-10" />

          <div dir={lang === "fa" ? "ltr" : "rtl"} className={`px-3 py-2 border-b flex items-center justify-between text-xs font-mono transition-colors ${theme === "light" ? "bg-slate-200/90 border-slate-300 text-slate-800" : "bg-slate-900/90 border-slate-800 text-slate-300"}`}>

            <div className="flex items-center gap-2">
              <StatusLed />
              <div dir="ltr" className="flex items-center gap-2">
                <span lang="en" className="font-bold tracking-wider">
                  <span className="hidden sm:inline">PERSOL://STAGE/</span>{currentTab.toUpperCase()}
                </span>
                <span className="hidden sm:block w-px h-4 bg-[rgba(var(--theme-glow-rgb),0.15)]" />
                <span className="hidden sm:inline opacity-60">{t(lang, `app.routes.${currentTab}`)}</span>
                <span role="status" className="sr-only">{t(lang, `app.routes.${currentTab}`)}</span>
              </div>
            </div>


            <div dir="ltr" className="flex items-center gap-2.5 sm:gap-3">
              {lang === "en" && ribbonHomeEnd}
              <div className="hidden sm:contents">
                {lang === "en" && ribbonHomeEnd && ribbonDivider}
                {ribbonStatus}
                {lang !== "en" && ribbonHomeEnd && ribbonDivider}
              </div>
              {lang !== "en" && ribbonHomeEnd}
            </div>
          </div>


          <LangContext.Provider value={lang}>
          <DeviceModeContext.Provider value={deviceMode}>
          <CatalogContext.Provider value={openCatalog}>
          <div className="flex-1 min-h-0 overflow-hidden relative flex flex-col">
            

            {isGlitching && <div className="absolute inset-0 z-50 pointer-events-none terminal-scanlines bg-slate-950/40 backdrop-blur-[2px] flex items-center justify-center">
                <div className="bg-slate-900/90 border border-slate-700 px-4 py-2 rounded-lg text-slate-200 font-mono text-xs shadow-2xl flex items-center gap-2 animate-pulse">
                  <IconArt name="activity" className="animate-spin" />
                  <span>{t(lang, "app.resync")}</span>
                </div>
              </div>}


            {deviceMode === "mobile" ? <div className="relative h-full overflow-hidden p-3 sm:p-4 flex items-center justify-center">
                <button
      type="button"
      onClick={() => setIsPhoneLandscape((prev) => !prev)}
      className={`absolute top-2 start-2 z-40 p-1.5 rounded-lg border transition-colors cursor-pointer ${theme === "light" ? "bg-white/90 hover:bg-slate-200 border-slate-300 text-slate-700" : "bg-slate-900/90 hover:bg-slate-800 border-slate-700 text-slate-300"}`}
      title={t(lang, "a11y.device_view")}
      aria-label={t(lang, "a11y.device_view")}
    >
                  <IconArt name="smartphone" size="xs" still className={isPhoneLandscape ? "rotate-90" : ""} />
                </button>
                <div className={`w-full my-auto h-full animate-fadeIn ${isPhoneLandscape ? "max-w-[820px] max-h-[460px]" : "max-w-md max-h-[820px]"}`}>
                  <div className={`relative h-full rounded-[40px] border-[6px] p-2.5 sm:p-3.5 overflow-hidden transition-colors duration-(--dur-enter) flex flex-col ${theme === "light" ? "border-slate-300 bg-[#f8fafc] shadow-2xl ring-1 ring-slate-300" : "border-slate-800 bg-[#12151c] shadow-[0_0_50px_rgba(226,232,240,0.12)] ring-1 ring-slate-700/60"}`}>

                    <div aria-hidden="true" className={`flex items-center justify-between px-3.5 pt-1 pb-2.5 text-[11px] font-mono border-b mb-2.5 rounded-lg transition-colors shrink-0 ${theme === "light" ? "text-slate-700 border-slate-200 bg-slate-200/70" : "text-slate-300 border-slate-800 bg-slate-900/80"}`}>
                      <div dir="ltr" className="flex items-center gap-1.5 font-bold">
                        <span>PBS</span>
                        <StatusLed />
                      </div>
                      <div className="w-20 h-4 bg-slate-950 rounded-full border border-slate-800 flex items-center justify-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-slate-400" />
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-800" />
                      </div>
                      <div className="flex items-center gap-2">
                        <IconArt name="wifi" size="xs" />
                        <IconArt name="battery" size="xs" />
                      </div>
                    </div>


                    <div
    key={`mobile-${currentTab}-${stageRefreshKey}`}
    className={`flex-1 min-h-0 flex flex-col overflow-hidden relative mobile-app-stage ${isGlitching ? "terminal-glitch-out" : isStabilizing ? "terminal-glitch-in" : ""}`}
  >
                      {stageView}
                    </div>


                    <div className="pt-4 pb-1 flex justify-center">
                      <div className="w-32 h-1 rounded-full bg-slate-300/60 shadow-[0_0_10px_rgba(226,232,240,0.6)]" />
                    </div>
                  </div>
                </div>
              </div> : (

    <div
      key={`expanded-${currentTab}-${stageRefreshKey}`}
      className={`flex-1 min-h-0 flex flex-col h-full w-full overflow-hidden ${isGlitching ? "terminal-glitch-out" : isStabilizing ? "terminal-glitch-in" : ""}`}
    >
                {stageView}
              </div>
  )}

          </div>
          </CatalogContext.Provider>
          </DeviceModeContext.Provider>
          </LangContext.Provider>

        </main>
      </div>


      <Footer
    lang={lang}
    theme={theme}
    setCurrentTab={handleTabChange}
    onOpenProposalModal={() => setIsProposalOpen(true)}
    onOpenCatalogModal={() => openCatalog("")}
    onOpenShortcuts={() => setIsShortcutsOpen(true)}
    slideControls={slideControls}
    onOpenSidebar={() => setIsSidebarHovered(true)}
  />


      <AiAssistantModal
    isOpen={isAiPortalOpen}
    onClose={() => setIsAiPortalOpen(false)}
    lang={lang}
    prompt={aiPrompt}
    onPromptSent={() => setAiPrompt("")}
    onNavigate={handleTabChange}
    onOpenProposalModal={() => setIsProposalOpen(true)}
    currentTab={currentTab}
  />

      <ProposalModal
    isOpen={isProposalOpen && !isBooting}
    initialService={proposalService}
    onClose={() => setIsProposalOpen(false)}
    lang={lang}
  />

      <CatalogModal
    isOpen={isCatalogOpen}
    initialProduct={catalogProduct}
    onClose={() => setIsCatalogOpen(false)}
    lang={lang}
  />

      <AdminModal
    isOpen={isAdminOpen && !isBooting}
    onClose={() => setIsAdminOpen(false)}
    lang={lang}
  />

      <KeyboardShortcutsModal
    isOpen={isShortcutsOpen}
    onClose={() => setIsShortcutsOpen(false)}
    lang={lang}
    theme={theme}
    currentTab={currentTab}
    onSelectTab={handleTabChange}
  />

      </SlideControlsSetter.Provider>
    </div>
  </>;
}
export {
  App as default
};
