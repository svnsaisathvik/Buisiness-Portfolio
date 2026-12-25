import { renderToString } from "react-dom/server";
import App from "./App.jsx";
import ResearchApp from "./ResearchApp.jsx";

// Used only at build time by scripts/prerender.mjs: renders each page to HTML so it
// ships with real content instead of an empty <div id="root">.
export function render(page) {
  return renderToString(page === "research" ? <ResearchApp /> : <App />);
}
