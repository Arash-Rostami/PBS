import { useEffect, useRef, useState } from "react";
import { ENTER_MS, EXIT_MS, motionMs } from "../lib/ui";

const STYLES = ["shutter", "chromatic"];

const useSlideMotion = () => {
  const [motionClass, setMotionClass] = useState("");
  const timer = useRef(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const run = (direction, apply) => {
    const style = STYLES[Math.floor(Math.random() * STYLES.length)];
    window.clearTimeout(timer.current);
    setMotionClass(`slide-${style}-out-${direction}`);
    timer.current = window.setTimeout(() => {
      apply();
      setMotionClass(`slide-${style}-in-${direction}`);
      timer.current = window.setTimeout(() => setMotionClass(""), motionMs(ENTER_MS));
    }, motionMs(EXIT_MS));
  };
  return { motionClass, run };
};

export { useSlideMotion };
