import * as React from "react";
import { createRoot } from "react-dom/client";

import "@fontsource-variable/lora/index.css";
import "@fontsource-variable/nunito/index.css";

import { App } from "@/app/app";
import "@/app/styles/global.css";

const container = document.getElementById("root");

if (!container) {
  throw new Error("Root element #root not found");
}

createRoot(container).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
