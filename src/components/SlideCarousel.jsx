import React, { useState, useEffect, useRef, useCallback, useContext } from "react";
import { IconArt } from "./IconArt";
import { isTypingTarget } from "../data/navigation";
import { useSlideMotion } from "../hooks/useSlideMotion";
import { t, toLocalizedDigits } from "../lib/lang";
const DeviceModeContext = React.createContext("expanded");
const LangContext = React.createContext("fa");
const JumpContext = React.createContext(() => {});
const SlideControlsSetter = React.createContext(() => {});
function SlideJump({ to, onClick, ...props }) {
  const jump = useContext(JumpContext);
  return <button type="button" onClick={() => { onClick?.(); jump(to); }} {...props} />;
}
function SlideArrow({ lang, theme, label, keyHint, icon, nudge, off, onClick }) {
  return <button
    type="button"
    onClick={onClick}
    aria-disabled={off}
    aria-label={t(lang, label)}
    title={`${t(lang, label)} (${keyHint})`}
    className={`relative w-8 h-10 sm:w-11 sm:h-11 rounded-lg flex items-center justify-center transition cursor-pointer group ${off ? "opacity-30 cursor-not-allowed" : "hover:scale-105 animate-pulse"} ${theme === "light" ? "bg-white/80 hover:bg-slate-200 border border-slate-300 text-slate-700 hover:text-slate-950 shadow-sm" : "bg-slate-200 hover:bg-white text-slate-950 font-bold border border-white shadow-[0_0_15px_rgba(var(--theme-glow-rgb),0.3)]"}`}
  >
      <IconArt name={icon} size="md" still className={`transition-transform ${off ? "" : nudge}`} />
    </button>;
}
const SlideCarousel = ({ children, theme }) => {
  const deviceMode = useContext(DeviceModeContext);
  const lang = useContext(LangContext);
  const setSlideControls = useContext(SlideControlsSetter);
  const [activeIndex, setActiveIndex] = useState(0);
  const { motionClass, run } = useSlideMotion();
  const scrollRef = useRef(null);
  const slides = React.Children.toArray(children).filter(React.isValidElement);
  useEffect(() => {
    if (slides.length > 0 && activeIndex >= slides.length) {
      setActiveIndex(0);
    }
  }, [slides.length, activeIndex]);
  const safeIndex = Math.min(activeIndex, Math.max(0, slides.length - 1));
  useEffect(() => {
    const scroller = scrollRef.current;
    const bar = document.getElementById("scroll-progress");
    if (!scroller || !bar) return;
    const update = () => {
      const max = scroller.scrollHeight - scroller.clientHeight;
      bar.style.width = max > 8 ? `${(scroller.scrollTop / max) * 100}%` : "0%";
    };
    scroller.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      scroller.removeEventListener("scroll", update);
      bar.style.width = "0%";
    };
  }, [deviceMode, safeIndex]);
  const goToSlide = useCallback(
    (targetIdx) => {
      if (motionClass || targetIdx === safeIndex || targetIdx < 0 || targetIdx >= slides.length) {
        return;
      }
      run(targetIdx > safeIndex ? "up" : "down", () => {
        setActiveIndex(targetIdx);
        if (scrollRef.current) scrollRef.current.scrollTop = 0;
        try {
          const url = new URL(window.location.href);
          url.searchParams.set("slide", String(targetIdx + 1));
          window.history.pushState(null, "", url);
        } catch {
        }
      });
    },
    [motionClass, safeIndex, slides.length]
  );
  const urlInitRef = useRef(false);
  useEffect(() => {
    if (deviceMode === "mobile" || urlInitRef.current) return;
    urlInitRef.current = true;
    const value = Number(new URLSearchParams(window.location.search).get("slide")) - 1;
    if (Number.isInteger(value) && value >= 0 && value < slides.length) setActiveIndex(value);
  }, [deviceMode, slides.length]);
  useEffect(() => {
    if (deviceMode === "mobile") return;
    const onPop = () => {
      const value = Number(new URLSearchParams(window.location.search).get("slide") || 1) - 1;
      if (Number.isInteger(value) && value >= 0 && value < slides.length) {
        setActiveIndex(value);
        if (scrollRef.current) scrollRef.current.scrollTop = 0;
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [deviceMode, slides.length]);
  const nextSlide = useCallback(() => {
    if (safeIndex < slides.length - 1) {
      goToSlide(safeIndex + 1);
    }
  }, [goToSlide, safeIndex, slides.length]);
  const prevSlide = useCallback(() => {
    if (safeIndex > 0) {
      goToSlide(safeIndex - 1);
    }
  }, [goToSlide, safeIndex]);
  useEffect(() => {
    if (deviceMode === "mobile") return;
    setSlideControls({ index: safeIndex, total: slides.length, prev: prevSlide, next: nextSlide });
  }, [deviceMode, safeIndex, slides.length, prevSlide, nextSlide, setSlideControls]);
  useEffect(() => () => setSlideControls(null), [setSlideControls]);
  useEffect(() => {
    if (deviceMode === "mobile") return;
    const handleKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (isTypingTarget(e.target)) return;
      if (document.querySelector('[data-os-modal="true"]')) return;
      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        nextSlide();
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        prevSlide();
      } else if (e.key === "Home" && slides.length > 1) {
        e.preventDefault();
        goToSlide(0);
      } else if (e.key === "End" && slides.length > 1) {
        e.preventDefault();
        goToSlide(slides.length - 1);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [deviceMode, nextSlide, prevSlide, goToSlide, slides.length]);
  if (!slides || slides.length === 0) return null;
  if (deviceMode === "mobile") {
    return <JumpContext.Provider value={(idx) => scrollRef.current?.children[idx]?.scrollIntoView({ behavior: "smooth", block: "nearest" })}>
      <div className="relative w-full h-full min-h-0">
        <div ref={scrollRef} className="cascade w-full h-full min-h-0 overflow-y-auto overflow-x-hidden px-2 py-2 space-y-4 mobile-scroll-feed">
          {slides.map((slide, idx) => <div key={idx} className="w-full">
              {slide}
            </div>)}
        </div>
      </div>
    </JumpContext.Provider>;
  }
  return <JumpContext.Provider value={goToSlide}>
    <div className="relative w-full h-full min-h-0 flex overflow-hidden">
      <div ref={scrollRef} className={`cascade flex-1 min-w-0 h-full min-h-0 max-w-7xl mx-auto px-2 sm:px-8 lg:px-10 flex flex-col overflow-y-auto overflow-x-hidden py-3 ${motionClass}`}>
        {slides.map((slide, idx) => <div key={idx} aria-hidden={idx !== safeIndex} className={idx === safeIndex ? "w-full my-auto" : "slide-idle w-full h-0 shrink-0 overflow-hidden invisible"}>
            {slide}
          </div>)}
      </div>


      <div className="hidden sm:flex relative z-20 shrink-0 flex-col items-center justify-end py-4 px-1 lg:px-5 select-none">
        <div className="flex flex-col items-center gap-2">
          <SlideArrow lang={lang} theme={theme} label="a11y.previous_slide" keyHint="↑" icon="chevron-up" nudge="group-hover:-translate-y-1" off={safeIndex === 0} onClick={prevSlide} />

          <span
    dir="ltr"
    className="text-[10px] font-mono tabular-nums font-bold text-slate-400 tracking-tight"
  >
            {toLocalizedDigits(`${String(safeIndex + 1).padStart(2, "0")}/${String(slides.length).padStart(2, "0")}`, lang)}
          </span>

          <SlideArrow lang={lang} theme={theme} label="a11y.next_slide" keyHint="↓" icon="chevron-down" nudge="group-hover:translate-y-1" off={safeIndex === slides.length - 1} onClick={nextSlide} />
        </div>
      </div>
    </div>
  </JumpContext.Provider>;
};
export {
  DeviceModeContext,
  LangContext,
  SlideControlsSetter,
  SlideJump,
  SlideCarousel
};
