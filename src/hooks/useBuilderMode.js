import { useEffect, useState } from "react";

// The scroll-along builder only runs where it fits and is wanted: a desktop-sized
// window with a mouse, and no "reduce motion" setting. Everyone else gets the
// normal page. index.html runs the same test before the first paint.
export const BUILDER_QUERY =
  "(min-width: 1100px) and (min-height: 700px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

export default function useBuilderMode() {
  const [on, setOn] = useState(() => window.matchMedia(BUILDER_QUERY).matches);

  useEffect(() => {
    const media = window.matchMedia(BUILDER_QUERY);
    const update = () => setOn(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("builder-on", on);
  }, [on]);

  return on;
}
