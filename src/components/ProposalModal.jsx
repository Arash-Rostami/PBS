import { useEffect, useState } from "react";
import { Send, CheckCircle2, FileText, Building2, Phone, Mail, User } from "lucide-react";
import { t } from "../lib/lang";
import { PRODUCTS } from "../data/products";
import { useLeadForm } from "../hooks/useLeadForm";
import { ModalFrame } from "./ModalFrame";
import { ModalHeader } from "./ModalHeader";
import { IconInput } from "./IconInput";
import { FieldError } from "./FieldError";
import { LIMITS } from "../lib/validation";
import { SERVICES } from "../lib/option";
import { SUBMIT } from "../lib/ui";
import { CopyButton } from "./CopyButton";
const ProposalModal = ({ isOpen, onClose, lang, initialService }) => {
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    service: "ai-solutions",
    details: ""
  });
  const { send, reset, loading, error, fieldErrors, requestId } = useLeadForm(lang);
  useEffect(() => {
    if (isOpen || !requestId) return;
    const timer = setTimeout(() => {
      reset();
      setFormData((prev) => ({ ...prev, details: "" }));
    }, 250);
    return () => clearTimeout(timer);
  }, [isOpen, requestId]);
  useEffect(() => {
    if (initialService) setFormData((prev) => ({ ...prev, service: initialService }));
  }, [initialService]);
  const handleSubmit = (e) => {
    e.preventDefault();
    send(formData);
  };
  return (
    <ModalFrame
      isOpen={isOpen}
      onClose={onClose}
      panelClassName="w-full max-w-xl glass-panel p-6 rounded-lg border border-slate-600/40 shadow-[0_0_50px_rgba(255,255,255,0.25)] relative overflow-hidden"
    >
      <ModalHeader Icon={FileText} title={t(lang, "proposal.title")} subtitle={t(lang, "proposal.subtitle")} onClose={onClose} lang={lang} />

        {requestId ?<div role="status" className="text-center py-8 space-y-4 os-packet-in">
            <div className="w-16 h-16 mx-auto rounded-full bg-slate-600/20 border border-slate-300 flex items-center justify-center text-slate-300 shadow-[0_0_20px_rgba(255,255,255,0.4)]">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <h3 className="text-lg font-bold text-white">
              {t(lang, "proposal.success_title")}
            </h3>

            <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed hover-electric-vibrate">
              {t(lang, "proposal.success_body")}
            </p>

            <div className="inline-flex items-center gap-2 p-3 rounded-lg bg-slate-900 border border-slate-600/30 text-xs font-mono text-slate-200">
              {t(lang, "proposal.reference")} <span dir="ltr" className="font-bold text-white">{requestId}</span>
              <CopyButton value={String(requestId)} lang={lang} />
            </div>

            <div className="pt-4">
              <button
    autoFocus
    onClick={onClose}
    className="py-2.5 px-6 rounded-lg bg-slate-200 text-slate-950 font-bold text-xs hover:bg-white cursor-pointer shadow-[0_0_15px_rgba(255,255,255,0.3)]"
  >
                {t(lang, "proposal.close")}
              </button>
            </div>
          </div> : <form noValidate onSubmit={handleSubmit} className="space-y-4 text-xs font-sans">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <IconInput name="name" required Icon={User} label={t(lang, "proposal.name")} error={fieldErrors.name} type="text" value={formData.name} maxLength={LIMITS.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder={t(lang, "proposal.name_placeholder")} />
              <IconInput name="company" required Icon={Building2} label={t(lang, "proposal.company")} error={fieldErrors.company} type="text" value={formData.company} maxLength={LIMITS.company} onChange={(e) => setFormData({ ...formData, company: e.target.value })} placeholder={t(lang, "proposal.company_placeholder")} />
              <IconInput name="email" required Icon={Mail} label={t(lang, "proposal.email")} error={fieldErrors.email} type="email" value={formData.email} maxLength={LIMITS.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="name@company.com" />
              <IconInput name="phone" required Icon={Phone} label={t(lang, "proposal.phone")} error={fieldErrors.phone} type="tel" value={formData.phone} maxLength={LIMITS.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="09123456789" />
            </div>

            <IconInput as="select" label={t(lang, "proposal.service")} value={formData.service} onChange={(e) => setFormData({ ...formData, service: e.target.value })}>
              {Object.entries(SERVICES).map(([id, key]) => <option key={id} value={id}>{t(lang, `proposal.${key}`)}</option>)}
              {Object.keys(PRODUCTS).map((id) => <option key={id} value={id}>{t(lang, `products.${id}.name`)}</option>)}
            </IconInput>

            <IconInput as="textarea" lang={lang} rows={4} label={t(lang, "proposal.details")} error={fieldErrors.details} value={formData.details} maxLength={LIMITS.details} onChange={(e) => setFormData({ ...formData, details: e.target.value })} placeholder={t(lang, "proposal.details_placeholder")} />

            <FieldError message={error} />
            <button
    type="submit"
    disabled={loading}
    className={SUBMIT}
  >
              <Send className="w-4 h-4 text-slate-950" />
              <span>{loading ? t(lang, "proposal.submitting") : t(lang, "proposal.submit")}</span>
            </button>
          </form>}
    </ModalFrame>
  );
};
export {
  ProposalModal
};
