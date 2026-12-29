import { InfoOutlined, WarningAmberRounded } from "@mui/icons-material";
import type { SvgIconComponent } from "@mui/icons-material";
import type { ButtonProps } from "@mui/material";

import { SEMANTIC_COLORS } from "@/shared/theme";

export type ConfirmDialogTone = "danger" | "info" | "warning";

type ConfirmDialogToneConfig = {
  color: string;
  soft: string;
  border: string;
  buttonColor: ButtonProps["color"];
  icon: SvgIconComponent;
};

export const CONFIRM_DIALOG_TONES: Record<
  ConfirmDialogTone,
  ConfirmDialogToneConfig
> = {
  danger: {
    color: SEMANTIC_COLORS.error,
    soft: "rgba(201, 74, 69, 0.14)",
    border: "rgba(201, 74, 69, 0.5)",
    buttonColor: "error",
    icon: WarningAmberRounded,
  },
  warning: {
    color: SEMANTIC_COLORS.warning,
    soft: "rgba(214, 168, 75, 0.14)",
    border: "rgba(214, 168, 75, 0.5)",
    buttonColor: "warning",
    icon: WarningAmberRounded,
  },
  info: {
    color: SEMANTIC_COLORS.info,
    soft: "rgba(59, 120, 181, 0.14)",
    border: "rgba(59, 120, 181, 0.5)",
    buttonColor: "info",
    icon: InfoOutlined,
  },
};
