import * as React from "react";

import { VisibilityOffOutlined, VisibilityOutlined } from "@mui/icons-material";
import { IconButton, InputAdornment, TextField } from "@mui/material";

type PasswordFieldProps = Omit<
  React.ComponentProps<typeof TextField>,
  "slotProps" | "type"
> & {
  hidePasswordLabel: string;
  showPasswordLabel: string;
};

export const PasswordFieldComponent: React.FC<PasswordFieldProps> = ({
  hidePasswordLabel,
  id,
  showPasswordLabel,
  ...rest
}) => {
  const generatedId = React.useId();
  const [isVisible, setIsVisible] = React.useState(false);
  const toggleLabel = isVisible ? hidePasswordLabel : showPasswordLabel;

  return (
    <TextField
      {...rest}
      id={id ?? generatedId}
      type={isVisible ? "text" : "password"}
      slotProps={{
        input: {
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                type="button"
                aria-label={toggleLabel}
                title={toggleLabel}
                size="small"
                edge="end"
                onClick={() => setIsVisible((previous) => !previous)}
                sx={{ "& .MuiSvgIcon-root": { fontSize: 18 } }}
              >
                {isVisible ? (
                  <VisibilityOffOutlined aria-hidden="true" />
                ) : (
                  <VisibilityOutlined aria-hidden="true" />
                )}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  );
};
