import { useEffect, useRef } from "react";

const CHARS = "01#$%&*+=<>/\\|{}[]";

function DecodeTitle({ text, className }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let timer;
    const decode = () => {
      clearInterval(timer);
      let frame = 0;
      timer = setInterval(() => {
        frame += 1;
        const settled = Math.max(0, Math.min(Math.floor((frame / 12) * text.length), text.length));
        el.textContent = text.slice(0, settled) + Array.from(text.slice(settled), () => CHARS[Math.floor(Math.random() * CHARS.length)]).join("");
        if (settled >= text.length) clearInterval(timer);
      }, 40);
    };
    decode();
    el.addEventListener("mouseenter", decode);
    return () => {
      el.removeEventListener("mouseenter", decode);
      clearInterval(timer);
    };
  }, [text]);
  return <span ref={ref} className={className}>{text}</span>;
}

export { DecodeTitle };
