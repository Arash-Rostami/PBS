import React, { useEffect, useState } from "react";
import { t } from "../lib/lang";
import { toView } from "../lib/views";

const LINKS = /(\/\?view=[a-z-]+|\/products\/[a-z-]+\.html|https:\/\/(?:persolbs\.com|[a-z-]+\.bmsflow\.org|winterra-demo\.chbkn\.dev|www\.linkedin\.com\/company\/persol-business-solutions)(?![\w.-])[\w/?=&%-]*)/;
const LINK = "font-bold text-white underline underline-offset-4 cursor-pointer";

function ReplyText({ lang, text, onNavigate, typing }) {
  const [revealed, setRevealed] = useState(typing ? 0 : text.length);
  useEffect(() => {
    if (!typing || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setRevealed(text.length);
      return;
    }
    let count = 0;
    const timer = setInterval(() => {
      count += 1;
      setRevealed(count);
      if (count >= text.length) clearInterval(timer);
    }, 12);
    return () => clearInterval(timer);
  }, [text, typing]);
  const renderParts = (limit) => {
    let cursor = 0;
    return text.split(LINKS).map((part, index) => {
      const start = cursor;
      cursor += part.length;
      if (index % 2 === 0) return <React.Fragment key={index}>{part.slice(0, Math.max(0, limit - start))}</React.Fragment>;
      if (limit <= start) return null;
      const view = part.startsWith("/?view=") && toView(part.slice(7));
      if (view) return <button key={index} type="button" onClick={() => onNavigate(view)} className={LINK}>{t(lang, `content.nav.${view}.label`)}</button>;
      return <a key={index} href={part} target="_blank" rel="noopener noreferrer" dir="ltr" className={LINK}>{part}</a>;
    });
  };
  if (revealed >= text.length) return <p className="whitespace-pre-line font-sans">{renderParts(text.length)}</p>;
  return <p className="whitespace-pre-line font-sans grid">
      <span aria-hidden="true" className="[grid-area:1/1] invisible">{renderParts(text.length)}</span>
      <span className="[grid-area:1/1]">{renderParts(revealed)}<span aria-hidden="true" className="ai-caret inline-block align-middle" /></span>
    </p>;
}

export { ReplyText };
