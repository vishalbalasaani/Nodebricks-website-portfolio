"use client";

import { Menu, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { siteConfig } from "@/config/site";
import { NodeBricksLogo } from "@/components/ui/NodeBricksLogo";
import { scrollToSection } from "@/lib/smoothScroll";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("home");
  const scrollSpyLockUntilRef = useRef<number>(0);
  const intersectingRatiosRef = useRef<Map<string, number>>(new Map());
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const updateScrollState = () => {
      const y = window.scrollY;
      setScrolled(y > 16);

      if (Date.now() < scrollSpyLockUntilRef.current) return;

      const docHeight = document.documentElement.scrollHeight;
      if (y + window.innerHeight >= docHeight - 24) {
        setActiveId((prev) => (prev === "contact" ? prev : "contact"));
      } else if (y < 40) {
        setActiveId((prev) => (prev === "home" ? prev : "home"));
      }
    };

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  useEffect(() => {
    const sectionIds = siteConfig.navigation.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const ratios = intersectingRatiosRef.current;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            ratios.set(entry.target.id, entry.intersectionRatio);
          } else {
            ratios.delete(entry.target.id);
          }
        }

        if (Date.now() < scrollSpyLockUntilRef.current) return;

        const docHeight = document.documentElement.scrollHeight;
        if (window.scrollY + window.innerHeight >= docHeight - 24) {
          setActiveId((prev) => (prev === "contact" ? prev : "contact"));
          return;
        }

        if (window.scrollY < 40) {
          setActiveId((prev) => (prev === "home" ? prev : "home"));
          return;
        }

        let bestId: string | null = null;
        let bestRatio = -1;
        for (const id of sectionIds) {
          const ratio = ratios.get(id);
          if (ratio !== undefined && ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }

        if (bestId) {
          setActiveId((prev) => (prev === bestId ? prev : bestId));
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0, 0.15, 0.35, 0.6],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      ratios.clear();
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const desktopMq = window.matchMedia("(min-width: 1024px)");
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    const onBreakpointChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setMobileOpen(false);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    desktopMq.addEventListener("change", onBreakpointChange);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
      desktopMq.removeEventListener("change", onBreakpointChange);
    };
  }, [mobileOpen]);

  const handleLinkClick = (
    id: string,
    event?: MouseEvent<HTMLAnchorElement>
  ) => {
    event?.preventDefault();
    scrollSpyLockUntilRef.current =
      Date.now() + (shouldReduceMotion ? 100 : 820);
    setActiveId(id);
    setMobileOpen(false);
    scrollToSection(id);
  };

  const navItems = siteConfig.navigation.filter((item) => item.id !== "contact");
  const isContactActive = activeId === "contact";

  const contactHighlightClass = isContactActive
    ? "border-white/45 bg-[#3B3B42] text-white"
    : "border-white/[0.24] bg-[#2B2B31] text-white hover:border-white/[0.42] hover:bg-[#383840]";

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-6">
      {/* Mobile: full-width compact bar · Desktop: short centered compact dock */}
      <div className="mx-auto w-full max-w-[1160px] lg:w-fit">
        <div
          className={`pointer-events-auto flex h-12 items-center justify-between gap-4 rounded-full border px-3.5 transition-all duration-200 lg:gap-7 lg:pl-4 lg:pr-2 motion-reduce:transition-none ${
            scrolled || mobileOpen
              ? "border-white/[0.14] bg-[#0B0B0E]/42 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_12px_32px_rgba(0,0,0,0.38)] backdrop-blur-xl backdrop-saturate-150"
              : "border-transparent bg-transparent shadow-none backdrop-blur-none"
          }`}
        >
          <a
            href="#home"
            onClick={(e) => handleLinkClick("home", e)}
            aria-label="NodeBricks home"
            className="inline-flex shrink-0 items-center"
          >
            <NodeBricksLogo size="sm" />
          </a>

          {/* Desktop Centered Compact Links + Highlighted Contact Us */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-6 lg:flex"
          >
            <span
              aria-hidden="true"
              className="h-3.5 w-px bg-white/[0.12]"
            />

            <ul className="flex items-center gap-5">
              {navItems.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      onClick={(e) => handleLinkClick(item.id, e)}
                      aria-current={isActive ? "page" : undefined}
                      className={`py-1.5 text-[13.5px] font-medium transition-colors duration-200 motion-reduce:transition-none ${
                        isActive
                          ? "text-[#FF7A45]"
                          : "text-[#A1A1AA] hover:text-[#F4F4F5]"
                      }`}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>

            <a
              href="#contact"
              onClick={(e) => handleLinkClick("contact", e)}
              aria-current={isContactActive ? "page" : undefined}
              className={`inline-flex h-8 items-center rounded-full border px-3.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-200 motion-reduce:transition-none ${contactHighlightClass}`}
            >
              Contact Us
            </a>
          </nav>

          {/* Mobile & Tablet Controls */}
          <div className="flex items-center gap-2 lg:hidden">
            <a
              href="#contact"
              onClick={(e) => handleLinkClick("contact", e)}
              aria-current={isContactActive ? "page" : undefined}
              className={`inline-flex h-8 items-center rounded-full border px-3 text-xs font-medium whitespace-nowrap transition-colors duration-200 motion-reduce:transition-none ${contactHighlightClass}`}
            >
              Contact Us
            </a>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              aria-label={
                mobileOpen ? "Close navigation menu" : "Open navigation menu"
              }
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.16] bg-[#18181C] text-[#F4F4F5] transition-colors duration-200 hover:border-white/[0.3] motion-reduce:transition-none"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Compact Accessible Mobile Navigation Menu */}
        <AnimatePresence initial={false}>
          {mobileOpen && (
            <motion.div
              id="mobile-navigation"
              key="mobile-drawer"
              initial={
                shouldReduceMotion
                  ? false
                  : { opacity: 0, height: 0, y: -4 }
              }
              animate={{ opacity: 1, height: "auto", y: 0 }}
              exit={
                shouldReduceMotion
                  ? undefined
                  : { opacity: 0, height: 0, y: -4 }
              }
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
              }
              className="pointer-events-auto mt-2 overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0B0B0E]/82 shadow-[inset_0_1px_0_rgba(255,255,255,0.10),0_16px_40px_rgba(0,0,0,0.48)] backdrop-blur-xl backdrop-saturate-150 lg:hidden"
            >
              <nav
                aria-label="Mobile navigation"
                className="max-h-[calc(100dvh-90px)] overflow-y-auto px-5 py-4 sm:px-6"
              >
                <ul className="space-y-1">
                  {navItems.map((item) => {
                    const isActive = activeId === item.id;
                    return (
                      <li key={item.id}>
                        <a
                          href={item.href}
                          onClick={(e) => handleLinkClick(item.id, e)}
                          aria-current={isActive ? "page" : undefined}
                          className={`flex min-h-10 items-center py-2 text-[15px] font-medium transition-colors duration-200 motion-reduce:transition-none ${
                            isActive
                              ? "text-[#FF7A45]"
                              : "text-[#A1A1AA] hover:text-[#F4F4F5]"
                          }`}
                        >
                          {item.label}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
