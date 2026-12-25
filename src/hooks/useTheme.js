import { useCallback, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

const STORAGE_KEY = "theme";

// index.html sets data-theme before React loads (no flash), so start from that.
function readTheme() {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

// The page is pre-rendered at build time (scripts/prerender.mjs), where there is no
// document: the server snapshot is "light" and the real theme takes over on hydration.
const listeners = new Set();
const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const serverTheme = () => "light";

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem(STORAGE_KEY, theme);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", theme === "dark" ? "#081315" : "#f5f7f6");
  listeners.forEach((listener) => listener());
}

export default function useTheme() {
  const theme = useSyncExternalStore(subscribe, readTheme, serverTheme);

  // `origin` is the click position: the new theme grows out of it as a circle.
  const toggleTheme = useCallback((origin) => {
    const next = readTheme() === "dark" ? "light" : "dark";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!document.startViewTransition || reduce || !origin) {
      applyTheme(next);
      return;
    }

    const { x, y } = origin;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    const transition = document.startViewTransition(() => {
      flushSync(() => applyTheme(next));
    });

    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`],
        },
        {
          duration: 700,
          easing: "cubic-bezier(0.76, 0, 0.24, 1)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    });
  }, []);

  return [theme, toggleTheme];
}
