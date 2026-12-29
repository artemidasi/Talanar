import type * as React from "react";
import { Link } from "react-router";

import { IconButton } from "@mui/material";

import { ACTION_COLORS, TRANSITIONS } from "@/shared/theme";

export type ActionIconTone = "delete" | "edit" | "view";

type ActionIconButtonProps = {
  ariaLabel: string;
  icon: React.ReactNode;
  onClick?: () => void;
  title?: string;
  to?: string;
  tone: ActionIconTone;
};

const TONE_COLORS: Record<
  ActionIconTone,
  { color: string; soft: string; border: string; hover: string }
> = {
  edit: {
    color: ACTION_COLORS.edit,
    soft: ACTION_COLORS.editSoft,
    border: ACTION_COLORS.editBorder,
    hover: ACTION_COLORS.editHover,
  },
  delete: {
    color: ACTION_COLORS.close,
    soft: ACTION_COLORS.closeSoft,
    border: ACTION_COLORS.closeBorder,
    hover: ACTION_COLORS.closeHover,
  },
  view: {
    color: ACTION_COLORS.view,
    soft: ACTION_COLORS.viewSoft,
    border: ACTION_COLORS.viewBorder,
    hover: ACTION_COLORS.viewHover,
  },
};

export const ActionIconButtonComponent: React.FC<ActionIconButtonProps> = ({
  ariaLabel,
  icon,
  onClick,
  title,
  to,
  tone,
}) => {
  const colors = TONE_COLORS[tone];
  const sx = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    width: 28,
    height: 28,
    p: 0,
    borderRadius: "50%",
    color: colors.color,
    backgroundColor: colors.soft,
    border: `1px solid ${colors.border}`,
    lineHeight: 0,
    transition: `background-color ${TRANSITIONS.fast}, border-color ${TRANSITIONS.fast}`,
    "& .MuiSvgIcon-root": {
      fontSize: 18,
    },
    "&:hover": {
      backgroundColor: colors.hover,
      borderColor: colors.color,
    },
  };

  if (to) {
    return (
      <IconButton
        aria-label={ariaLabel}
        title={title}
        size="small"
        component={Link}
        to={to}
        sx={sx}
      >
        {icon}
      </IconButton>
    );
  }

  return (
    <IconButton
      aria-label={ariaLabel}
      title={title}
      size="small"
      onClick={onClick}
      sx={sx}
    >
      {icon}
    </IconButton>
  );
};
