export const SUBMIT = "w-full py-2.5 rounded-lg bg-slate-200 hover:bg-white text-slate-950 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(255,255,255,0.3)] transition disabled:opacity-40 disabled:cursor-not-allowed";
export const EXIT_MS = 200;
export const ENTER_MS = 280;
export const HOLD_WIDTH = "flex-col items-center after:content-[attr(data-alt)] after:invisible after:h-0 after:overflow-hidden";
export const motionMs = (ms) => window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ? 0 : ms;
