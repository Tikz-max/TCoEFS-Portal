/**
 * Colours and shadows for components that style inline.
 *
 * Same palette as www.tcoefs-unijos.org. The CSS variables in app/globals.css
 * hold the same values; change both together.
 */
export const C = {
  // Greens
  darkest: "#0b2a1c",
  dark: "#0d3a25",
  primary: "#0d4a2d",
  medium: "#0a6b3e",
  light: "#3c9465",
  pale: "#9fd9b4",
  whisper: "#eaf4ee",

  // Surfaces
  canvas: "#f3f6f4",
  white: "#ffffff",

  // Text
  text: "#14201a",
  textSec: "#4a5650",
  textMuted: "#5f6b65",
  textOnGreen: "#ffffff",

  // Lines
  border: "#d3dbd6",
  borderStrong: "#b4c1ba",
  borderSubtle: "#e3e9e5",

  // Gold: certificates and fees
  gold: "#865a05",
  goldLight: "#d9a52b",
  goldWhisper: "#fbf3df",
  goldBg: "#fbf3df",
  goldText: "#865a05",

  // Status
  successText: "#14613a",
  successBg: "#dcf2e4",
  warningText: "#865a05",
  warningBg: "#fbf0d4",
  errorText: "#991b1b",
  errorBg: "#fde8e8",
  dangerText: "#991b1b",
  dangerBg: "#fde8e8",
  infoText: "#1d4f7c",
  infoBg: "#e3eef7",
  purpleText: "#4b3b78",
  purpleBg: "#ece8f5",
} as const;

/** Quiet elevation: a hairline and a soft lift, never a glow. */
export const shadow = {
  sm: "0 1px 2px rgba(12,31,22,0.06)",
  elev1: "0 1px 2px rgba(12,31,22,0.06)",
  elev2: "0 1px 2px rgba(12,31,22,0.05), 0 6px 18px -12px rgba(12,31,22,0.18)",
  elev3: "0 20px 40px -24px rgba(12,31,22,0.35)",
  drawer: "0 24px 60px -20px rgba(12,31,22,0.4)",
  inset: "none",
} as const;
