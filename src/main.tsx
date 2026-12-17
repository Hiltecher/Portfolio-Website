import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/michroma/400.css";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource/space-mono/400.css";
import "./index.css";
import App from "./App";
import { registerWebMcpTools } from "./lib/webmcp";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

registerWebMcpTools();
