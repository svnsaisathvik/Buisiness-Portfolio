import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "lenis/dist/lenis.css";
import "./index.css";
import ResearchApp from "./ResearchApp.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ResearchApp />
  </StrictMode>,
);
