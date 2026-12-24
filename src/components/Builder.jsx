import { useEffect } from "react";
import { startBuilder } from "../lib/builder";

// Mounts the scroll-along builder (lib/builder.js). Rendered only in builder mode;
// its styles live in Builder.css, imported by App so the section layouts match.
function Builder() {
  useEffect(() => startBuilder(), []);
  return null;
}

export default Builder;
