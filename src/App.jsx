"use client";
import { useEffect, useRef, useState } from "react";
import { t } from "./lib/lang";
import {
  Wifi,
  BatteryCharging,
  Cpu,
  Activity,
  Zap,
  Globe,
  Radio,
  RefreshCw
} from "lucide-react";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { TerminalSideDock } from "./components/TerminalSideDock";
import { AiAssistantModal } from "./components/AiAssistantModal";
import { ProposalModal } from "./components/ProposalModal";
import { CatalogModal } from "./components/CatalogModal";
import { KeyboardShortcutsModal } from "./components/KeyboardShortcutsModal";
import { DeviceModeContext } from "./components/SlideCarousel";
import { SystemBackground } from "./components/SystemBackground";
import { SIDEBAR_NAV_ITEMS, isTypingTarget } from "./data/navigation";
import { HomeView } from "./views/HomeView";
import { AiSolutionsView } from "./views/AiSolutionsView";
import { BiSolutionsView } from "./views/BiSolutionsView";
import { WebAppsView } from "./views/WebAppsView";
import { BpmSolutionsView } from "./views/BpmSolutionsView";
import { ProjectsView } from "./views/ProjectsView";
import { BlogView } from "./views/BlogView";
import { AboutView } from "./views/AboutView";
import { ContactView } from "./views/ContactView";
import { COLOR_THEMES } from "./data/colorThemes";
import { BACKGROUND_PATTERNS } from "./data/backgroundPatterns";
function App() {
  const [isBooting, setIsBooting] = useState(true);
  const [bootProgress, setBootProgress] = useState(0);
  useEffect(() => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 20;
      if (progress > 100) progress = 100;
      setBootProgress(Math.min(progress, 100));
      if (progress >= 100) {
        clearInterval(interval);
        setTimeout(() => setIsBooting(false), 500);
      }
    }, 150);
    return () => clearInterval(interval);
  }, []);
  const [currentTab, setCurrentTab] = useState("home");
  const [lang, setLang] = useState("fa");
  const [theme, setTheme] = useState("dark");
  const [colorTheme, setColorTheme] = useState("navy");
  const [bgPattern, setBgPattern] = useState("matrix-grid");
  const prefsReady = useRef(false);
  const [deviceMode, setDeviceMode] = useState("expanded");
  const [isSidebarDocked, setIsSidebarDocked] = useState(true);
  const [isSidebarHovered, setIsSidebarHovered] = useState(false);
  useEffect(() => {
    try {
      const savedLang = localStorage.getItem("persol_lang");
      if (savedLang === "en" || savedLang === "fa") setLang(savedLang);
      const savedTheme = localStorage.getItem("persol_theme");
      if (savedTheme === "light" || savedTheme === "dark") setTheme(savedTheme);
      const savedColor = localStorage.getItem("persol_color_theme");
      if (savedColor && COLOR_THEMES.some((item) => item.id === savedColor)) setColorTheme(savedColor);
      const savedBg = localStorage.getItem("persol_bg_pattern");
      if (savedBg && BACKGROUND_PATTERNS.some((item) => item.id === savedBg)) setBgPattern(savedBg);
    } catch {
    }
  }, []);
  useEffect(() => {
    const dir = t(lang, "app.dir");
    document.documentElement.dir = dir;
    document.documentElement.lang = lang;
    if (!prefsReady.current) return;
    try {
      localStorage.setItem("persol_lang", lang);
    } catch {
    }
  }, [lang]);
  useEffect(() => {
    document.documentElement.setAttribute("data-color-theme", colorTheme);
    document.documentElement.classList.toggle("light-theme", theme === "light");
    if (!prefsReady.current) return;
    try {
      localStorage.setItem("persol_color_theme", colorTheme);
      localStorage.setItem("persol_theme", theme);
    } catch {
    }
  }, [colorTheme, theme]);
  useEffect(() => {
    if (!prefsReady.current) return;
    try {
      localStorage.setItem("persol_bg_pattern", bgPattern);
    } catch {
    }
  }, [bgPattern]);
  useEffect(() => {
    prefsReady.current = true;
  }, []);
  const [isGlitching, setIsGlitching] = useState(false);
  const [isStabilizing, setIsStabilizing] = useState(false);
  const [stageRefreshKey, setStageRefreshKey] = useState(0);
  const [isAiPortalOpen, setIsAiPortalOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [isProposalOpen, setIsProposalOpen] = useState(false);
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [selectedArticleId, setSelectedArticleId] = useState();
  const handleSelectArticle = (artId) => {
    setSelectedArticleId(artId);
    handleTabChange("blog");
  };
  const glitchThen = (apply) => {
    setIsGlitching(true);
    setTimeout(() => {
      apply();
      setIsGlitching(false);
      setIsStabilizing(true);
      setTimeout(() => {
        setIsStabilizing(false);
      }, 220);
    }, 180);
  };
  const handleTabChange = (newTab) => {
    if (newTab === currentTab && !isGlitching) return;
    glitchThen(() => setCurrentTab(newTab));
  };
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
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (isTypingTarget(e.target)) return;
      const hasOtherModal = Boolean(
        document.querySelector('[data-os-modal="true"]:not([data-shortcuts-modal="true"])')
      );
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
  if (isBooting) {
    return <div
      dir={t(lang, "app.dir")}
      data-color-theme={colorTheme}
      className={`fixed inset-0 flex flex-col items-center justify-center p-6 font-mono z-[100] animate-fadeIn ${theme === "light" ? "light-theme bg-[#f1f3f7] text-slate-900" : "bg-slate-950 text-slate-300"}`}
    >
        <div className="w-full max-w-md space-y-6 os-packet-in">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-slate-900 flex items-center justify-center border border-slate-700 animate-pulse">
                <Cpu className="w-6 h-6 text-slate-300" />
              </div>
              <div className="space-y-1">
                <h2 className="text-base font-bold text-white tracking-widest">
                  {t(lang, "app.brand")}
                </h2>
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
              <Globe className="w-3.5 h-3.5 text-slate-400" />
              <span>{t(lang, "app.switch_label")}</span>
            </button>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>{t(lang, "app.boot")}</span>
              <span dir="ltr">{Math.floor(bootProgress)}%</span>
            </div>
            <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
              <div
      className="h-full bg-slate-300 shadow-[0_0_10px_rgba(255,255,255,0.3)] transition-all duration-150 ease-out"
      style={{ width: `${bootProgress}%` }}
    />
            </div>
          </div>

          <div className="h-28 overflow-hidden text-xs text-slate-600 font-mono space-y-1.5 border-t border-slate-800 pt-4">
            <p className={bootProgress > 10 ? "text-slate-400" : "opacity-0"}>
              {t(lang, "app.boot_modules")}
            </p>
            <p className={bootProgress > 30 ? "text-slate-400" : "opacity-0"}>
              {t(lang, "app.boot_agents")}
            </p>
            <p className={bootProgress > 50 ? "text-slate-400" : "opacity-0"}>
              {t(lang, "app.boot_telemetry")}
            </p>
            <p className={bootProgress > 70 ? "text-slate-400" : "opacity-0"}>
              {t(lang, "app.boot_ui")}
            </p>
            <p className={bootProgress > 90 ? "text-white font-bold" : "opacity-0"}>
              {t(lang, "app.boot_ready")}
            </p>
          </div>
        </div>
      </div>;
  }
  const openAiPortal = (prompt) => {
    if (typeof prompt === "string") setAiPrompt(prompt);
    setIsAiPortalOpen(true);
  };
  const openProposal = () => setIsProposalOpen(true);
  const openCatalog = () => setIsCatalogOpen(true);
  const solutionProps = { lang, onOpenProposalModal: openProposal, onOpenCatalogModal: openCatalog };
  const stageView = <>
      {currentTab === "home" && <HomeView
        lang={lang}
        setCurrentTab={handleTabChange}
        onOpenAiPortal={openAiPortal}
        onOpenProposalModal={openProposal}
        onSelectArticle={handleSelectArticle}
      />}
      {currentTab === "ai-solutions" && <AiSolutionsView lang={lang} onOpenAiPortal={openAiPortal} onOpenProposalModal={openProposal} />}
      {currentTab === "bi-solutions" && <BiSolutionsView {...solutionProps} />}
      {currentTab === "web-apps" && <WebAppsView {...solutionProps} />}
      {currentTab === "bpm-solutions" && <BpmSolutionsView {...solutionProps} />}
      {currentTab === "projects" && <ProjectsView lang={lang} onOpenProposalModal={openProposal} />}
      {currentTab === "blog" && <BlogView lang={lang} selectedArticleId={selectedArticleId} onOpenProposalModal={openProposal} />}
      {currentTab === "about" && <AboutView lang={lang} onOpenProposalModal={openProposal} />}
      {currentTab === "contact" && <ContactView lang={lang} onOpenProposalModal={openProposal} />}
    </>;
  return <div
    dir={t(lang, "app.dir")}
    data-color-theme={colorTheme}
    className={`h-screen w-screen overflow-hidden flex flex-col font-sans selection:bg-slate-300 selection:text-slate-900 relative antialiased transition-colors duration-300 ${theme === "light" ? "light-theme bg-[#f1f3f7] text-slate-900" : "bg-[#0e1015] text-[#e2e8f0]"}`}
  >

      <SystemBackground pattern={bgPattern} theme={theme} />


      <Header
    currentTab={currentTab}
    setCurrentTab={handleTabChange}
    lang={lang}
    setLang={setLang}
    theme={theme}
    setTheme={setTheme}
    colorTheme={colorTheme}
    setColorTheme={setColorTheme}
    bgPattern={bgPattern}
    setBgPattern={setBgPattern}
    deviceMode={deviceMode}
    setDeviceMode={setDeviceMode}
    onOpenAiPortal={() => setIsAiPortalOpen(true)}
    onOpenProposalModal={() => setIsProposalOpen(true)}
  />


      <div className="flex-1 min-h-0 flex overflow-hidden relative z-10">
        

        <div
    className={`h-full flex-shrink-0 transition-all duration-300 ${isSidebarDocked ? "relative" : "absolute z-30"} ${!isSidebarDocked ? (lang === "fa" ? (isSidebarHovered ? "right-0" : "-right-20 sm:-right-24") : (isSidebarHovered ? "left-0" : "-left-20 sm:-left-24")) : ""}`}
    onMouseEnter={() => !isSidebarDocked && setIsSidebarHovered(true)}
    onMouseLeave={() => !isSidebarDocked && setIsSidebarHovered(false)}
  >
          <TerminalSideDock
    currentTab={currentTab}
    onSelectTab={handleTabChange}
    lang={lang}
    theme={theme}
    isGlitching={isGlitching}
    isDocked={isSidebarDocked}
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
    className={`absolute top-0 bottom-0 w-4 z-20 ${lang === "fa" ? "right-0" : "left-0"}`}
    onMouseEnter={() => setIsSidebarHovered(true)}
  />}



        <main className="flex-1 h-full min-h-0 overflow-hidden relative flex flex-col bg-slate-950/20">
          

          <div className={`px-3 py-2 border-b flex items-center justify-between text-xs font-mono transition-colors ${theme === "light" ? "bg-slate-200/90 border-slate-300 text-slate-800" : "bg-slate-900/90 border-slate-800 text-slate-300"}`}>

            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-slate-300 animate-pulse" />
              <span className="font-bold tracking-wider">
                PERSOL://STAGE/{currentTab.toUpperCase()}
              </span>
              <span className="hidden sm:inline opacity-60">
                — {t(lang, `app.routes.${currentTab}`)}
              </span>
            </div>


            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="hidden md:flex items-center gap-1.5 opacity-80 text-[11px]">
                <Radio className="w-3 h-3 text-slate-300 animate-pulse" />
                <span>SIGNAL 99.8%</span>
              </div>

              <div className="hidden lg:flex items-center gap-1.5 opacity-80 text-[11px]">
                <Zap className="w-3 h-3 text-amber-400" />
                <span>12.4ms</span>
              </div>


              <button
    type="button"
    onClick={handleRefreshCurrentTab}
    disabled={isGlitching}
    className="p-1.5 rounded-lg hover:bg-slate-500/20 transition-colors cursor-pointer"
    title={t(lang, "app.reload")}
  >
                <RefreshCw className={`w-3.5 h-3.5 ${isGlitching ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>


          <DeviceModeContext.Provider value={deviceMode}>
          <div className="flex-1 min-h-0 overflow-hidden relative flex flex-col">
            

            {isGlitching && <div className="absolute inset-0 z-50 pointer-events-none terminal-scanlines bg-slate-950/40 backdrop-blur-[2px] flex items-center justify-center">
                <div className="bg-slate-900/90 border border-slate-700 px-4 py-2 rounded-lg text-slate-200 font-mono text-xs shadow-2xl flex items-center gap-2 animate-pulse">
                  <Activity className="w-4 h-4 text-slate-300 animate-spin" />
                  <span>{t(lang, "app.resync")}</span>
                </div>
              </div>}


            {deviceMode === "mobile" ? <div className="h-full overflow-hidden p-3 sm:p-4 flex items-center justify-center">
                <div className="max-w-md w-full my-auto transition-all duration-300 h-full max-h-[820px]">
                  <div className={`relative h-full rounded-[40px] border-[6px] p-2.5 sm:p-3.5 overflow-hidden transition-all duration-300 flex flex-col ${theme === "light" ? "border-slate-300 bg-[#f8fafc] shadow-2xl ring-1 ring-slate-300" : "border-slate-800 bg-[#12151c] shadow-[0_0_50px_rgba(226,232,240,0.12)] ring-1 ring-slate-700/60"}`}>

                    <div className={`flex items-center justify-between px-3.5 pt-1 pb-2.5 text-[11px] font-mono border-b mb-2.5 rounded-lg transition-colors shrink-0 ${theme === "light" ? "text-slate-700 border-slate-200 bg-slate-200/70" : "text-slate-300 border-slate-800 bg-slate-900/80"}`}>
                      <div className="flex items-center gap-1.5 font-bold">
                        <span>PERSOL AI</span>
                        <span className="w-2 h-2 rounded-full bg-slate-300 animate-ping inline-block" />
                      </div>
                      <div className="w-20 h-4 bg-slate-950 rounded-full border border-slate-800 flex items-center justify-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-slate-400" />
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-800" />
                      </div>
                      <div className="flex items-center gap-2">
                        <Wifi className="w-3.5 h-3.5 text-slate-300" />
                        <BatteryCharging className="w-3.5 h-3.5 text-slate-300" />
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
          </DeviceModeContext.Provider>

        </main>
      </div>


      <Footer
    lang={lang}
    theme={theme}
    setCurrentTab={handleTabChange}
    onOpenProposalModal={() => setIsProposalOpen(true)}
    onOpenCatalogModal={() => setIsCatalogOpen(true)}
    onOpenShortcuts={() => setIsShortcutsOpen(true)}
  />


      <AiAssistantModal
    isOpen={isAiPortalOpen}
    onClose={() => setIsAiPortalOpen(false)}
    lang={lang}
    prompt={aiPrompt}
    onPromptSent={() => setAiPrompt("")}
  />

      <ProposalModal
    isOpen={isProposalOpen}
    onClose={() => setIsProposalOpen(false)}
    lang={lang}
  />

      <CatalogModal
    isOpen={isCatalogOpen}
    onClose={() => setIsCatalogOpen(false)}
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

    </div>;
}
export {
  App as default
};
