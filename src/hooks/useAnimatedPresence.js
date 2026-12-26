import { useState, useEffect } from "react";
import { EXIT_MS, motionMs } from "../lib/ui";
function useAnimatedPresence(isOpen) {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isClosing, setIsClosing] = useState(false);
  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setIsClosing(false);
    } else if (shouldRender) {
      setIsClosing(true);
      const timer = setTimeout(() => {
        setShouldRender(false);
        setIsClosing(false);
      }, motionMs(EXIT_MS));
      return () => clearTimeout(timer);
    }
  }, [isOpen, shouldRender]);
  return { shouldRender, isClosing };
}
export {
  useAnimatedPresence
};
