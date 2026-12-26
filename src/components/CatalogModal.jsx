import { useEffect, useState } from "react";
import { Download, CheckCircle2, Mail, Phone } from "lucide-react";
import { t } from "../lib/lang";
import { ModalFrame } from "./ModalFrame";
import { ModalHeader } from "./ModalHeader";
import { IconInput } from "./IconInput";
import { FieldError } from "./FieldError";
import { LIMITS, validateContact } from "../lib/validation";
import { PRODUCTS } from "../data/products";
import { SUBMIT } from "../lib/ui";
import { focusInvalid } from "../lib/a11y";

const FIELDS = [
  { key: "email", type: "email", Icon: Mail, placeholder: "name@company.com" },
  { key: "phone", type: "tel", Icon: Phone, placeholder: "09123456789" },
];

const CatalogModal = ({ isOpen, onClose, lang, initialProduct }) => {
  const [contact, setContact] = useState({ email: "", phone: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [selected, setSelected] = useState(() => Object.keys(PRODUCTS).find((id) => PRODUCTS[id].catalogUrl));
  const [catalogs, setCatalogs] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (isOpen && initialProduct) setSelected(initialProduct);
  }, [isOpen, initialProduct]);
  useEffect(() => {
    if (isOpen) return;
    const timer = setTimeout(() => setCatalogs(null), 250);
    return () => clearTimeout(timer);
  }, [isOpen]);
  const handleDownload = async (e) => {
    e.preventDefault();
    const { errors } = validateContact(contact);
    setFieldErrors(errors);
    setError("");
    if (Object.keys(errors).length) return focusInvalid();
    setLoading(true);
    try {
      const res = await fetch("/api/catalog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...contact, product: selected })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(t(lang, res.status === 429 ? "validation.too_many" : "catalog.send_failed"));
        return;
      }
      setCatalogs(data.catalogs);
    } catch {
      setError(t(lang, "catalog.send_failed"));
    } finally {
      setLoading(false);
    }
  };
  return (
    <ModalFrame
      isOpen={isOpen}
      onClose={onClose}
      panelClassName="w-full max-w-md glass-panel p-6 rounded-lg border border-slate-600/40 shadow-[0_0_50px_rgba(255,255,255,0.25)] relative overflow-hidden text-xs"
    >
      <ModalHeader Icon={Download} title={t(lang, "catalog.title")} subtitle={t(lang, initialProduct ? `products.${initialProduct}.name` : "catalog.subtitle")} onClose={onClose} lang={lang} />
      {catalogs ? (
        <div role="status" className="text-center py-6 space-y-3 os-packet-in">
          <CheckCircle2 className="w-12 h-12 text-slate-300 mx-auto animate-bounce" />
          <h3 className="text-sm font-bold text-white">
            {t(lang, "catalog.ready_title")}
          </h3>
          <p className="text-slate-300 text-[11px]">
            {t(lang, "catalog.ready_body")}
          </p>
          <a
            href={catalogs.find((catalog) => catalog.id === selected)?.url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 py-2.5 px-5 rounded-lg bg-slate-200 text-slate-950 font-bold hover:bg-white transition cursor-pointer shadow-[0_0_15px_rgba(255,255,255,0.3)]"
          >
            <Download className="w-4 h-4 text-slate-950" />
            <span>{t(lang, "catalog.download_direct")} · {t(lang, `products.${selected}.name`)}</span>
          </a>
        </div>
      ) : (
        <form noValidate onSubmit={handleDownload} className="space-y-4">
          <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 leading-relaxed hover-electric-vibrate text-slate-300 text-[13px]">
            {t(lang, initialProduct ? "catalog.body_product" : "catalog.body")}
          </div>
          <IconInput as="select" label={t(lang, "catalog.select_label")} value={selected} onChange={(e) => setSelected(e.target.value)}>
            {Object.entries(PRODUCTS).map(([id, product]) => <option key={id} value={id} disabled={!product.catalogUrl || Boolean(initialProduct && id !== initialProduct)}>
                {t(lang, `products.${id}.name`)}{product.catalogUrl ? "" : ` — ${t(lang, "products.soon")}`}
              </option>)}
          </IconInput>
          {FIELDS.map(({ key, type, Icon, placeholder }) => <IconInput
              key={key}
              Icon={Icon}
              label={t(lang, `catalog.${key}_label`)}
              error={fieldErrors[key] ? t(lang, `validation.${fieldErrors[key]}`) : ""}
              aria-invalid={Boolean(fieldErrors[key] || fieldErrors.contact)}
              {...(fieldErrors.contact && { "aria-describedby": "catalog-contact-error" })}
              name={key}
              type={type}
              value={contact[key]}
              maxLength={LIMITS[key]}
              onChange={(e) => setContact({ ...contact, [key]: e.target.value })}
              placeholder={placeholder}
            />)}
          <FieldError id="catalog-contact-error" message={fieldErrors.contact ? t(lang, `validation.${fieldErrors.contact}`) : error} />
          <button
            type="submit"
            disabled={loading}
            className={SUBMIT}
          >
            <Download className="w-4 h-4 text-slate-950" />
            <span>{t(lang, "catalog.submit")}</span>
          </button>
        </form>
      )}
    </ModalFrame>
  );
};

export { CatalogModal };
