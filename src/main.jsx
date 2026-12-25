import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "lenis/dist/lenis.css";
import "./index.css";
import App from "./App.jsx";

const root = document.getElementById("root");
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// the production build pre-renders the page into #root (scripts/prerender.mjs), so
// search engines and link previews get real HTML; the dev server serves it empty
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
