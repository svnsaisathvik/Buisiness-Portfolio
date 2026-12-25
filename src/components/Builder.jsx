import { useEffect } from "react";
import { startBuilder } from "../lib/builder";

// Mounts the scroll-along builder (lib/builder.js): the full desktop scenes, or the
// smaller "lite" version for phones and tablets. Styles live in Builder.css.
function Builder({ lite = false }) {
  useEffect(() => startBuilder({ lite }), [lite]);
  return null;
}

export default Builder;
