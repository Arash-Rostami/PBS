import React, { useState, useEffect, useRef, useCallback, useContext } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";
import { isTypingTarget } from "../data/navigation";
import { ENTER_MS, EXIT_MS, motionMs } from "../lib/ui";
import { t, toLocalizedDigits } from "../lib/lang";
const DeviceModeContext = React.createContext("expanded");
const LangContext = React.createContext("fa");
const SlideCarousel = ({ children, theme }) => {
  const deviceMode = useContext(DeviceModeContext);
  const lang = useContext(LangContext);
  const [activeIndex, setActiveIndex] = useState(0);
  const [animationClass, setAnimationClass] = useState("");
  const [isAnimating, setIsAnimating] = useState(false);
  const outTimerRef = useRef(null);
  const inTimerRef = useRef(null);
  const scrollRef = useRef(null);
  const slides = React.Children.toArray(children).filter(React.isValidElement);
  useEffect(() => {
    if (slides.length > 0 && activeIndex >= slides.length) {
      setActiveIndex(0);
    }
  }, [slides.length, activeIndex]);
  useEffect(() => {
    return () => {
      if (outTimerRef.current) window.clearTimeout(outTimerRef.current);
      if (inTimerRef.current) window.clearTimeout(inTimerRef.current);
    };
  }, []);
  const safeIndex = Math.min(activeIndex, Math.max(0, slides.length - 1));
  const goToSlide = useCallback(
    (targetIdx) => {
      if (isAnimating || targetIdx === safeIndex || targetIdx < 0 || targetIdx >= slides.length) {
        return;
      }
      const direction = targetIdx > safeIndex ? "up" : "down";
      const styles = ["shutter", "chromatic"];
      const style = styles[Math.floor(Math.random() * styles.length)];
      setIsAnimating(true);
      setAnimationClass(`slide-${style}-out-${direction}`);
      outTimerRef.current = window.setTimeout(() => {
        setActiveIndex(targetIdx);
        if (scrollRef.current) scrollRef.current.scrollTop = 0;
        setAnimationClass(`slide-${style}-in-${direction}`);
        inTimerRef.current = window.setTimeout(() => {
          setAnimationClass("");
          setIsAnimating(false);
        }, motionMs(ENTER_MS));
      }, motionMs(EXIT_MS));
    },
    [isAnimating, safeIndex, slides.length]
  );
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
    return <div className="w-full h-full min-h-0 overflow-y-auto overflow-x-hidden px-1 py-1 space-y-4 mobile-scroll-feed">
        {slides.map((slide, idx) => <div key={idx} className="w-full">
            {slide}
          </div>)}
      </div>;
  }
  return <div className="relative w-full h-full min-h-0 flex overflow-hidden">

      <div ref={scrollRef} className={`flex-1 min-w-0 h-full min-h-0 max-w-7xl mx-auto px-2 sm:px-8 lg:px-10 flex flex-col overflow-y-auto overflow-x-hidden py-3 ${animationClass}`}>
        {slides.map((slide, idx) => <div key={idx} aria-hidden={idx !== safeIndex} className={idx === safeIndex ? "w-full my-auto" : "slide-idle w-full h-0 shrink-0 overflow-hidden invisible"}>
            {slide}
          </div>)}
      </div>


      <div className="relative z-20 shrink-0 flex flex-col items-center justify-end py-4 px-1 sm:px-5 select-none">
        <div className="flex flex-col items-center gap-2">
          <button
    type="button"
    onClick={prevSlide}
    aria-disabled={safeIndex === 0}
    aria-label={t(lang, "a11y.previous_slide")}
    title={`${t(lang, "a11y.previous_slide")} (↑)`}
    className={`relative w-8 h-10 sm:w-11 sm:h-11 rounded-lg flex items-center justify-center transition cursor-pointer group ${safeIndex === 0 ? "opacity-30 cursor-not-allowed" : "hover:scale-105 animate-pulse"} ${theme === "light" ? "bg-white/80 hover:bg-slate-200 border border-slate-300 text-slate-700 hover:text-slate-950 shadow-sm" : "bg-slate-200 hover:bg-white text-slate-950 font-bold border border-white shadow-[0_0_15px_rgba(255,255,255,0.3)]"}`}
  >
            <ChevronUp className={`w-5 h-5 transition-transform ${safeIndex !== 0 ? "group-hover:-translate-y-1" : ""}`} />
          </button>

          <span
    dir="ltr"
    className="text-[10px] font-mono tabular-nums font-bold text-slate-400 tracking-tight"
  >
            {String(safeIndex + 1).padStart(2, "0")}/{String(slides.length).padStart(2, "0")}
          </span>
          <span role="status" className="sr-only">{`${t(lang, "a11y.slide")} ${toLocalizedDigits(safeIndex + 1, lang)} / ${toLocalizedDigits(slides.length, lang)}`}</span>

          <button
    type="button"
    onClick={nextSlide}
    aria-disabled={safeIndex === slides.length - 1}
    aria-label={t(lang, "a11y.next_slide")}
    title={`${t(lang, "a11y.next_slide")} (↓)`}
    className={`relative w-8 h-10 sm:w-11 sm:h-11 rounded-lg flex items-center justify-center transition cursor-pointer group ${safeIndex === slides.length - 1 ? "opacity-30 cursor-not-allowed" : "hover:scale-105 animate-pulse"} ${theme === "light" ? "bg-white/80 hover:bg-slate-200 border border-slate-300 text-slate-700 hover:text-slate-950 shadow-sm" : "bg-slate-200 hover:bg-white text-slate-950 font-bold border border-white shadow-[0_0_15px_rgba(255,255,255,0.3)]"}`}
  >
            <ChevronDown className={`w-5 h-5 transition-transform ${safeIndex !== slides.length - 1 ? "group-hover:translate-y-1" : ""}`} />
          </button>
        </div>
      </div>
    </div>;
};
export {
  DeviceModeContext,
  LangContext,
  SlideCarousel
};
