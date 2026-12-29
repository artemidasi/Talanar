import { alpha, createTheme } from "@mui/material/styles";
import type { ThemeOptions } from "@mui/material/styles";

import { GOLD, NEUTRAL, SEMANTIC_COLORS, SILVER } from "./palette.constants";
import {
  BACKGROUNDS,
  BORDER_COLORS,
  CSS_VARIABLES,
  FONT_FAMILIES,
  LAYOUT,
  RADII,
  SHADOWS,
  SURFACE_COLORS,
  TRANSITIONS,
} from "./theme.constants";
import type { AppTheme } from "./theme.types";

const themeOptions: ThemeOptions = {
  palette: {
    mode: "dark",
    primary: {
      main: GOLD[500],
      light: GOLD[300],
      dark: GOLD[700],
      contrastText: NEUTRAL[950],
    },
    secondary: {
      main: SILVER[300],
      light: SILVER[100],
      dark: SILVER[500],
      contrastText: NEUTRAL[950],
    },
    background: {
      default: SURFACE_COLORS.page,
      paper: SURFACE_COLORS.paper,
    },
    text: {
      primary: NEUTRAL[50],
      secondary: SILVER[300],
      disabled: SILVER[600],
    },
    divider: BORDER_COLORS.subtle,
    success: { main: SEMANTIC_COLORS.success, contrastText: NEUTRAL[0] },
    warning: { main: SEMANTIC_COLORS.warning, contrastText: NEUTRAL[950] },
    error: { main: SEMANTIC_COLORS.error, contrastText: NEUTRAL[0] },
    info: { main: SEMANTIC_COLORS.info, contrastText: NEUTRAL[0] },
  },
  typography: {
    fontFamily: FONT_FAMILIES.body,
    h1: {
      fontFamily: FONT_FAMILIES.display,
      fontWeight: 600,
      fontSize: "clamp(2.4rem, 5vw, 3.75rem)",
      lineHeight: 1.08,
      letterSpacing: "0.005em",
    },
    h2: {
      fontFamily: FONT_FAMILIES.display,
      fontWeight: 600,
      fontSize: "clamp(1.75rem, 3vw, 2.35rem)",
      lineHeight: 1.18,
    },
    h3: {
      fontFamily: FONT_FAMILIES.display,
      fontWeight: 600,
      fontSize: "1.25rem",
      lineHeight: 1.3,
    },
    h4: {
      fontFamily: FONT_FAMILIES.display,
      fontWeight: 600,
      fontSize: "1.1rem",
      lineHeight: 1.35,
    },
    h5: {
      fontFamily: FONT_FAMILIES.display,
      fontWeight: 600,
      fontSize: "1rem",
      lineHeight: 1.4,
    },
    h6: {
      fontFamily: FONT_FAMILIES.display,
      fontWeight: 700,
      fontSize: "1rem",
      lineHeight: 1.4,
    },
    body1: {
      fontSize: "1rem",
      lineHeight: 1.7,
    },
    body2: {
      fontSize: "0.9375rem",
      lineHeight: 1.65,
    },
    button: {
      fontWeight: 600,
      letterSpacing: "0.02em",
      textTransform: "none",
    },
    overline: {
      fontWeight: 700,
      fontSize: "0.75rem",
      letterSpacing: "0.16em",
      lineHeight: 1.5,
    },
    caption: {
      lineHeight: 1.5,
    },
  },
  shape: {
    borderRadius: RADII.md,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        ":root": {
          ...CSS_VARIABLES,
          colorScheme: "dark",
        },
        html: {
          scrollBehavior: "smooth",
        },
        body: {
          minHeight: "100vh",
          background: BACKGROUNDS.page,
          color: NEUTRAL[50],
          WebkitFontSmoothing: "antialiased",
          MozOsxFontSmoothing: "grayscale",
        },
        "::selection": {
          background: alpha(GOLD[500], 0.35),
          color: NEUTRAL[0],
        },
        "section[id]": {
          scrollMarginTop: `${LAYOUT.scrollOffset}px`,
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
        size: "small",
      },
      styleOverrides: {
        root: {
          borderRadius: RADII.pill,
          minHeight: 30,
          paddingInline: 12,
          paddingBlock: 5,
          fontSize: "0.78rem",
          lineHeight: 1.4,
          transition: `color ${TRANSITIONS.fast}, background-color ${TRANSITIONS.fast}, border-color ${TRANSITIONS.fast}, box-shadow ${TRANSITIONS.fast}`,
        },
        contained: {
          background: `linear-gradient(135deg, ${GOLD[300]}, ${GOLD[500]})`,
          color: NEUTRAL[950],
          boxShadow: SHADOWS.goldButton,
          "&:hover": {
            background: `linear-gradient(135deg, ${GOLD[200]}, ${GOLD[400]})`,
            boxShadow: SHADOWS.goldGlow,
          },
        },
        outlined: {
          borderColor: BORDER_COLORS.strong,
          color: NEUTRAL[50],
          "&:hover": {
            borderColor: GOLD[400],
            backgroundColor: alpha(GOLD[500], 0.08),
          },
        },
        text: {
          color: SILVER[200],
          "&:hover": {
            color: NEUTRAL[0],
            backgroundColor: alpha(SILVER[300], 0.08),
          },
        },
      },
    },
    MuiToggleButtonGroup: {
      styleOverrides: {
        root: {
          padding: 3,
          gap: 2,
          border: `1px solid ${BORDER_COLORS.subtle}`,
          borderRadius: RADII.pill,
          backgroundColor: SURFACE_COLORS.glass,
          "& .MuiToggleButtonGroup-grouped": {
            margin: 0,
            border: 0,
            borderRadius: `${RADII.pill}px !important`,
          },
        },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          padding: "4px 10px",
          color: SILVER[300],
          fontSize: "0.72rem",
          fontWeight: 600,
          lineHeight: 1.2,
          textTransform: "none",
          whiteSpace: "nowrap",
          transition: `color ${TRANSITIONS.fast}, background-color ${TRANSITIONS.fast}`,
          "&:hover": {
            color: NEUTRAL[0],
            backgroundColor: alpha(SILVER[300], 0.08),
          },
          "&.Mui-selected": {
            color: NEUTRAL[950],
            backgroundColor: GOLD[500],
            "&:hover": {
              backgroundColor: GOLD[400],
            },
          },
        },
      },
    },
    MuiAppBar: {
      defaultProps: {
        elevation: 0,
        color: "transparent",
      },
      styleOverrides: {
        root: {
          borderBottom: `1px solid ${BORDER_COLORS.subtle}`,
          background: alpha(NEUTRAL[950], 0.82),
          backdropFilter: "blur(14px)",
        },
      },
    },
    MuiContainer: {
      defaultProps: {
        maxWidth: "lg",
      },
      styleOverrides: {
        root: {
          maxWidth: LAYOUT.maxWidth,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: RADII.lg,
          border: `1px solid ${BORDER_COLORS.subtle}`,
          background: BACKGROUNDS.card,
          backgroundImage: BACKGROUNDS.card,
          boxShadow: "none",
        },
      },
    },
    MuiCardContent: {
      styleOverrides: {
        root: {
          padding: 24,
          display: "flex",
          flexDirection: "column",
          gap: 8,
          "&:last-child": {
            paddingBottom: 24,
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: RADII.pill,
          border: `1px solid ${BORDER_COLORS.subtle}`,
          backgroundColor: alpha(SILVER[300], 0.06),
          color: SILVER[200],
          fontWeight: 500,
        },
      },
    },
    MuiLink: {
      defaultProps: {
        underline: "hover",
      },
      styleOverrides: {
        root: {
          color: SILVER[200],
          transition: `color ${TRANSITIONS.fast}`,
          "&:hover": {
            color: GOLD[300],
          },
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: BORDER_COLORS.subtle,
        },
      },
    },
  },
};

export const appTheme: AppTheme = createTheme(themeOptions);
