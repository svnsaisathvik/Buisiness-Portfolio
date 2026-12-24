// One shared Lenis instance for the whole page.
// Lenis smooths wheel / trackpad scrolling; touch devices keep native scrolling.
import Lenis from "lenis";

let lenis = null;

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function initSmoothScroll() {
  if (lenis || prefersReducedMotion()) return lenis;
  lenis = new Lenis({
    autoRaf: true,
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  });
  return lenis;
}

export function destroySmoothScroll() {
  lenis?.destroy();
  lenis = null;
}

// Stop / start page scrolling (used by the preloader and the mobile menu).
export function setScrollLocked(locked) {
  document.documentElement.style.overflow = locked ? "hidden" : "";
  if (!lenis) return;
  if (locked) lenis.stop();
  else lenis.start();
}

// Page position of an element from layout alone. getBoundingClientRect() would
// include CSS transforms, and a card that hasn't faded in yet is still shifted down.
function pageTop(el) {
  let y = 0;
  for (let node = el; node; node = node.offsetParent) y += node.offsetTop;
  return y;
}

// Smoothly scroll to a section id ("top" scrolls to the very top).
export function scrollToId(id) {
  let target = id === "top" ? null : document.getElementById(id);
  if (id !== "top" && !target) return;

  // a card inside the builder's crane scene: go to the end of the scene, where it's built
  const scene = target?.closest("[data-builder-end]");
  if (scene && scene !== target)
    target = document.getElementById(scene.dataset.builderEnd) ?? target;

  // whole sections have their own top padding; smaller targets (a card, a case
  // study) need room so they don't end up under the fixed navbar
  const offset = !target || target.tagName === "SECTION" ? 0 : -96;
  const destination = () => (target ? Math.max(0, pageTop(target) + offset) : 0);

  if (lenis) {
    lenis.scrollTo(destination(), {
      duration: 1.4,
      // if something shifted the layout on the way (an image, a font), settle on the real spot
      onComplete: () => {
        const fixed = destination();
        if (Math.abs(fixed - window.scrollY) > 4) lenis?.scrollTo(fixed, { duration: 0.5 });
      },
    });
  } else {
    window.scrollTo({ top: destination(), behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }

  const url = id === "top" ? window.location.pathname : `#${id}`;
  window.history.replaceState(null, "", url);
}
