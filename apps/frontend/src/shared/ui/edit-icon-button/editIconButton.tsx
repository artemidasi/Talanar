import type * as React from "react";

import { IconButton, SvgIcon } from "@mui/material";

import { ACTION_COLORS, TRANSITIONS } from "@/shared/theme";

type EditIconButtonProps = {
  ariaLabel: string;
  title?: string;
  onClick: () => void;
};

export const EditIconButtonComponent: React.FC<EditIconButtonProps> = ({
  ariaLabel,
  title,
  onClick,
}) => {
  return (
    <IconButton
      aria-label={ariaLabel}
      title={title}
      size="small"
      onClick={onClick}
      sx={{
        flexShrink: 0,
        width: 28,
        height: 28,
        p: 0,
        borderRadius: "50%",
        color: ACTION_COLORS.edit,
        backgroundColor: ACTION_COLORS.editSoft,
        border: `1px solid ${ACTION_COLORS.editBorder}`,
        transition: `background-color ${TRANSITIONS.fast}, border-color ${TRANSITIONS.fast}`,
        "&:hover": {
          backgroundColor: ACTION_COLORS.editHover,
          borderColor: ACTION_COLORS.edit,
        },
      }}
    >
      <SvgIcon sx={{ fontSize: 16 }}>
        <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a.9959.9959 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
      </SvgIcon>
    </IconButton>
  );
};
