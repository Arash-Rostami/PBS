import { useEffect, useRef, useState } from "react";
import { pickLang, t } from "../lib/lang";
import { isTypingTarget } from "../data/navigation";
import { IconArt } from "./IconArt";

const NATIVE = "a[href], img, video, input, textarea, [data-os-modal]";

const AppMenu = ({ lang, theme, sound, onReload, onToggleTheme, onToggleSound }) => {
  const [at, setAt] = useState(null);
  const menu = useRef(null);
  useEffect(() => {
    const open = (e) => {
      if (e.shiftKey || !window.matchMedia("(pointer: fine)").matches || isTypingTarget(e.target) || e.target.closest?.(NATIVE) || String(window.getSelection())) return;
      e.preventDefault();
      setAt({ left: Math.max(8, Math.min(e.clientX, window.innerWidth - 200)), top: Math.max(8, Math.min(e.clientY, window.innerHeight - 190)) });
    };
    document.addEventListener("contextmenu", open);
    return () => document.removeEventListener("contextmenu", open);
  }, []);
  useEffect(() => {
    if (!at) return;
    menu.current.querySelector("button").focus({ preventScroll: true });
    const close = (e) => {
      if (e.type === "keydown" ? e.key === "Escape" || e.key === "Tab" : !menu.current.contains(e.target)) setAt(null);
    };
    const dismiss = () => setAt(null);
    document.addEventListener("pointerdown", close);
    window.addEventListener("keydown", close);
    window.addEventListener("blur", dismiss);
    window.addEventListener("resize", dismiss);
    return () => {
      document.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", close);
      window.removeEventListener("blur", dismiss);
      window.removeEventListener("resize", dismiss);
    };
  }, [at]);
  if (!at) return null;
  const items = [
    [pickLang(lang, "chevron-right", "chevron-left"), t(lang, "app.back"), () => window.history.back()],
    [pickLang(lang, "chevron-left", "chevron-right"), t(lang, "app.forward"), () => window.history.forward()],
    ["refresh", t(lang, "app.reload_short"), onReload],
    [theme === "dark" ? "sun" : "moon", t(lang, theme === "dark" ? "header.theme_to_light" : "header.theme_to_dark"), onToggleTheme],
    [sound === "off" ? "sound" : "muted", t(lang, sound === "off" ? "header.sound_on" : "header.sound_off"), onToggleSound]
  ];
  const move = (e) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const buttons = [...menu.current.children];
    buttons[(buttons.indexOf(document.activeElement) + step + buttons.length) % buttons.length].focus();
  };
  return <div ref={menu} role="menu" onKeyDown={move} style={at} className={`fixed z-[80] w-48 rounded-lg border p-1 shadow-2xl os-packet-in ${theme === "light" ? "bg-white border-slate-300 text-slate-800" : "bg-slate-950 border-slate-700 text-slate-200"}`}>
      {items.map(([icon, label, act]) => <button
    key={icon}
    type="button"
    role="menuitem"
    onClick={() => {
      setAt(null);
      act();
    }}
    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs text-start cursor-pointer ${theme === "light" ? "hover:bg-slate-100 focus:bg-slate-100" : "hover:bg-slate-800 focus:bg-slate-800"}`}
  >
          <IconArt name={icon} size="xs" still />
          <span>{label}</span>
        </button>)}
    </div>;
};

export { AppMenu };
