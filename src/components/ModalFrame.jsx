import { useAnimatedPresence } from "../hooks/useAnimatedPresence";
import { useEscapeKey } from "../hooks/useEscapeKey";

export const ModalFrame = ({
  isOpen,
  onClose,
  children,
  panelClassName,
  backdropClassName = "p-4",
  ...rest
}) => {
  const { shouldRender, isClosing } = useAnimatedPresence(isOpen, 220);
  useEscapeKey(Boolean(isOpen), onClose);
  if (!shouldRender) return null;
  return (
    <div
      data-os-modal="true"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 ${backdropClassName} ${isClosing ? "os-backdrop-out" : "os-backdrop-in"}`}
      {...rest}
    >
      <div className={`${panelClassName} ${isClosing ? "os-window-out" : "os-window-in"}`}>
        {children}
      </div>
    </div>
  );
};
