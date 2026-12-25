import React, { useState, useEffect, useRef, useCallback, useContext } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";
import { isTypingTarget } from "../data/navigation";
const DeviceModeContext = React.createContext("expanded");
const SlideCarousel = ({ children, theme }) => {
  const deviceMode = useContext(DeviceModeContext);
  const [activeIndex, setActiveIndex] = useState(0);
  const [animationClass, setAnimationClass] = useState("");
  const [isAnimating, setIsAnimating] = useState(false);
  const outTimerRef = useRef(null);
  const inTimerRef = useRef(null);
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
        setAnimationClass(`slide-${style}-in-${direction}`);
        inTimerRef.current = window.setTimeout(() => {
          setAnimationClass("");
          setIsAnimating(false);
        }, 400);
      }, 300);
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

      <div className={`flex-1 min-w-0 h-full min-h-0 max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 flex flex-col overflow-y-auto overflow-x-hidden py-3 transition-all ${animationClass}`}>
        <div className="w-full my-auto">
          {slides[safeIndex]}
        </div>
      </div>


      <div className="relative z-20 shrink-0 flex flex-col items-center justify-end py-4 px-3 sm:px-5 select-none">
        <div className="flex flex-col items-center gap-2">
          <button
    type="button"
    onClick={prevSlide}
    disabled={safeIndex === 0}
    aria-label="Previous slide (ArrowUp)"
    title="Previous (↑)"
    className={`relative w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center transition-all duration-200 cursor-pointer group ${safeIndex === 0 ? "opacity-30 cursor-not-allowed animate-none" : "hover:scale-105 animate-pulse"} ${theme === "light" ? "bg-white/80 hover:bg-slate-200 border border-slate-300 text-slate-700 hover:text-slate-950 shadow-sm" : "bg-slate-200 hover:bg-white text-slate-950 font-bold border border-white shadow-[0_0_15px_rgba(255,255,255,0.3)]"}`}
  >
            <ChevronUp className={`w-5 h-5 transition-transform ${safeIndex !== 0 ? "group-hover:-translate-y-1" : ""}`} />
          </button>

          <span
    dir="ltr"
    className="text-[10px] font-mono tabular-nums font-bold text-slate-400 tracking-tight"
  >
            {String(safeIndex + 1).padStart(2, "0")}/{String(slides.length).padStart(2, "0")}
          </span>

          <button
    type="button"
    onClick={nextSlide}
    disabled={safeIndex === slides.length - 1}
    aria-label="Next slide (ArrowDown)"
    title="Next (↓)"
    className={`relative w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center transition-all duration-200 cursor-pointer group animate-pulse ${safeIndex === slides.length - 1 ? "opacity-30 cursor-not-allowed animate-none" : "hover:scale-105"} ${theme === "light" ? "bg-white/80 hover:bg-slate-200 border border-slate-300 text-slate-700 hover:text-slate-950 shadow-sm" : "bg-slate-200 hover:bg-white text-slate-950 font-bold border border-white shadow-[0_0_15px_rgba(255,255,255,0.3)]"}`}
  >
            <ChevronDown className={`w-5 h-5 transition-transform ${safeIndex !== slides.length - 1 ? "group-hover:translate-y-1" : ""}`} />
          </button>
        </div>
      </div>
    </div>;
};
export {
  DeviceModeContext,
  SlideCarousel
};
