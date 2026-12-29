import type * as React from "react";

import { VisibilityOutlined } from "@mui/icons-material";

import { ActionIconButton } from "../action-icon-button";

type ViewIconButtonProps = {
  ariaLabel: string;
  title?: string;
  to: string;
};

export const ViewIconButtonComponent: React.FC<ViewIconButtonProps> = ({
  ariaLabel,
  title,
  to,
}) => {
  return (
    <ActionIconButton
      ariaLabel={ariaLabel}
      title={title}
      icon={<VisibilityOutlined aria-hidden="true" />}
      tone="view"
      to={to}
    />
  );
};
