import type { FC, ReactElement } from "react";

import MuiButton from "@mui/material/Button";

import type { ButtonProps } from "./button.types";

export const Button: FC<ButtonProps> = ({
  variant = "contained",
  color = "primary",
  ...props
}): ReactElement => {
  return <MuiButton variant={variant} color={color} {...props} />;
};
