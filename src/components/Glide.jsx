import { useLayoutEffect, useRef } from "react";

const ACTIVE = '[aria-pressed="true"], [aria-current="page"]';

const Glide = ({ className }) => {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const mark = ref.current;
    const box = mark.parentElement;
    const place = () => {
      const target = box.querySelector(ACTIVE);
      box.querySelector("[data-glide-active]")?.removeAttribute("data-glide-active");
      if (!target?.offsetWidth) return box.classList.remove("glide-on");
      let x = 0;
      let y = 0;
      for (let el = target; el && el !== box; el = el.offsetParent) {
        x += el.offsetLeft;
        y += el.offsetTop;
      }
      target.setAttribute("data-glide-active", "");
      Object.assign(mark.style, { width: `${target.offsetWidth}px`, height: `${target.offsetHeight}px`, transform: `translate(${x}px, ${y}px)` });
      box.classList.add("glide-on");
      requestAnimationFrame(() => mark.setAttribute("data-ready", ""));
    };
    place();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(place);
    observer?.observe(box);
    return () => observer?.disconnect();
  });
  return <span ref={ref} aria-hidden="true" className={`glide-mark rounded-lg border ${className}`} />;
};

export { Glide };
