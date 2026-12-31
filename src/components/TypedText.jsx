import { useEffect, useState } from "react";
import { motionMs } from "../lib/ui";

const TypedText = ({ text, start, step, ms, caret }) => {
  const [typed, setTyped] = useState("");
  useEffect(() => {
    if (!motionMs(1)) {
      setTyped(text);
      return;
    }
    let index = start;
    setTyped(text.slice(0, index));
    const timer = setInterval(() => {
      if (index >= text.length) return clearInterval(timer);
      index += step;
      setTyped(text.slice(0, index));
    }, ms);
    return () => clearInterval(timer);
  }, [text]);
  return <>{typed}{typed !== text && caret}</>;
};

export { TypedText };
