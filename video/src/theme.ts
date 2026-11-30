import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";
import { loadFont as loadSans } from "@remotion/google-fonts/Geist";

export const serif = loadSerif("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
export const serifItalic = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
export const sans = loadSans("normal", { weights: ["500", "700", "900"], subsets: ["latin"] }).fontFamily;

/** Qofound brand palette (matches the website). */
export const C = {
  paper: "#FAF8F3",
  paper2: "#F3F0E7",
  ink: "#111410",
  inkSoft: "#3A403A",
  line: "#E4DFD3",
  forest: "#0E3B2C",
  forest2: "#1F5E45",
  gold: "#B8862F",
  goldBright: "#E2B85C",
  paleGreen: "#EAF1EC",
  red: "#B42318",
  skin: "#FFFFFF",
};

export const FPS = 30;
