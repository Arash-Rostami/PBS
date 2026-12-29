import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { IconArt } from "./IconArt";
import { Glide } from "./Glide";
import { SELECTED, TAB_IDLE } from "../lib/ui";
import { isTypingTarget } from "../data/navigation";

const ARROWS = { ArrowRight: 1, ArrowLeft: -1 };

const SWIPE_PX = 60;

function useTabMoves(tabs, active, onChange) {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    const area = node?.parentElement;
    let from = null;
    const off = () => {
      const modal = document.querySelector('[data-os-modal="true"]');
      return node.closest(".slide-idle, [inert]") || modal && !modal.contains(node);
    };
    const move = (forward) => {
      const step = forward * (node.closest('[dir="rtl"]') ? -1 : 1);
      const index = tabs.findIndex((tab) => tab.id === active);
      onChange(tabs[(index + step + tabs.length) % tabs.length].id);
    };
    const press = (e) => {
      if (!ARROWS[e.key] || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (isTypingTarget(e.target) || e.target.tagName === "VIDEO" || off()) return;
      e.preventDefault();
      move(ARROWS[e.key]);
    };
    const start = (e) => {
      from = e.touches.length === 1 && !e.target.closest("input, textarea, select, video, .edge-ticker, .overflow-x-auto") ? e.touches[0] : null;
    };
    const end = (e) => {
      if (!from || off()) return;
      const dx = e.changedTouches[0].clientX - from.clientX;
      const dy = e.changedTouches[0].clientY - from.clientY;
      from = null;
      if (Math.abs(dx) >= SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 2) move(dx < 0 ? 1 : -1);
    };
    window.addEventListener("keydown", press);
    area?.addEventListener("touchstart", start, { passive: true });
    area?.addEventListener("touchend", end, { passive: true });
    return () => {
      window.removeEventListener("keydown", press);
      area?.removeEventListener("touchstart", start);
      area?.removeEventListener("touchend", end);
    };
  }, [tabs, active, onChange]);
  return ref;
}

function IconTabs({ tabs, active, onChange, className = "grid-cols-3", compact }) {
  const ref = useTabMoves(tabs, active, onChange);
  return <div ref={ref} className={`relative grid gap-2 ${className}`}>
      {tabs.map(({ id, art, label }) => <button
    key={id}
    type="button"
    aria-pressed={active === id}
    onClick={() => onChange(id)}
    className={`${compact ? "p-2 justify-center gap-2" : "p-3 flex-col gap-1.5"} rounded-lg border flex items-center text-xs font-bold text-center cursor-pointer transition-all duration-300 active:scale-95 ${active === id ? SELECTED : TAB_IDLE}`}
  >
          <IconArt name={art} size={compact ? "md" : "lg"} />
          <span>{label}</span>
        </button>)}
      <Glide className={SELECTED} />
    </div>;
}

const COLUMNS = { 2: "grid-cols-2", 3: "grid-cols-3" };

function TabPanels({ tabs, control }) {
  const own = useState(tabs[0].id);
  const [active, setActive] = control || own;
  return <div className="space-y-4 w-full">
      <IconTabs tabs={tabs} active={active} onChange={setActive} className={COLUMNS[tabs.length]} compact />
      <Panels items={tabs} active={active}>{({ content }) => <div className="space-y-4 h-full">{content}</div>}</Panels>
    </div>;
}

function Panels({ items, active, children }) {
  const frameRef = useRef(null);
  const activeRef = useRef(null);
  useLayoutEffect(() => {
    const frame = frameRef.current;
    const el = activeRef.current;
    if (!frame || !el) return;
    const sync = () => { frame.style.height = `${el.offsetHeight}px`; };
    sync();
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(sync);
    ro?.observe(el);
    return () => ro?.disconnect();
  }, [active]);
  return <div ref={frameRef} className="grid grid-cols-1 transition-[height] duration-300 ease-out overflow-hidden">
      {items.map((item) => {
    const hidden = item.id !== active;
    return <div key={item.id} ref={hidden ? undefined : activeRef} inert={hidden} aria-hidden={hidden} className={`[grid-area:1/1] min-w-0 transition-all duration-500 ease-out ${hidden ? "slide-idle invisible opacity-0 translate-y-3" : "opacity-100"}`}>
          {children(item)}
        </div>;
  })}
    </div>;
}

export { IconTabs, TabPanels, Panels };
