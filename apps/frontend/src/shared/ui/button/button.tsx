import type * as React from "react";

import MuiButton from "@mui/material/Button";

import type { ButtonProps } from "./button.types";

export const Button: React.FC<ButtonProps> = ({
  variant = "contained",
  color = "primary",
  ...props
}) => {
  return <MuiButton variant={variant} color={color} {...props} />;
};
