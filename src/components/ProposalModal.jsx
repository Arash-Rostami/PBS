import { useState } from "react";
import { X, Send, CheckCircle2, FileText, Building2, Phone, Mail, User } from "lucide-react";
import { t } from "../lib/lang";
import { ModalFrame } from "./ModalFrame";
const ProposalModal = ({ isOpen, onClose, lang }) => {
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    service: "ai-solutions",
    details: ""
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [requestId, setRequestId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/proposal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (!res.ok || !data.requestId) {
        setError(t(lang, "proposal.send_failed"));
        return;
      }
      setRequestId(data.requestId);
      setIsSubmitted(true);
    } catch {
      setError(t(lang, "proposal.send_failed"));
    } finally {
      setLoading(false);
    }
  };
  return (
    <ModalFrame
      isOpen={isOpen}
      onClose={onClose}
      panelClassName="w-full max-w-xl glass-panel p-6 rounded-xl border border-slate-600/40 shadow-[0_0_50px_rgba(255,255,255,0.25)] relative overflow-hidden"
    >
        <div className="flex items-center justify-between pb-4 border-b border-slate-600/20 mb-5">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-slate-600/20 text-slate-200 border border-slate-600/40">
              <FileText className="w-5 h-5 text-slate-300" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {t(lang, "proposal.title")}
              </h3>
              <p className="text-xs text-slate-400">
                {t(lang, "proposal.subtitle")}
              </p>
            </div>
          </div>

          <button
    onClick={onClose}
    className="p-1.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white border border-slate-700 cursor-pointer"
  >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSubmitted ? <div className="text-center py-8 space-y-4 os-packet-in">
            <div className="w-16 h-16 mx-auto rounded-full bg-slate-600/20 border border-slate-300 flex items-center justify-center text-slate-300 shadow-[0_0_20px_rgba(255,255,255,0.4)]">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <h4 className="text-lg font-bold text-white">
              {t(lang, "proposal.success_title")}
            </h4>

            <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed hover-electric-vibrate">
              {t(lang, "proposal.success_body")}
            </p>

            <div className="inline-block p-3 rounded-xl bg-slate-900 border border-slate-600/30 text-xs font-mono text-slate-200">
              {t(lang, "proposal.reference")} <span className="font-bold text-white">{requestId}</span>
            </div>

            <div className="pt-4">
              <button
    onClick={onClose}
    className="py-2.5 px-6 rounded-xl bg-slate-200 text-slate-950 font-bold text-xs hover:bg-white cursor-pointer shadow-[0_0_15px_rgba(255,255,255,0.3)]"
  >
                {t(lang, "proposal.close")}
              </button>
            </div>
          </div> : <form onSubmit={handleSubmit} className="space-y-4 text-xs font-sans">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 mb-1 font-medium">{t(lang, "proposal.name")}</label>
                <div className="relative">
                  <input
    required
    type="text"
    value={formData.name}
    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
    placeholder={t(lang, "proposal.name_placeholder")}
    className="w-full py-2.5 px-3 rounded-xl bg-slate-950 text-white border border-slate-800 focus:border-slate-300 focus:outline-none"
  />
                  <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-medium">{t(lang, "proposal.company")}</label>
                <div className="relative">
                  <input
    required
    type="text"
    value={formData.company}
    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
    placeholder={t(lang, "proposal.company_placeholder")}
    className="w-full py-2.5 px-3 rounded-xl bg-slate-950 text-white border border-slate-800 focus:border-slate-300 focus:outline-none"
  />
                  <Building2 className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 mb-1 font-medium">{t(lang, "proposal.email")}</label>
                <div className="relative">
                  <input
    required
    type="email"
    value={formData.email}
    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
    placeholder="info@company.com"
    className="w-full py-2.5 px-3 rounded-xl bg-slate-950 text-white border border-slate-800 focus:border-slate-300 focus:outline-none"
  />
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-medium">{t(lang, "proposal.phone")}</label>
                <div className="relative">
                  <input
    required
    type="tel"
    value={formData.phone}
    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
    placeholder="09123456789"
    className="w-full py-2.5 px-3 rounded-xl bg-slate-950 text-white border border-slate-800 focus:border-slate-300 focus:outline-none font-mono"
  />
                  <Phone className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-slate-300 mb-1 font-medium">{t(lang, "proposal.service")}</label>
              <select
    value={formData.service}
    onChange={(e) => setFormData({ ...formData, service: e.target.value })}
    className="w-full py-2.5 px-3 rounded-xl bg-slate-950 text-white border border-slate-800 focus:border-slate-300 focus:outline-none"
  >
                <option value="ai-solutions">{t(lang, "proposal.service_ai")}</option>
                <option value="bi-solutions">{t(lang, "proposal.service_bi")}</option>
                <option value="web-apps">{t(lang, "proposal.service_web")}</option>
                <option value="bpm-solutions">{t(lang, "proposal.service_bpm")}</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 mb-1 font-medium">{t(lang, "proposal.details")}</label>
              <textarea
    rows={3}
    value={formData.details}
    onChange={(e) => setFormData({ ...formData, details: e.target.value })}
    placeholder={t(lang, "proposal.details_placeholder")}
    className="w-full py-2.5 px-3 rounded-xl bg-slate-950 text-white border border-slate-800 focus:border-slate-300 focus:outline-none"
  />
            </div>

            {error ? <p className="text-slate-300 text-[11px]">{error}</p> : null}
            <button
    type="submit"
    disabled={loading}
    className="w-full py-3 rounded-xl bg-slate-200 hover:bg-white text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(255,255,255,0.3)]"
  >
              <span>{loading ? t(lang, "proposal.submitting") : t(lang, "proposal.submit")}</span>
              <Send className="w-4 h-4 text-slate-950" />
            </button>
          </form>}
    </ModalFrame>
  );
};
export {
  ProposalModal
};
