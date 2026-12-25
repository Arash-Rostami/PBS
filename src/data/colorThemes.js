import { findOptionById } from "../lib/option";

const COLOR_THEMES = [
  {
    id: "navy",
    swatch: "#94a3b8",
    accentHex: "#cbd5e1",
    secondaryHex: "#64748b",
    lightAccentHex: "#1e293b"
  },
  {
    id: "cyan",
    swatch: "#06b6d4",
    accentHex: "#22d3ee",
    secondaryHex: "#0ea5e9",
    lightAccentHex: "#0369a1"
  },
  {
    id: "indigo",
    swatch: "#6366f1",
    accentHex: "#818cf8",
    secondaryHex: "#a855f7",
    lightAccentHex: "#4f46e5"
  },
  {
    id: "emerald",
    swatch: "#10b981",
    accentHex: "#34d399",
    secondaryHex: "#14b8a6",
    lightAccentHex: "#047857"
  },
  {
    id: "amber",
    swatch: "#f59e0b",
    accentHex: "#fbbf24",
    secondaryHex: "#f97316",
    lightAccentHex: "#b45309"
  },
  {
    id: "crimson",
    swatch: "#f43f5e",
    accentHex: "#fb7185",
    secondaryHex: "#ec4899",
    lightAccentHex: "#be123c"
  }
];
const getColorThemeOption = (id) => findOptionById(COLOR_THEMES, id);
export {
  COLOR_THEMES,
  getColorThemeOption
};
