import { findOptionById } from "../lib/option";

const BACKGROUND_PATTERNS = [
  {
    id: "matrix-grid"
  },
  {
    id: "circuit-topology"
  },
  {
    id: "iso-blueprint"
  },
  {
    id: "telemetry-horizon"
  },
  {
    id: "waveform-spectrum"
  }
];
const getBackgroundPatternOption = (id) => findOptionById(BACKGROUND_PATTERNS, id);
export {
  BACKGROUND_PATTERNS,
  getBackgroundPatternOption
};
