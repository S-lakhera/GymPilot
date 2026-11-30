import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const canUseScrollTrigger =
  typeof window !== "undefined" && typeof window.matchMedia === "function";

if (canUseScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
}

export { gsap, ScrollTrigger };

/**
 * Runs GSAP animations only when `prefers-reduced-motion` is not `reduce`,
 * returning a cleanup function safe for React StrictMode and unmount.
 *
 * @param {(gsapInstance: typeof gsap, scrollTrigger: typeof ScrollTrigger) => void} callback
 * @param {React.RefObject<HTMLElement>} [scopeRef]
 * @returns {() => void}
 */
export function createMotionContext(callback, scopeRef) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }

  const mm = gsap.matchMedia();
  const ctx = gsap.context(() => {
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      callback(gsap, ScrollTrigger);
    });
  }, scopeRef);

  return () => {
    ctx.revert();
    mm.revert();
  };
}
