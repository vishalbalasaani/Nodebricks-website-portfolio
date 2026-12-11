/**
 * Smoothly scrolls the window to an exact Y position using requestAnimationFrame
 * easing so scrolling feels consistent across desktop, tablet, and mobile browsers.
 * Cancels cleanly on user wheel/touch/key input and supports instant reduced-motion fallback.
 */
export function scrollToY(targetY: number, durationMs = 680): void {
  if (typeof window === "undefined") return;

  const clampedY = Math.max(
    0,
    Math.min(
      targetY,
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
    )
  );

  if (durationMs <= 0) {
    window.scrollTo({ top: clampedY, behavior: "instant" as ScrollBehavior });
    return;
  }

  const startY = window.scrollY;
  const distance = clampedY - startY;
  if (Math.abs(distance) < 2) return;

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

  // Quintic ease-out/in-out for silky studio deceleration without native jank
  const easeInOutQuart = (t: number) =>
    t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;

  const step = (now: number) => {
    if (cancelled) return;
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / durationMs);
    const eased = easeInOutQuart(progress);
    window.scrollTo({
      top: startY + distance * eased,
      behavior: "instant" as ScrollBehavior,
    });

    if (progress < 1) {
      rafId = window.requestAnimationFrame(step);
    } else {
      cleanupListeners();
    }
  };

  rafId = window.requestAnimationFrame(step);
}

/**
 * Smoothly scrolls to a section ID using requestAnimationFrame easing.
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

  scrollToY(targetY, durationMs);
  return true;
}
