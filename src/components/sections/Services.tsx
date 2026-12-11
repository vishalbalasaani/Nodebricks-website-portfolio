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

export function Services() {
  const [stepState, setStepState] = useState<{
    index: number;
    direction: 1 | -1;
  }>({ index: 0, direction: 1 });
  const activeIndex = stepState.index;
  const direction = stepState.direction;
  const desktopTriggersRef = useRef<(HTMLDivElement | null)[]>([]);
  const mobileTriggersRef = useRef<(HTMLDivElement | null)[]>([]);
  const isClickScrollingRef = useRef(false);
  const clickUnlockTimerRef = useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const activeService = services[activeIndex] ?? services[0];

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    let observer: IntersectionObserver | null = null;

    const setupObserver = () => {
      observer?.disconnect();
      const refs = mq.matches
        ? desktopTriggersRef.current
        : mobileTriggersRef.current;

      const nodes = refs.filter(
        (node): node is HTMLDivElement => node !== null
      );
      if (nodes.length === 0) return;

      observer = new IntersectionObserver(
        (entries) => {
          if (isClickScrollingRef.current) return;

          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

          if (visible.length > 0) {
            const idxAttr = visible[0].target.getAttribute(
              "data-service-index"
            );
            if (idxAttr !== null) {
              const parsed = Number(idxAttr);
              if (!Number.isNaN(parsed)) {
                setStepState((prev) =>
                  prev.index === parsed
                    ? prev
                    : {
                        index: parsed,
                        direction: parsed > prev.index ? 1 : -1,
                      }
                );
              }
            }
          }
        },
        {
          rootMargin: "-34% 0px -34% 0px",
          threshold: [0.1, 0.35, 0.65],
        }
      );

      nodes.forEach((node) => observer?.observe(node));
    };

    setupObserver();
    mq.addEventListener("change", setupObserver);

    return () => {
      observer?.disconnect();
      mq.removeEventListener("change", setupObserver);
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
    const target = isMobile
      ? mobileTriggersRef.current[index]
      : desktopTriggersRef.current[index];
    if (!target) return;

    isClickScrollingRef.current = true;
    if (clickUnlockTimerRef.current !== null) {
      window.clearTimeout(clickUnlockTimerRef.current);
    }
    clickUnlockTimerRef.current = window.setTimeout(
      () => {
        isClickScrollingRef.current = false;
      },
      shouldReduceMotion ? 100 : 750
    );

    target.scrollIntoView({
      behavior: shouldReduceMotion ? "auto" : "smooth",
      block: "center",
    });
  };

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="scroll-mt-20 overflow-x-clip bg-[#09090B]"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8 lg:px-10">
        <SectionDivider />
        <div className="pt-10 pb-4 sm:pt-12 sm:pb-6">
          <SectionHeading
            id="services-heading"
            title="What We Bring to Your Website."
            className="mb-4 sm:mb-6"
          />

          {/* Mobile (< 768px): Stationary 3D Phone + Scroll-Synced Screen Transitions */}
          <div className="grid md:hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none col-start-1 row-start-1"
            >
              {services.map((service, index) => (
                <div
                  key={service.number}
                  ref={(el) => {
                    mobileTriggersRef.current[index] = el;
                  }}
                  data-service-index={index}
                  className={
                    index === 0
                      ? "h-[28vh]"
                      : index === services.length - 1
                        ? "h-[14vh]"
                        : "h-[20vh]"
                  }
                />
              ))}
            </div>

            <div className="col-start-1 row-start-1 self-start sticky top-[70px] sm:top-20 z-10 bg-[#09090B] pt-1 pb-2">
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
                              ease: [0.16, 1, 0.3, 1],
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
              <div className="mt-2.5 grid min-h-[58px]">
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
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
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

              <motion.div
                initial={{
                  opacity: 0,
                  x: shouldReduceMotion ? 64 : 96,
                  scale: shouldReduceMotion ? 1 : 0.98,
                }}
                whileInView={{ opacity: 1, x: 0, scale: 1 }}
                viewport={{ once: false, amount: 0.12 }}
                transition={{
                  duration: 1.15,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="mt-2 will-change-transform"
              >
                <ServicePhoneShowcase
                  services={services}
                  activeIndex={activeIndex}
                  direction={direction}
                />
              </motion.div>
            </div>
          </div>

          {/* Tablet & Desktop (md+): Stationary 3D Laptop Showcase + Editorial Service Navigation */}
          <div className="hidden md:grid">
            <div
              aria-hidden="true"
              className="pointer-events-none col-start-1 row-start-1"
            >
              {services.map((service, index) => (
                <div
                  key={service.number}
                  ref={(el) => {
                    desktopTriggersRef.current[index] = el;
                  }}
                  data-service-index={index}
                  className={
                    index === 0
                      ? "h-[34vh] lg:h-[36vh]"
                      : index === services.length - 1
                        ? "h-[16vh] lg:h-[18vh]"
                        : "h-[26vh] lg:h-[28vh]"
                  }
                />
              ))}
            </div>

            <div className="col-start-1 row-start-1 self-start md:sticky md:top-20">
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
                          className="group flex w-full cursor-pointer items-start gap-4 py-2.5 text-left transition-colors duration-200 focus-visible:outline-[#F15A24]"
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
                                  duration: 0.3,
                                  ease: [0.16, 1, 0.3, 1],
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
                                    duration: 0.28,
                                    ease: [0.16, 1, 0.3, 1],
                                  }}
                                  className="block overflow-hidden pt-1.5 text-sm leading-relaxed text-[#A6A29E]"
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
                <motion.div
                  initial={{
                    opacity: 0,
                    x: shouldReduceMotion ? 80 : 130,
                    scale: shouldReduceMotion ? 1 : 0.98,
                  }}
                  whileInView={{ opacity: 1, x: 0, scale: 1 }}
                  viewport={{ once: false, amount: 0.12 }}
                  transition={{
                    duration: 1.25,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="md:col-span-7 will-change-transform"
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
        </div>
      </div>
    </section>
  );
}
