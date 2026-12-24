import { useEffect } from "react";
import { scrollToId } from "../lib/smoothScroll";

// Opened with a link like /#work or /research/#projects: glide there once the page has laid out.
export default function useHashScroll(enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id || !document.getElementById(id)) return;
    const t = setTimeout(() => scrollToId(id), 250);
    return () => clearTimeout(t);
  }, [enabled]);
}
