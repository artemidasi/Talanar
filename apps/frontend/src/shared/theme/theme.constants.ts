import { GOLD, NEUTRAL, SILVER } from "./palette.constants";

export const FONT_FAMILIES = {
  body: "'Nunito Variable', 'Nunito', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  display: "'Lora Variable', 'Lora', Georgia, 'Times New Roman', serif",
  mono: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
} as const;

export const RADII = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export const LAYOUT = {
  maxWidth: 1120,
  headerHeight: 72,
  scrollOffset: 96,
} as const;

export const TRANSITIONS = {
  fast: "140ms ease",
  base: "220ms ease",
} as const;

export const BORDER_COLORS = {
  subtle: "rgba(184, 192, 204, 0.14)",
  strong: "rgba(184, 192, 204, 0.3)",
  accent: "rgba(201, 162, 39, 0.38)",
} as const;

export const ACTION_COLORS = {
  edit: "#5B9BF5",
  editSoft: "rgba(91, 155, 245, 0.12)",
  editBorder: "rgba(91, 155, 245, 0.4)",
  editHover: "rgba(91, 155, 245, 0.22)",
  close: "#E56B6B",
  closeSoft: "rgba(229, 107, 107, 0.12)",
  closeBorder: "rgba(229, 107, 107, 0.4)",
  closeHover: "rgba(229, 107, 107, 0.22)",
  view: "#C9A227",
  viewSoft: "rgba(201, 162, 39, 0.12)",
  viewBorder: "rgba(201, 162, 39, 0.4)",
  viewHover: "rgba(201, 162, 39, 0.22)",
} as const;

export const SURFACE_COLORS = {
  page: NEUTRAL[950],
  paper: NEUTRAL[900],
  elevated: NEUTRAL[800],
  glass: "rgba(18, 20, 25, 0.72)",
} as const;

export const BACKGROUNDS = {
  page: `radial-gradient(900px 480px at 15% -10%, rgba(201, 162, 39, 0.14), transparent 65%), radial-gradient(900px 520px at 90% 0%, rgba(184, 192, 204, 0.1), transparent 62%), ${NEUTRAL[950]}`,
  panel: `linear-gradient(145deg, rgba(201, 162, 39, 0.16), rgba(18, 20, 25, 0.92) 55%, ${NEUTRAL[900]})`,
  cta: `linear-gradient(125deg, rgba(201, 162, 39, 0.18), rgba(184, 192, 204, 0.08) 45%, ${NEUTRAL[900]})`,
  card: `linear-gradient(160deg, rgba(184, 192, 204, 0.07), rgba(18, 20, 25, 0.96))`,
} as const;

export const SHADOWS = {
  goldGlow: `0 18px 48px rgba(201, 162, 39, 0.16)`,
  goldButton: `0 10px 28px rgba(201, 162, 39, 0.22)`,
} as const;

export const CSS_VARIABLES = {
  "--talanar-color-gold": GOLD[500],
  "--talanar-color-gold-light": GOLD[300],
  "--talanar-color-silver": SILVER[300],
  "--talanar-color-white": NEUTRAL[50],
  "--talanar-color-bg": SURFACE_COLORS.page,
  "--talanar-color-paper": SURFACE_COLORS.paper,
  "--talanar-color-border": BORDER_COLORS.subtle,
} as const;
