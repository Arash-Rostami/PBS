import { useEffect, useRef, useState } from "react";
import { toLocalizedDigits } from "../lib/lang";
import { motionMs } from "../lib/ui";

const DURATION_MS = 900;

function CountUp({ to, lang, suffix = "+" }) {
  const ref = useRef(null);
  const [value, setValue] = useState(to);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined" || !motionMs(DURATION_MS)) return;
    let frame;
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min(Math.max((now - start) / DURATION_MS, 0), 1);
        setValue(Math.round(to * progress));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    observer.observe(ref.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [to]);
  return <span ref={ref} dir="ltr">{toLocalizedDigits(value.toLocaleString("en-US"), lang)}{suffix}</span>;
}

export { CountUp };
