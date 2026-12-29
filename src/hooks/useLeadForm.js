import { useState } from "react";
import { t } from "../lib/lang";
import { validateLead } from "../lib/validation";
import { focusInvalid } from "../lib/a11y";
import { notify } from "../lib/toast";

export const useLeadForm = (lang) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [requestId, setRequestId] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const showFields = (errors) => setFieldErrors(Object.fromEntries(Object.keys(errors).map((key) => [key, t(lang, `validation.${key}`)])));

  const send = async (fields) => {
    setError("");
    const { errors } = validateLead(fields);
    showFields(errors);
    if (Object.keys(errors).length) return focusInvalid();
    setLoading(true);
    try {
      const res = await fetch("/api/proposal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, lang })
      });
      const data = await res.json();
      if (res.ok && data.requestId) {
        notify(t(lang, "toast.sent"));
        return setRequestId(data.requestId);
      }
      if (data.fields) return showFields(data.fields);
      if (res.status === 429) return setError(t(lang, "validation.too_many"));
      setError(([400, 409, 503].includes(res.status) && data.error) || t(lang, "proposal.send_failed"));
    } catch {
      setError(t(lang, "proposal.send_failed"));
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setRequestId("");
    setError("");
    setFieldErrors({});
  };

  return { send, reset, loading, error, fieldErrors, requestId };
};
