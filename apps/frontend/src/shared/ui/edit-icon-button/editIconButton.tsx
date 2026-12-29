import type * as React from "react";

import { EditOutlined } from "@mui/icons-material";

import { ActionIconButton } from "../action-icon-button";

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
    <ActionIconButton
      ariaLabel={ariaLabel}
      title={title}
      icon={<EditOutlined aria-hidden="true" />}
      tone="edit"
      onClick={onClick}
    />
  );
};
