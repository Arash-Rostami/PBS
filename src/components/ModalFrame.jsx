import { useRef } from "react";
import { useAnimatedPresence } from "../hooks/useAnimatedPresence";
import { useEscapeKey } from "../hooks/useEscapeKey";
import { usePauseVideos } from "../hooks/usePauseVideos";
import { dialogRef } from "../lib/a11y";

export const ModalFrame = ({
  isOpen,
  onClose,
  children,
  panelClassName,
  backdropClassName = "p-4",
  ...rest
}) => {
  const { shouldRender, isClosing } = useAnimatedPresence(isOpen);
  const last = useRef(null);
  if (isOpen) last.current = { children, panelClassName };
  const shown = isOpen ? { children, panelClassName } : last.current;
  useEscapeKey(Boolean(isOpen), onClose);
  usePauseVideos(Boolean(isOpen));
  if (!shouldRender || !shown) return null;
  return (
    <div
      ref={dialogRef}
      data-os-modal="true"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 ${backdropClassName} ${isClosing ? "os-backdrop-out" : "os-backdrop-in"}`}
      {...rest}
    >
      <div className={`${shown.panelClassName} max-h-full overflow-y-auto ${isClosing ? "os-window-out" : "os-window-in"}`}>
        {shown.children}
      </div>
    </div>
  );
};
