import { createElement } from "react";

import type { Preview } from "@storybook/react-vite";

import { AppThemeProvider } from "../src/app/providers/appThemeProvider";

const preview: Preview = {
  parameters: {
    layout: "centered",
  },
  decorators: [
    (Story) => createElement(AppThemeProvider, null, createElement(Story)),
  ],
};

export default preview;
