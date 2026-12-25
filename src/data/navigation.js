import {
  LayoutGrid,
  Cpu,
  BarChart2,
  Layout,
  GitMerge,
  FolderKanban,
  FileText,
  Building2,
  PhoneCall
} from "lucide-react";
const SIDEBAR_NAV_ITEMS = [
  {
    id: "home",
    icon: LayoutGrid,
    code: "01",
    shortcutKey: "1"
  },
  {
    id: "ai-solutions",
    icon: Cpu,
    code: "02",
    shortcutKey: "2"
  },
  {
    id: "bi-solutions",
    icon: BarChart2,
    code: "03",
    shortcutKey: "3"
  },
  {
    id: "web-apps",
    icon: Layout,
    code: "04",
    shortcutKey: "4"
  },
  {
    id: "bpm-solutions",
    icon: GitMerge,
    code: "05",
    shortcutKey: "5"
  },
  {
    id: "projects",
    icon: FolderKanban,
    code: "06",
    shortcutKey: "6"
  },
  {
    id: "blog",
    icon: FileText,
    code: "07",
    shortcutKey: "7"
  },
  {
    id: "about",
    icon: Building2,
    code: "08",
    shortcutKey: "8"
  },
  {
    id: "contact",
    icon: PhoneCall,
    code: "09",
    shortcutKey: "9"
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
