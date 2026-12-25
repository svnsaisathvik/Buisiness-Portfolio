import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "lenis/dist/lenis.css";
import "./index.css";
import ResearchApp from "./ResearchApp.jsx";

const root = document.getElementById("root");
const app = (
  <StrictMode>
    <ResearchApp />
  </StrictMode>
);

// the production build pre-renders the page into #root (scripts/prerender.mjs), so
// search engines and link previews get real HTML; the dev server serves it empty
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
