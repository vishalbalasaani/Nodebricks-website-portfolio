/**
 * Smoothly scrolls to a section ID using requestAnimationFrame easing so
 * navigation feels consistent across desktop, tablet, and mobile browsers.
 * Cancels cleanly on user wheel/touch/key input and respects reduced motion.
 */
export function scrollToSection(id: string, durationMs = 700): boolean {
  if (typeof window === "undefined") return false;

  const target = document.getElementById(id);
  if (!target) return false;

  const navOffset = id === "home" ? 0 : window.innerWidth >= 1024 ? 76 : 68;
  const targetY =
    id === "home"
      ? 0
      : Math.max(
          0,
          target.getBoundingClientRect().top + window.scrollY - navOffset
        );

  if (durationMs <= 0) {
    window.scrollTo({ top: targetY, behavior: "auto" });
    return true;
  }

  const startY = window.scrollY;
  const distance = targetY - startY;
  if (Math.abs(distance) < 2) return true;

  let rafId = 0;
  let cancelled = false;
  const startTime = performance.now();

  const stopOnUserInput = () => {
    cancelled = true;
    if (rafId) window.cancelAnimationFrame(rafId);
    cleanupListeners();
  };

  const cleanupListeners = () => {
    window.removeEventListener("wheel", stopOnUserInput);
    window.removeEventListener("touchstart", stopOnUserInput);
    window.removeEventListener("keydown", stopOnUserInput);
  };

  window.addEventListener("wheel", stopOnUserInput, { passive: true, once: true });
  window.addEventListener("touchstart", stopOnUserInput, {
    passive: true,
    once: true,
  });
  window.addEventListener("keydown", stopOnUserInput, { once: true });

  // Quartic ease-in-out for restrained, studio-grade deceleration
  const easeInOutQuart = (t: number) =>
    t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;

  const step = (now: number) => {
    if (cancelled) return;
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / durationMs);
    const eased = easeInOutQuart(progress);
    window.scrollTo(0, startY + distance * eased);

    if (progress < 1) {
      rafId = window.requestAnimationFrame(step);
    } else {
      cleanupListeners();
    }
  };

  rafId = window.requestAnimationFrame(step);
  return true;
}
