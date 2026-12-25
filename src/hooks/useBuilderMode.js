import { useEffect, useSyncExternalStore } from "react";

// The scroll-along builder (lib/builder.js) comes in two sizes:
// "full"  desktop-sized window with a mouse: pinned scenes, crane and all
// "lite"  phones, tablets and small windows: a smaller builder making short stops,
//         with the normal page layout
// "off"   anyone who asked for reduced motion
// index.html runs the same tests before the first paint.
export const FULL_QUERY =
  "(min-width: 1100px) and (min-height: 700px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
export const MOTION_QUERY = "(prefers-reduced-motion: no-preference)";

const currentMode = () =>
  window.matchMedia(FULL_QUERY).matches
    ? "full"
    : window.matchMedia(MOTION_QUERY).matches
      ? "lite"
      : "off";

function subscribe(update) {
  const queries = [FULL_QUERY, MOTION_QUERY].map((query) => window.matchMedia(query));
  queries.forEach((media) => media.addEventListener("change", update));
  return () => queries.forEach((media) => media.removeEventListener("change", update));
}

// The pre-rendered HTML (scripts/prerender.mjs) is the plain layout, so hydration starts
// from "off" and switches to this device's mode straight after.
const serverMode = () => "off";

export default function useBuilderMode() {
  const mode = useSyncExternalStore(subscribe, currentMode, serverMode);

  useEffect(() => {
    const root = document.documentElement.classList;
    root.toggle("builder-on", mode !== "off");
    root.toggle("builder-full", mode === "full");
  }, [mode]);

  return mode;
}
