import { useEffect, useRef, useState } from "react";
import { t } from "../lib/lang";
import { IconArt } from "./IconArt";
import { IDLE_EVENT } from "./Screensaver";

const PhoneCamera = ({ lang, onClose }) => {
  const videoRef = useRef(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let stream;
    let closed = false;
    const stop = () => stream?.getTracks().forEach((track) => track.stop());
    Promise.resolve()
      .then(() => navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 640 } } }))
      .then((media) => {
        stream = media;
        if (closed) return stop();
        videoRef.current.srcObject = media;
      })
      .catch(() => !closed && setFailed(true));
    return () => {
      closed = true;
      stop();
    };
  }, []);
  useEffect(() => {
    const leave = () => document.hidden && onClose();
    window.addEventListener(IDLE_EVENT, onClose);
    document.addEventListener("visibilitychange", leave);
    return () => {
      window.removeEventListener(IDLE_EVENT, onClose);
      document.removeEventListener("visibilitychange", leave);
    };
  }, [onClose]);
  return <div className="absolute inset-0 z-20 rounded-2xl overflow-hidden flex items-center justify-center bg-black text-white animate-fadeIn">
      {failed ? <p role="alert" className="px-6 text-center text-xs leading-6">{t(lang, "app.camera_error")}</p> : <video ref={videoRef} data-live autoPlay playsInline muted className="w-full h-full object-cover -scale-x-100" />}
      <button type="button" onClick={onClose} aria-label={t(lang, "app.camera_close")} title={t(lang, "app.camera_close")} className="absolute bottom-3 w-8 h-8 rounded-lg border border-white/70 bg-white/20 hover:bg-white/40 flex items-center justify-center text-sm cursor-pointer">
        <span aria-hidden="true">✕</span>
      </button>
    </div>;
};

export { PhoneCamera };
