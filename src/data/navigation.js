const SIDEBAR_NAV_ITEMS = [
  {
    id: "home",
    icon: "grid",
    code: "01",
    shortcutKey: "1"
  },
  {
    id: "web-apps",
    icon: "web-apps",
    code: "02",
    shortcutKey: "2"
  },
  {
    id: "ai-solutions",
    icon: "ai-solutions",
    code: "03",
    shortcutKey: "3"
  },
  {
    id: "bi-solutions",
    icon: "bi-solutions",
    code: "04",
    shortcutKey: "4"
  },
  {
    id: "bpm-solutions",
    icon: "bpm-solutions",
    code: "05",
    shortcutKey: "5"
  },
  {
    id: "blog",
    icon: "document",
    code: "06",
    shortcutKey: "6"
  },
  {
    id: "contact",
    icon: "call",
    code: "07",
    shortcutKey: "7"
  }
];
const isTypingTarget = (target) => {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (target.isContentEditable) return true;
  return Boolean(target.closest('[contenteditable="true"]'));
};
export {
  SIDEBAR_NAV_ITEMS,
  isTypingTarget
};
