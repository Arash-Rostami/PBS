import { useEffect, useState } from "react";

function usePreference(key, fallback, isValid) {
  const [value, setValue] = useState(fallback);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(key);
      if (isValid(saved)) setValue(saved);
    } catch {
    }
  }, []);
  const choose = (next) => {
    setValue(next);
    try {
      localStorage.setItem(key, next);
    } catch {
    }
  };
  return [value, choose];
}

export { usePreference };
