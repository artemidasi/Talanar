import * as React from "react";

import type { Preview } from "@storybook/react-vite";

import { AppThemeProvider } from "../src/app/providers/appThemeProvider";

const preview: Preview = {
  parameters: {
    layout: "centered",
  },
  decorators: [
    (Story) =>
      React.createElement(AppThemeProvider, null, React.createElement(Story)),
  ],
};

export default preview;
