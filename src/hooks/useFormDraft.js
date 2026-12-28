import { useEffect, useState } from "react";

function useFormDraft(key, defaults) {
  const [value, setValue] = useState(() => {
    try {
      const stored = window.localStorage.getItem(key);
      if (stored) return { ...defaults, ...JSON.parse(stored) };
    } catch {
    }
    return defaults;
  });
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
    }
  }, [key, value]);
  const clear = () => {
    try {
      window.localStorage.removeItem(key);
    } catch {
    }
    setValue(defaults);
  };
  return [value, setValue, clear];
}

export { useFormDraft };
