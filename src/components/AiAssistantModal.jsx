import { useState, useRef, useEffect } from "react";
import { pickLang, t, toLocalizedDigits } from "../lib/lang";
import { HISTORY_TURNS, MAX_MESSAGE_CHARS } from "../lib/option";
import { Ticker } from "./FeatureTicker";
import { PrivacyNote } from "./PrivacyNote";
import { ReplyText } from "./ReplyText";
import { IconArt } from "./IconArt";
import { ModalFrame } from "./ModalFrame";
import { FieldError } from "./FieldError";
import { CloseButton } from "./ModalHeader";
import { SEND_BUTTON } from "../lib/ui";

const TOPICS = ["web", "ai", "bi", "bpm", "contact"];
const CHIP = "px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-600 whitespace-nowrap cursor-pointer transition";

const timeNow = (lang) => new Date().toLocaleTimeString(t(lang, "clock.locale"), { hour: "2-digit", minute: "2-digit" });

const AiAssistantModal = ({
  isOpen,
  onClose,
  lang,
  prompt,
  onPromptSent,
  onNavigate,
  onOpenProposalModal,
  currentTab
}) => {
  const go = (view) => { onClose(); onNavigate(view); };
  const [messages, setMessages] = useState(() => [{
    id: "msg-1",
    sender: "assistant",
    text: t(lang, "assistant.greeting"),
    timestamp: t(lang, "assistant.now"),
    source: "knowledge_base"
  }]);
  const [inputVal, setInputVal] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef(null);
  useEffect(() => {
    const end = chatEndRef.current;
    if (end) end.parentElement.scrollTo?.({ top: end.previousElementSibling.offsetTop - end.parentElement.offsetTop - 16, behavior: "smooth" });
  }, [messages, isLoading]);
  const handleSendMessage = async (textToSend) => {
    const text = textToSend || inputVal;
    if (!text.trim() || isLoading) return;
    const past = messages.filter((m) => m.id !== "msg-1" && !m.isError).slice(-HISTORY_TURNS).map((m) => ({ role: m.sender, content: m.text }));
    const userMsg = {
      id: `user-${Date.now()}`,
      sender: "user",
      text,
      timestamp: timeNow(lang)
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputVal("");
    setIsLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history: past.length ? past : undefined })
      });
      const data = await res.json();
      const replyText = res.ok ? data.reply || t(lang, "assistant.no_reply") : t(lang, res.status === 429 ? "validation.too_many" : "assistant.error");
      const assistantMsg = {
        id: `ai-${Date.now()}`,
        sender: "assistant",
        text: replyText,
        timestamp: timeNow(lang),
        source: res.ok ? data.source || "ai" : undefined,
        isError: !res.ok
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error("Chat error:", err);
      const errorMsg = {
        id: `err-${Date.now()}`,
        sender: "assistant",
        text: t(lang, "assistant.error"),
        isError: true,
        timestamp: timeNow(lang)
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };
  const ctxPrompt = t(lang, `assistant.ctx_${currentTab}`);
  const suggestions = [
    ...(ctxPrompt && !ctxPrompt.startsWith("assistant.") ? [{ id: "ctx", label: ctxPrompt, run: () => handleSendMessage(ctxPrompt) }] : []),
    ...TOPICS.map((id) => ({ id, label: t(lang, `assistant.label_${id}`), run: () => handleSendMessage(t(lang, `assistant.ask_${id}`)) })),
    { id: "book", label: t(lang, "visit.book"), run: () => go("contact") },
    { id: "proposal", label: t(lang, "contact.request_project_proposal"), run: () => { onClose(); onOpenProposalModal(); } }
  ];
  useEffect(() => {
    if (!prompt || isLoading) return;
    handleSendMessage(prompt);
    onPromptSent();
  }, [prompt, isLoading]);
  return (
    <ModalFrame
      isOpen={isOpen}
      onClose={onClose}
      backdropClassName="p-3 sm:p-6"
      panelClassName="w-full max-w-3xl h-[85vh] flex flex-col glass-panel rounded-lg border border-slate-300/40 shadow-[0_0_50px_rgba(var(--theme-glow-rgb),0.25)] overflow-hidden relative"
    >
        

        <div className="p-4 bg-slate-900/90 border-b border-slate-600/30 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="icon-tile p-2 shadow-[0_0_12px_rgba(var(--theme-glow-rgb),0.4)]">
              <IconArt name="bot" size="md" className="animate-pulse" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-white tracking-wide">
                  {t(lang, "assistant.title")}
                </h2>
                <span className="flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-lg bg-slate-600/10 text-slate-300 border border-slate-600/30">
                  <IconArt name="check-circle" size="xs" still className="text-slate-300" />
                  {t(lang, "assistant.online")}
                </span>
              </div>
              <p className="text-xs text-slate-200 font-mono mt-0.5">
                {t(lang, "assistant.subtitle")}
              </p>
            </div>
          </div>

          <CloseButton onClose={onClose} lang={lang} />
        </div>


        <div className="px-4 py-2 bg-slate-950/60 border-b border-slate-600/20 flex items-center gap-2 shrink-0 text-xs font-sans">
          <span className="text-[11px] font-mono text-slate-300 whitespace-nowrap font-bold flex items-center gap-1">
            <IconArt name="sparkles" size="xs" className="inline" />
            {t(lang, "assistant.prompts")}
          </span>

          <div className="flex-1 min-w-0">
            <Ticker items={pickLang(lang, [...suggestions].reverse(), suggestions)} itemClass="flex shrink-0">
              {(item, index, copy) => <button type="button" tabIndex={copy ? -1 : undefined} onClick={item.run} className={CHIP}>{item.label}</button>}
            </Ticker>
          </div>
        </div>


        <div role="log" aria-label={t(lang, "header.ai_portal")} tabIndex={0} className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-950/40">
          {messages.map((msg) => <div
    key={msg.id}
    className={`flex items-start gap-3 os-packet-in ${msg.sender === "user" ? "flex-row-reverse" : "flex-row"}`}
  >

              <div
    className={`p-2 rounded-lg text-xs font-bold shrink-0 ${msg.sender === "user" ? "bg-slate-700/40 text-slate-200 border border-slate-600/50" : "bg-slate-600/20 text-slate-200 border border-slate-300/40 shadow-[0_0_10px_rgba(var(--theme-glow-rgb),0.3)]"}`}
  >
                {msg.sender === "user" ? t(lang, "assistant.you") : <IconArt name="bot" size="md" />}
              </div>


              <div
    dir="auto"
    className={`max-w-[85%] min-w-[140px] p-3.5 rounded-lg text-xs sm:text-sm leading-relaxed hover-electric-vibrate ${msg.sender === "user" ? "bg-slate-800/60 border border-slate-600/40 text-slate-200" : "glass-panel border-slate-600/30 text-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.4)]"}`}
  >
                {msg.isError ? <FieldError message={msg.text} /> : msg.sender === "user" ? <p className="whitespace-pre-line font-sans">{msg.text}</p> : <ReplyText lang={lang} text={msg.id === "msg-1" ? t(lang, "assistant.greeting") : msg.text} onNavigate={go} typing={messages[messages.length - 1]?.id === msg.id} />}
                <div className="flex items-center justify-between gap-2 mt-2 pt-1 border-t border-slate-800/60 text-[10px] font-mono text-slate-400">
                  <span>{msg.id === "msg-1" ? t(lang, "assistant.now") : toLocalizedDigits(msg.timestamp, lang)}</span>
                  {msg.source && <span className="text-slate-300/80">{t(lang, "admin.columns.source")}: {t(lang, `admin.sources.${msg.source}`)}</span>}
                </div>
              </div>
            </div>)}


          {isLoading && <div className="flex items-center gap-3 os-packet-in">
              <div className="icon-tile p-2">
                <IconArt name="bot" size="md" />
              </div>
              <div className="glass-panel p-3 rounded-lg border-slate-600/30 text-xs text-slate-200 font-mono flex items-center gap-2">
                <span aria-hidden="true" className="ai-caret" />
                <span>{t(lang, "assistant.thinking")}</span>
              </div>
            </div>}

          <div ref={chatEndRef} />
        </div>


        <div className="p-3 bg-slate-900/90 border-t border-slate-600/30 shrink-0">
          <form
    onSubmit={(e) => {
      e.preventDefault();
      handleSendMessage();
    }}
    className="flex items-center gap-2"
  >
            <input
    type="text"
    dir="auto"
    data-autofocus
    aria-label={t(lang, "assistant.placeholder")}
    value={inputVal}
    maxLength={MAX_MESSAGE_CHARS}
    onChange={(e) => setInputVal(e.target.value)}
    placeholder={t(lang, "assistant.placeholder")}
    className="flex-1 py-3 px-4 rounded-lg bg-slate-950 text-white placeholder-slate-500 border border-slate-600/30 focus:border-slate-300 focus:outline-none text-xs sm:text-sm font-sans"
  />

            <button
    type="submit"
    disabled={!inputVal.trim() || isLoading}
    className={SEND_BUTTON}
  >
              <span>{t(lang, "prompt.send")}</span>
              <IconArt name="send" still className="text-slate-950" />
            </button>
          </form>
          <div className="pt-2"><PrivacyNote lang={lang} note="chat" /></div>
        </div>
    </ModalFrame>
  );
};
export {
  AiAssistantModal
};
