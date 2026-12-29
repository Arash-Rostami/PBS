import { useEffect, useState } from 'react';

export const useInstall = () => {
  const [prompt, setPrompt] = useState(null);
  useEffect(() => {
    const keep = (e) => {
      e.preventDefault();
      setPrompt(e);
    };
    const drop = () => setPrompt(null);
    window.addEventListener('beforeinstallprompt', keep);
    window.addEventListener('appinstalled', drop);
    return () => {
      window.removeEventListener('beforeinstallprompt', keep);
      window.removeEventListener('appinstalled', drop);
    };
  }, []);
  return prompt && (() => {
    prompt.prompt();
    setPrompt(null);
  });
};
