import { useState } from "react";
import { t } from "../lib/lang";
import { MAX_MESSAGE_CHARS } from "../lib/option";
import { Send, Sparkles, CornerDownLeft, Bot, Cpu } from "lucide-react";
const SmartPromptInput = ({
  lang,
  onSubmitPrompt
}) => {
  const [inputVal, setInputVal] = useState("");
  const suggestions = t(lang, "prompt.suggestions");
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    onSubmitPrompt(inputVal);
    setInputVal("");
  };
  const handleSuggestionClick = (text) => {
    onSubmitPrompt(text);
  };
  return <div className="glass-panel p-4 rounded-lg border border-slate-700 relative overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.5)]">

      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-slate-800 text-slate-200 border border-slate-600">
            <Sparkles className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xs font-bold text-white tracking-wide flex items-center gap-1.5">
              <span>{t(lang, "prompt.title")}</span>
              {process.env.AI_MODEL && <span className="text-[10px] font-mono uppercase text-slate-300 bg-slate-800 px-2 py-0.5 rounded-lg border border-slate-700">
                {process.env.AI_MODEL}
              </span>}
            </h2>
          </div>
        </div>

        <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">
          ai.persolbs.com
        </span>
      </div>


      <div className="flex flex-wrap gap-2 mb-3">
        {suggestions.map((sug, idx) => <button
    key={idx}
    type="button"
    onClick={() => handleSuggestionClick(sug)}
    className="text-xs px-3 py-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-600 transition cursor-pointer flex items-center gap-1.5 group"
  >
            <Bot className="w-3 h-3 text-slate-300 group-hover:scale-110 transition-transform" />
            <span>{sug}</span>
          </button>)}
      </div>


      <form onSubmit={handleSubmit} className="relative flex items-center gap-2">
        <div className="relative flex-1">
          <input
    type="text"
    aria-label={t(lang, "prompt.placeholder")}
    value={inputVal}
    maxLength={MAX_MESSAGE_CHARS}
    onChange={(e) => setInputVal(e.target.value)}
    placeholder={t(lang, "prompt.placeholder")}
    className="w-full py-3 ps-10 pe-4 sm:pe-24 rounded-lg bg-slate-950/80 text-white placeholder-slate-500 border border-slate-700 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400 text-sm shadow-[inset_0_2px_8px_rgba(0,0,0,0.6)] font-sans transition"
  />

          <Cpu className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />


          <span aria-hidden="true" className="absolute end-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-slate-500 hidden sm:flex items-center gap-1 bg-slate-900 px-2 py-0.5 rounded-lg border border-slate-800">
            <CornerDownLeft className="w-3 h-3 text-slate-400 inline" />
            ENTER
          </span>
        </div>

        <button
    type="submit"
    disabled={!inputVal.trim()}
    className="py-3 px-5 rounded-lg bg-gradient-to-r from-slate-100 via-slate-200 to-slate-300 hover:from-white hover:to-slate-200 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-bold text-sm flex items-center gap-2 border border-slate-300 shadow-md transition cursor-pointer shrink-0 font-sans"
  >
          <span>{t(lang, "prompt.send")}</span>
          <Send className="w-4 h-4 text-slate-950" />
        </button>
      </form>
    </div>;
};
export {
  SmartPromptInput
};
