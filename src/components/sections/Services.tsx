"use client";

import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { services } from "@/data/services";
import { ServiceLaptopShowcase } from "@/components/sections/ServiceLaptopShowcase";
import { ServicePhoneShowcase } from "@/components/sections/ServicePhoneShowcase";
import { SectionDivider } from "@/components/ui/MotionReveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { scrollToY } from "@/lib/smoothScroll";

export function Services() {
  const [stepState, setStepState] = useState<{
    index: number;
    direction: 1 | -1;
  }>({ index: 0, direction: 1 });
  const [hasEntered, setHasEntered] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const mobileTrackRef = useRef<HTMLDivElement | null>(null);
  const mobileStickyRef = useRef<HTMLDivElement | null>(null);
  const desktopTrackRef = useRef<HTMLDivElement | null>(null);
  const desktopStickyRef = useRef<HTMLDivElement | null>(null);
  const isClickScrollingRef = useRef(false);
  const clickUnlockTimerRef = useRef<number | null>(null);

  const shouldReduceMotion = useReducedMotion();
  const activeIndex = stepState.index;
  const direction = stepState.direction;
  const activeService = services[activeIndex] ?? services[0];

  // Trigger right-to-left showcase entrance when entering #services without flickering while sticky scrolls
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            setHasEntered(false);
          } else if (entry.intersectionRatio >= 0.06) {
            setHasEntered(true);
          }
        }
      },
      { threshold: [0, 0.06] }
    );

    observer.observe(sectionEl);
    return () => observer.disconnect();
  }, []);

  // Continuous scroll-progress sync across sticky travel range (zero dead space, smooth on touch & desktop)
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    let rafId = 0;

    const syncFromScroll = () => {
      rafId = 0;
      if (isClickScrollingRef.current) return;

      const isDesktop = mq.matches;
      const track = isDesktop
        ? desktopTrackRef.current
        : mobileTrackRef.current;
      const sticky = isDesktop
        ? desktopStickyRef.current
        : mobileStickyRef.current;
      if (!track || !sticky) return;

      const stickyTop = isDesktop ? 80 : 68;
      const rawTravel = track.offsetHeight - sticky.offsetHeight;
      if (rawTravel <= 0) return;

      const trackTop = track.getBoundingClientRect().top;
      const startScrollY = window.scrollY + (trackTop - stickyTop);
      const maxPageScrollY = Math.max(
        startScrollY,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const effectiveTravel = Math.max(
        1,
        Math.min(rawTravel, maxPageScrollY - startScrollY)
      );

      const scrolled = stickyTop - trackTop;
      const progress = Math.max(
        0,
        Math.min(0.9999, scrolled / (effectiveTravel * 0.94))
      );
      const nextIndex = Math.min(
        services.length - 1,
        Math.floor(progress * services.length)
      );

      setStepState((prev) =>
        prev.index === nextIndex
          ? prev
          : {
              index: nextIndex,
              direction: nextIndex > prev.index ? 1 : -1,
            }
      );
    };

    const scheduleSync = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(syncFromScroll);
    };

    scheduleSync();
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync, { passive: true });
    mq.addEventListener("change", scheduleSync);

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
      mq.removeEventListener("change", scheduleSync);
      if (clickUnlockTimerRef.current !== null) {
        window.clearTimeout(clickUnlockTimerRef.current);
      }
    };
  }, []);

  const handleSelectService = (index: number, isMobile = false) => {
    setStepState((prev) =>
      prev.index === index
        ? prev
        : {
            index,
            direction: index > prev.index ? 1 : -1,
          }
    );

    const track = isMobile ? mobileTrackRef.current : desktopTrackRef.current;
    const sticky = isMobile
      ? mobileStickyRef.current
      : desktopStickyRef.current;
    if (!track || !sticky) return;

    const stickyTop = isMobile ? 68 : 80;
    const rawTravel = Math.max(0, track.offsetHeight - sticky.offsetHeight);
    const startScrollY =
      window.scrollY + (track.getBoundingClientRect().top - stickyTop);
    const maxPageScrollY = Math.max(
      startScrollY,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const effectiveTravel = Math.max(
      0,
      Math.min(rawTravel, maxPageScrollY - startScrollY)
    );
    const targetScrollOffset =
      effectiveTravel > 0
        ? ((index + 0.35) / services.length) * (effectiveTravel * 0.94)
        : 0;
    const targetY = startScrollY + targetScrollOffset;

    const scrollDuration = shouldReduceMotion ? 0 : 520;
    isClickScrollingRef.current = true;
    if (clickUnlockTimerRef.current !== null) {
      window.clearTimeout(clickUnlockTimerRef.current);
    }
    clickUnlockTimerRef.current = window.setTimeout(() => {
      isClickScrollingRef.current = false;
    }, scrollDuration + 80);

    scrollToY(targetY, scrollDuration);
  };

  return (
    <section
      id="services"
      ref={sectionRef}
      aria-labelledby="services-heading"
      className="scroll-mt-20 bg-[#09090B]"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8 lg:px-10">
        <SectionDivider />
        <div className="pt-8 pb-2 sm:pt-10 sm:pb-4">
          <SectionHeading
            id="services-heading"
            title="What We Bring to Your Website."
            className="mb-3 sm:mb-5"
          />

          {/* Mobile (< 768px): Sticky 3D Phone + Continuous Scroll-Synced Screen Transitions */}
          <div ref={mobileTrackRef} className="relative md:hidden">
            <div
              ref={mobileStickyRef}
              className="sticky top-[68px] z-10 bg-[#09090B] pt-1 pb-2"
            >
              {/* Compact Mobile Circular Step Selector */}
              <LayoutGroup id="services-mobile-steps">
                <div
                  role="tablist"
                  aria-label="Mobile services selector"
                  className="flex flex-wrap items-center gap-2"
                >
                  {services.map((service, index) => {
                    const isActive = index === activeIndex;
                    return (
                      <button
                        key={service.number}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`${index + 1}. ${service.title}`}
                        onClick={() => handleSelectService(index, true)}
                        className={`relative flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border text-xs font-medium tabular-nums transition-colors duration-200 focus-visible:outline-[#F15A24] ${
                          isActive
                            ? "border-transparent text-[#F5F3EF]"
                            : "border-[#292929] bg-transparent text-[#A6A29E]/60"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="mobile-service-ring"
                            transition={{
                              duration: 0.28,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            aria-hidden="true"
                            className="absolute inset-0 rounded-full border border-[#F15A24] bg-[#F15A24]/10"
                          />
                        )}
                        <span className="relative z-10">{index + 1}</span>
                      </button>
                    );
                  })}
                </div>
              </LayoutGroup>

              {/* Active Service Title & Description */}
              <div className="mt-2.5 grid min-h-[66px]">
                <AnimatePresence initial={false} custom={direction}>
                  <motion.div
                    key={activeService.number}
                    custom={direction}
                    variants={{
                      enter: (dir: 1 | -1) => ({ opacity: 0, y: dir * 6 }),
                      center: { opacity: 1, y: 0 },
                      exit: (dir: 1 | -1) => ({ opacity: 0, y: dir * -6 }),
                    }}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="col-start-1 row-start-1"
                  >
                    <h3 className="text-base font-medium text-[#F5F3EF]">
                      {activeService.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#A6A29E]">
                      {activeService.description}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="mt-2 overflow-x-clip">
                <motion.div
                  initial={false}
                  animate={
                    hasEntered
                      ? { opacity: 1, x: 0, scale: 1 }
                      : {
                          opacity: 0,
                          x: shouldReduceMotion ? 48 : 88,
                          scale: shouldReduceMotion ? 1 : 0.985,
                        }
                  }
                  transition={{
                    duration: 1.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="will-change-transform"
                >
                  <ServicePhoneShowcase
                    services={services}
                    activeIndex={activeIndex}
                    direction={direction}
                  />
                </motion.div>
              </div>
            </div>
            {/* Content-box scroll travel spacer so CSS sticky pins cleanly in Chromium/Safari */}
            <div aria-hidden="true" className="h-[220px]" />
          </div>

          {/* Tablet & Desktop (md+): Stationary 3D Laptop Showcase + Editorial Service Navigation */}
          <div ref={desktopTrackRef} className="relative hidden md:block">
            <div ref={desktopStickyRef} className="sticky top-20">
              <div className="grid items-center gap-6 md:grid-cols-12 lg:gap-12">
                {/* Left Column — Clean Circular-Numbered Service Navigation */}
                <LayoutGroup id="services-desktop-steps">
                  <nav
                    aria-label="Services navigation"
                    className="flex flex-col space-y-2 md:col-span-5"
                  >
                    {services.map((service, index) => {
                      const isActive = index === activeIndex;
                      return (
                        <button
                          key={service.number}
                          type="button"
                          onClick={() => handleSelectService(index, false)}
                          aria-current={isActive ? "step" : undefined}
                          className="group flex w-full cursor-pointer items-start gap-4 py-2 text-left transition-colors duration-200 focus-visible:outline-[#F15A24]"
                        >
                          <span
                            className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-medium tabular-nums transition-colors duration-200 ${
                              isActive
                                ? "border-transparent text-[#F5F3EF]"
                                : "border-[#292929] text-[#A6A29E]/55 group-hover:border-[#A6A29E]/50 group-hover:text-[#A6A29E]"
                            }`}
                          >
                            {isActive && (
                              <motion.span
                                layoutId="desktop-service-ring"
                                transition={{
                                  duration: 0.28,
                                  ease: [0.22, 1, 0.36, 1],
                                }}
                                aria-hidden="true"
                                className="absolute inset-0 rounded-full border border-[#F15A24] bg-[#F15A24]/10"
                              />
                            )}
                            <span className="relative z-10">{index + 1}</span>
                          </span>

                          <span className="min-w-0 flex-1 pt-1.5">
                            <span
                              className={`block text-[15px] font-medium leading-snug transition-colors duration-200 lg:text-base ${
                                isActive
                                  ? "text-[#F5F3EF]"
                                  : "text-[#A6A29E]/60 group-hover:text-[#F5F3EF]/85"
                              }`}
                            >
                              {service.title}
                            </span>

                            <AnimatePresence initial={false}>
                              {isActive && (
                                <motion.span
                                  initial={
                                    shouldReduceMotion
                                      ? false
                                      : { opacity: 0, height: 0 }
                                  }
                                  animate={{ opacity: 1, height: "auto" }}
                                  exit={
                                    shouldReduceMotion
                                      ? undefined
                                      : { opacity: 0, height: 0 }
                                  }
                                  transition={{
                                    duration: 0.24,
                                    ease: [0.22, 1, 0.36, 1],
                                  }}
                                  className="block overflow-hidden pt-1 text-sm leading-relaxed text-[#A6A29E]"
                                >
                                  {service.description}
                                </motion.span>
                              )}
                            </AnimatePresence>
                          </span>
                        </button>
                      );
                    })}
                  </nav>
                </LayoutGroup>

                {/* Right Column — Stationary 3D Laptop Showcase */}
                <div className="overflow-x-clip md:col-span-7">
                  <motion.div
                    initial={false}
                    animate={
                      hasEntered
                        ? { opacity: 1, x: 0, scale: 1 }
                        : {
                            opacity: 0,
                            x: shouldReduceMotion ? 64 : 120,
                            scale: shouldReduceMotion ? 1 : 0.985,
                          }
                    }
                    transition={{
                      duration: 1.15,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="will-change-transform"
                  >
                    <ServiceLaptopShowcase
                      services={services}
                      activeIndex={activeIndex}
                      direction={direction}
                    />
                  </motion.div>
                </div>
              </div>
            </div>
            {/* Content-box scroll travel spacer */}
            <div aria-hidden="true" className="h-[260px]" />
          </div>
        </div>
      </div>
    </section>
  );
}
