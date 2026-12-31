import { useState } from "react";
import { IconArt } from "./IconArt";
import { t } from "../lib/lang";
import { HOLD_WIDTH } from "../lib/ui";

const ConfirmDelete = ({ lang, base, idle, suffix = "", onConfirm, ...props }) => {
  const [confirming, setConfirming] = useState(false);
  const label = (asking) => `${t(lang, asking ? "admin.confirm_delete" : "admin.delete")}${suffix}`;
  const press = () => {
    setConfirming(!confirming);
    if (confirming) onConfirm();
  };
  return <button {...props} type="button" onClick={press} onBlur={() => setConfirming(false)} className={`${base} ${confirming ? "border-red-600 bg-red-600 text-red-50 font-bold" : idle}`}>
      <IconArt name="trash" size="xs" still />
      <span className={`inline-flex ${HOLD_WIDTH}`} data-alt={label(!confirming)}>{label(confirming)}</span>
    </button>;
};

export { ConfirmDelete };
