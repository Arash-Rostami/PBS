import { useState, useRef, useEffect } from "react";
import { t } from "../lib/lang";
import { MAX_MESSAGE_CHARS } from "../lib/option";
import {
  Bot,
  Send,
  Sparkles,
  RefreshCw,
  Volume2,
  VolumeX,
  CheckCircle2
} from "lucide-react";
import { ModalFrame } from "./ModalFrame";
import { FieldError } from "./FieldError";
import { CloseButton } from "./ModalHeader";

const timeNow = (lang) => new Date().toLocaleTimeString(t(lang, "clock.locale"), { hour: "2-digit", minute: "2-digit" });

const AiAssistantModal = ({
  isOpen,
  onClose,
  lang,
  prompt,
  onPromptSent
}) => {
  const [messages, setMessages] = useState(() => [{
    id: "msg-1",
    sender: "assistant",
    text: t(lang, "assistant.greeting"),
    timestamp: t(lang, "assistant.now"),
    source: "knowledge_base"
  }]);
  const [inputVal, setInputVal] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const chatEndRef = useRef(null);
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);
  const handleSendMessage = async (textToSend) => {
    const text = textToSend || inputVal;
    if (!text.trim() || isLoading) return;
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
        body: JSON.stringify({ message: text })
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
      panelClassName="w-full max-w-3xl h-[85vh] flex flex-col glass-panel rounded-lg border border-slate-300/40 shadow-[0_0_50px_rgba(255,255,255,0.25)] overflow-hidden relative"
    >
        

        <div className="p-4 bg-slate-900/90 border-b border-slate-600/30 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-slate-600/20 text-slate-200 border border-slate-300/50 shadow-[0_0_12px_rgba(255,255,255,0.4)]">
              <Bot className="w-6 h-6 animate-pulse" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-white tracking-wide">
                  {t(lang, "assistant.title")}
                </h2>
                <span className="flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-lg bg-slate-600/10 text-slate-300 border border-slate-600/30">
                  <CheckCircle2 className="w-3 h-3 text-slate-300" />
                  {t(lang, "assistant.online")}
                </span>
              </div>
              <p className="text-xs text-slate-200 font-mono mt-0.5">
                {t(lang, "assistant.subtitle")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
    onClick={() => setIsMuted(!isMuted)}
    type="button"
    className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white border border-slate-700 cursor-pointer"
    aria-label={t(lang, isMuted ? "assistant.muted" : "assistant.sound_on")}
    title={t(lang, isMuted ? "assistant.muted" : "assistant.sound_on")}
  >
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5 text-slate-300" />}
            </button>

            <CloseButton onClose={onClose} lang={lang} />
          </div>
        </div>


        <div className="px-4 py-2 bg-slate-950/60 border-b border-slate-600/20 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0 text-xs font-sans">
          <span className="text-[11px] font-mono text-slate-300 whitespace-nowrap font-bold flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-slate-300 inline" />
            {t(lang, "assistant.prompts")}
          </span>

          <button
    onClick={() => handleSendMessage(t(lang, "assistant.ask_ai"))}
    className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-600 whitespace-nowrap cursor-pointer transition"
  >
            {t(lang, "assistant.label_ai")}
          </button>

          <button
    onClick={() => handleSendMessage(t(lang, "assistant.ask_bi"))}
    className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-600 whitespace-nowrap cursor-pointer transition"
  >
            {t(lang, "assistant.label_bi")}
          </button>

          <button
    onClick={() => handleSendMessage(t(lang, "assistant.ask_contact"))}
    className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-600 whitespace-nowrap cursor-pointer transition"
  >
            {t(lang, "assistant.label_contact")}
          </button>
        </div>


        <div role="log" aria-label={t(lang, "header.ai_portal")} tabIndex={0} className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-950/40">
          {messages.map((msg) => <div
    key={msg.id}
    className={`flex items-start gap-3 os-packet-in ${msg.sender === "user" ? "flex-row-reverse" : "flex-row"}`}
  >

              <div
    className={`p-2 rounded-lg text-xs font-bold shrink-0 ${msg.sender === "user" ? "bg-slate-700/40 text-slate-200 border border-slate-600/50" : "bg-slate-600/20 text-slate-200 border border-slate-300/40 shadow-[0_0_10px_rgba(255,255,255,0.3)]"}`}
  >
                {msg.sender === "user" ? t(lang, "assistant.you") : <Bot className="w-5 h-5 text-slate-300" />}
              </div>


              <div
    className={`max-w-[85%] p-3.5 rounded-lg text-xs sm:text-sm leading-relaxed hover-electric-vibrate ${msg.sender === "user" ? "bg-slate-800/60 border border-slate-600/40 text-slate-200" : "glass-panel border-slate-600/30 text-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.4)]"}`}
  >
                {msg.isError ? <FieldError message={msg.text} /> : <p className="whitespace-pre-line font-sans">{msg.id === "msg-1" ? t(lang, "assistant.greeting") : msg.text}</p>}
                <div className="flex items-center justify-between gap-2 mt-2 pt-1 border-t border-slate-800/60 text-[10px] font-mono text-slate-400">
                  <span>{msg.id === "msg-1" ? t(lang, "assistant.now") : msg.timestamp}</span>
                  {msg.source && <span className="text-slate-300/80">{t(lang, "admin.columns.source")}: {t(lang, `admin.sources.${msg.source}`)}</span>}
                </div>
              </div>
            </div>)}


          {isLoading && <div className="flex items-center gap-3 os-packet-in">
              <div className="p-2 rounded-lg bg-slate-600/20 border border-slate-300/40">
                <Bot className="w-5 h-5 text-slate-300 animate-spin" />
              </div>
              <div className="glass-panel p-3 rounded-lg border-slate-600/30 text-xs text-slate-200 font-mono flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-slate-300" />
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
    className="py-3 px-5 rounded-lg bg-slate-200 hover:bg-white text-slate-950 font-bold text-xs sm:text-sm flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(255,255,255,0.3)] cursor-pointer shrink-0"
  >
              <span>{t(lang, "prompt.send")}</span>
              <Send className="w-4 h-4 text-slate-950" />
            </button>
          </form>
        </div>
    </ModalFrame>
  );
};
export {
  AiAssistantModal
};
