import type * as React from "react";

import { DeleteOutlined } from "@mui/icons-material";

import { ActionIconButton } from "../action-icon-button";

type DeleteIconButtonProps = {
  ariaLabel: string;
  title?: string;
  onClick: () => void;
};

export const DeleteIconButtonComponent: React.FC<DeleteIconButtonProps> = ({
  ariaLabel,
  title,
  onClick,
}) => {
  return (
    <ActionIconButton
      ariaLabel={ariaLabel}
      title={title}
      icon={<DeleteOutlined aria-hidden="true" />}
      tone="delete"
      onClick={onClick}
    />
  );
};
