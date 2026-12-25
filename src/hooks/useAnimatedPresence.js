import { useState, useEffect } from "react";
function useAnimatedPresence(isOpen, exitDuration = 220) {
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
      }, exitDuration);
      return () => clearTimeout(timer);
    }
  }, [isOpen, exitDuration, shouldRender]);
  return { shouldRender, isClosing };
}
export {
  useAnimatedPresence
};
