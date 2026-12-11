"use client";

import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type TouchEvent as ReactTouchEvent,
} from "react";
import type { Project } from "@/types/project";
import { DeviceProjectMockup } from "@/components/ui/DeviceProjectMockup";

interface ProjectCarouselProps {
  projects: Project[];
}

function subscribeDesktop(callback: () => void) {
  const mq = window.matchMedia("(min-width: 768px)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getIsDesktop() {
  return window.matchMedia("(min-width: 768px)").matches;
}

function getIsDesktopServer() {
  return true;
}

interface FitBackdropTextProps {
  text: string;
  direction: 1 | -1;
  shouldReduceMotion: boolean | null;
  mobileSize: string;
  desktopSize: string;
}

function ScaledBackdropLine({
  text,
  direction,
  shouldReduceMotion,
  mobileSize,
  desktopSize,
}: FitBackdropTextProps) {
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const [scaleX, setScaleX] = useState(1);

  const measureFit = useCallback(() => {
    const span = spanRef.current;
    const parent = span?.parentElement;
    if (!span || !parent) return;

    const available = parent.clientWidth;
    const natural = span.scrollWidth;
    if (available <= 0 || natural <= 0) return;

    const isMobileViewport = window.innerWidth < 640;
    const targetWidth = Math.max(1, available - (isMobileViewport ? 12 : 32));

    // On mobile: scale horizontally around center so left & right gaps match corner-to-corner.
    // On tablet/desktop: keep natural proportions unless needed to stay symmetrically inside stage.
    const nextScale = isMobileViewport
      ? Math.max(0.5, Math.min(1.12, targetWidth / natural))
      : Math.min(1, targetWidth / natural);

    setScaleX(Number(nextScale.toFixed(4)));
  }, []);

  useLayoutEffect(() => {
    measureFit();
    const parent = spanRef.current?.parentElement;
    if (!parent || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(measureFit);
    observer.observe(parent);
    return () => observer.disconnect();
  }, [measureFit, text]);

  return (
    <motion.p
      custom={direction}
      variants={{
        enter: (dir: 1 | -1) => ({ opacity: 0, x: dir * 24 }),
        center: { opacity: 1, x: 0 },
        exit: (dir: 1 | -1) => ({ opacity: 0, x: dir * -24 }),
      }}
      initial={shouldReduceMotion ? false : "enter"}
      animate="center"
      exit={shouldReduceMotion ? undefined : "exit"}
      transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
      className="col-start-1 row-start-1 flex w-full items-center justify-center"
    >
      <span
        ref={spanRef}
        style={
          {
            "--mob-fs": mobileSize,
            "--desk-fs": desktopSize,
            transform: `scaleX(${scaleX})`,
            transformOrigin: "center center",
          } as CSSProperties
        }
        className="font-display inline-block shrink-0 whitespace-nowrap text-center font-extrabold uppercase leading-[0.86] tracking-[-0.045em] text-white/[0.075] [font-size:var(--mob-fs)] sm:[font-size:var(--desk-fs)]"
      >
        {text}
      </span>
    </motion.p>
  );
}

/**
 * Renders the single-line backdrop headline centered symmetrically across the stage.
 */
function FitBackdropText(props: FitBackdropTextProps) {
  return (
    <div className="grid w-full grid-cols-[minmax(0,1fr)] items-center">
      <AnimatePresence initial={false} custom={props.direction}>
        <ScaledBackdropLine key={`bg-${props.text}`} {...props} />
      </AnimatePresence>
    </div>
  );
}

export function ProjectCarousel({ projects }: ProjectCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const isHorizontalSwipe = useRef<boolean | null>(null);

  const shouldReduceMotion = useReducedMotion();
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getIsDesktop,
    getIsDesktopServer
  );

  const hasProjects = projects.length > 0;
  const total = hasProjects ? projects.length : 3;
  const safeActive = ((activeIndex % total) + total) % total;

  const prevIndex = (safeActive - 1 + total) % total;
  const nextIndex = (safeActive + 1) % total;
  const canNavigate = total > 1;

  // Preload all project screenshots once on mount so slide transitions never lag waiting on image decode
  useEffect(() => {
    if (!hasProjects) return;
    const urls = new Set<string>(["/images/projects/device-mockup.png"]);
    for (const p of projects) {
      if (p.desktopImage) urls.add(p.desktopImage);
      if (p.mobileImage) urls.add(p.mobileImage);
      if (p.alternateDesktopImage) urls.add(p.alternateDesktopImage);
      if (p.alternateMobileImage) urls.add(p.alternateMobileImage);
      if (p.coverImage) urls.add(p.coverImage);
    }
    urls.forEach((src) => {
      const img = new window.Image();
      img.decoding = "async";
      img.src = src;
    });
  }, [hasProjects, projects]);

  const goTo = useCallback(
    (next: number, dir: 1 | -1) => {
      if (!canNavigate) return;
      setDirection(dir);
      setActiveIndex(((next % total) + total) % total);
    },
    [canNavigate, total]
  );

  const handlePrev = useCallback(() => {
    goTo(safeActive - 1, -1);
  }, [goTo, safeActive]);

  const handleNext = useCallback(() => {
    goTo(safeActive + 1, 1);
  }, [goTo, safeActive]);

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      handleNext();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      handlePrev();
    }
  };

  // Interactive finger-tracking touch swipe for mobile & tablet
  const handleTouchStart = (event: ReactTouchEvent<HTMLDivElement>) => {
    if (!canNavigate) return;
    touchStartX.current = event.touches[0]?.clientX ?? null;
    touchStartY.current = event.touches[0]?.clientY ?? null;
    isHorizontalSwipe.current = null;
    setIsDragging(true);
  };

  const handleTouchMove = (event: ReactTouchEvent<HTMLDivElement>) => {
    if (!canNavigate || touchStartX.current === null || touchStartY.current === null) {
      return;
    }
    const cx = event.touches[0]?.clientX ?? touchStartX.current;
    const cy = event.touches[0]?.clientY ?? touchStartY.current;
    const dx = cx - touchStartX.current;
    const dy = cy - touchStartY.current;

    if (isHorizontalSwipe.current === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      isHorizontalSwipe.current = Math.abs(dx) >= Math.abs(dy);
    }

    if (isHorizontalSwipe.current) {
      setDragOffset(Math.max(-180, Math.min(180, dx)));
    }
  };

  const handleTouchEnd = (event: ReactTouchEvent<HTMLDivElement>) => {
    setIsDragging(false);
    setDragOffset(0);

    if (touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = touchStartX.current - endX;
    const wasHorizontal = isHorizontalSwipe.current !== false;
    touchStartX.current = null;
    touchStartY.current = null;
    isHorizontalSwipe.current = null;

    if (!wasHorizontal || Math.abs(delta) < 36) return;
    if (delta > 0) {
      handleNext();
    } else {
      handlePrev();
    }
  };

  const activeProject = hasProjects ? projects[safeActive] : undefined;

  const displayTitle = activeProject
    ? activeProject.name
    : "Projects Coming Soon";
  const displayDescription = activeProject
    ? activeProject.description
    : "Real client websites with live desktop and mobile previews will be showcased here as each link is added.";

  const backdropTitle = activeProject ? activeProject.name : "NODEBRICKS";
  const charCount = backdropTitle.length;

  const mobileCqw =
    charCount <= 10
      ? "clamp(64px, 18.5cqw, 86px)"
      : charCount <= 14
        ? "clamp(54px, 15.0cqw, 70px)"
        : charCount <= 18
          ? "clamp(50px, 13.8cqw, 64px)"
          : "clamp(46px, 12.6cqw, 58px)";
  const desktopCqw =
    charCount <= 10
      ? "clamp(78px, 15.6cqw, 210px)"
      : charCount <= 14
        ? "clamp(64px, 11.4cqw, 156px)"
        : charCount <= 18
          ? "clamp(54px, 9.6cqw, 138px)"
          : "clamp(44px, 7.8cqw, 114px)";

  // Build visible slides [-1, 0, +1] keeping stable keys so slides physically glide across slots
  const visibleSlots = canNavigate
    ? [
        { offset: -1 as const, index: prevIndex, project: hasProjects ? projects[prevIndex] : undefined },
        { offset: 0 as const, index: safeActive, project: activeProject },
        { offset: 1 as const, index: nextIndex, project: hasProjects ? projects[nextIndex] : undefined },
      ]
    : [{ offset: 0 as const, index: safeActive, project: activeProject }];

  const getSlotTarget = (offset: -1 | 0 | 1) => {
    if (offset === 0) {
      return {
        x: "0%",
        scale: isDragging && Math.abs(dragOffset) > 4 ? 0.985 : 1,
        rotateY: 0,
        opacity: 1,
      };
    }

    if (isDesktop) {
      return {
        x: `${offset * 66}%`,
        scale: 0.74,
        rotateY: offset * -18,
        opacity: 0.35,
      };
    }

    // Mobile side panels stay pure % units for smooth Motion interpolation and slide in during swipe/next
    return {
      x: `${offset * 104}%`,
      scale: 0.92,
      rotateY: 0,
      opacity: isDragging && Math.abs(dragOffset) > 10 ? 0.45 : 0,
    };
  };

  const slideTransition = {
    duration: shouldReduceMotion ? 0.42 : 0.54,
    ease: [0.16, 1, 0.3, 1] as const,
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Selected projects carousel"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="focus-visible:outline-[#F15A24]"
    >
      {/* Curved Perspective Stage (No Cards) — continuous mounted physical glide */}
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="relative -mx-5 flex touch-pan-y items-center justify-center overflow-hidden pt-12 pb-1 sm:mx-0 sm:w-full sm:pt-16 sm:pb-2 lg:pt-24"
        style={{ perspective: "1400px" }}
      >
        {/* Oversized Background Typography — corner-to-corner centered on mobile & desktop, ~80% exposed above bezel */}
        <div
          aria-hidden="true"
          style={{ containerType: "inline-size" }}
          className="pointer-events-none absolute top-[76px] left-1/2 z-10 w-screen max-w-[1440px] -translate-x-1/2 -translate-y-[82%] select-none sm:top-[101px] lg:top-[150px]"
        >
          <FitBackdropText
            text={backdropTitle}
            direction={direction}
            shouldReduceMotion={shouldReduceMotion}
            mobileSize={mobileCqw}
            desktopSize={desktopCqw}
          />
        </div>

        {/* Soft edge vignette on wide screens */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-30 hidden w-24 bg-gradient-to-r from-[#09090B] via-[#09090B]/70 to-transparent md:block lg:w-36"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-30 hidden w-24 bg-gradient-to-l from-[#09090B] via-[#09090B]/70 to-transparent md:block lg:w-36"
        />

        {/* Height-locking spacer matching active mockup footprint */}
        <div
          aria-hidden="true"
          className="pointer-events-none invisible w-full max-w-[660px] px-5 sm:px-0 md:w-[64%] lg:w-[58%]"
        >
          <div className="aspect-[1024/682] w-full" />
        </div>

        {/* Continuous 3D GPU-composited slide layer — mirrors stage padding so device aligns 1:1 with spacer */}
        <div
          style={{
            transform: dragOffset ? `translate3d(${dragOffset}px, 0, 0)` : undefined,
            transition: isDragging ? "none" : "transform 220ms cubic-bezier(0.16, 1, 0.3, 1)",
          }}
          className="absolute inset-0 flex items-center justify-center pt-12 pb-1 sm:pt-16 sm:pb-2 lg:pt-24"
        >
          <AnimatePresence initial={false} custom={direction}>
            {visibleSlots.map(({ offset, index, project }) => {
              const slideKey = project ? project.id : `standby-${index}`;
              const isCenter = offset === 0;
              const target = getSlotTarget(offset);

              return (
                <motion.div
                  key={slideKey}
                  custom={direction}
                  variants={{
                    enter: (dir: 1 | -1) => ({
                      x: isDesktop
                        ? `${dir * 108}%`
                        : `${dir * 104}%`,
                      scale: isDesktop && !shouldReduceMotion ? 0.62 : 0.92,
                      rotateY: isDesktop && !shouldReduceMotion ? dir * -24 : 0,
                      opacity: 0,
                    }),
                    exit: (dir: 1 | -1) => ({
                      x: isDesktop
                        ? `${dir * -108}%`
                        : `${dir * -104}%`,
                      scale: isDesktop && !shouldReduceMotion ? 0.62 : 0.92,
                      rotateY: isDesktop && !shouldReduceMotion ? dir * 24 : 0,
                      opacity: 0,
                    }),
                  }}
                  initial="enter"
                  animate={target}
                  exit="exit"
                  transition={slideTransition}
                  style={{
                    zIndex: isCenter ? 20 : 12,
                  }}
                  className={`absolute w-full max-w-[660px] px-5 will-change-transform sm:px-0 md:w-[64%] lg:w-[58%] ${
                    !isCenter ? "pointer-events-none md:pointer-events-auto" : ""
                  }`}
                >
                  <div
                    className={`relative transition-transform duration-300 ease-out ${
                      isCenter && project?.liveUrl ? "hover:scale-[1.01]" : ""
                    }`}
                  >
                    <DeviceProjectMockup project={project} isActive={isCenter} />

                    {isCenter && project?.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${project.name} live website`}
                        className="absolute inset-0 z-30 rounded-xl focus-visible:outline-[#F15A24]"
                      />
                    )}

                    {!isCenter && (
                      <button
                        type="button"
                        onClick={offset === -1 ? handlePrev : handleNext}
                        aria-label={
                          project
                            ? `Show ${offset === -1 ? "previous" : "next"} project: ${project.name}`
                            : `Show ${offset === -1 ? "previous" : "next"} slide`
                        }
                        className="absolute inset-0 z-30 hidden cursor-pointer focus-visible:outline-[#F15A24] md:block"
                      />
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* Centered Editorial Controls & Project Details */}
      <div className="mx-auto mt-3 flex max-w-[680px] flex-col items-center gap-3.5 sm:mt-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
        <button
          type="button"
          onClick={handlePrev}
          disabled={!canNavigate}
          aria-label="Previous project"
          className="hidden h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#292929] text-[#A1A1AA] transition-colors duration-200 hover:border-[#F15A24] hover:text-[#F4F4F5] disabled:cursor-not-allowed disabled:opacity-30 sm:inline-flex sm:h-11 sm:w-11"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </button>

        <div className="w-full min-w-0 flex-1 text-center">
          <div className="grid">
            <AnimatePresence initial={false} custom={direction}>
              <motion.div
                key={activeProject ? activeProject.id : `meta-${safeActive}`}
                custom={direction}
                variants={{
                  enter: (dir: 1 | -1) => ({ opacity: 0, x: dir * 18 }),
                  center: { opacity: 1, x: 0 },
                  exit: (dir: 1 | -1) => ({ opacity: 0, x: dir * -18 }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                className="col-start-1 row-start-1"
              >
                {activeProject?.liveUrl ? (
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-lg font-semibold tracking-[-0.015em] text-[#F4F4F5] transition-colors hover:text-[#F15A24] sm:text-xl"
                  >
                    {displayTitle}
                  </a>
                ) : (
                  <h3 className="text-lg font-semibold tracking-[-0.015em] text-[#F4F4F5] sm:text-xl">
                    {displayTitle}
                  </h3>
                )}
                <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[#A1A1AA]">
                  {displayDescription}
                </p>

                {activeProject?.liveUrl && (
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-[#F15A24] transition-colors hover:text-[#FF6A2A]"
                  >
                    <span>Visit Live Website</span>
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </a>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {canNavigate && hasProjects && (
            <div
              className="mt-4 flex items-center justify-center gap-1.5"
              role="tablist"
              aria-label="Project slides"
            >
              {projects.map((project, index) => {
                const isCurrent = index === safeActive;
                return (
                  <button
                    key={project.id}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    aria-label={`Show ${project.name}`}
                    onClick={() => goTo(index, index > safeActive ? 1 : -1)}
                    className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                      isCurrent
                        ? "w-6 bg-[#F15A24]"
                        : "w-1.5 bg-[#292929] hover:bg-[#A6A29E]"
                    }`}
                  />
                );
              })}
            </div>
          )}
        </div>

        {/* Mobile Prev/Next Row */}
        {canNavigate && (
          <div className="flex items-center justify-center gap-4 sm:hidden">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous project"
              className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#292929] text-[#A1A1AA] transition-colors duration-200 hover:border-[#F15A24] hover:text-[#F4F4F5]"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next project"
              className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#292929] text-[#A1A1AA] transition-colors duration-200 hover:border-[#F15A24] hover:text-[#F4F4F5]"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={handleNext}
          disabled={!canNavigate}
          aria-label="Next project"
          className="hidden h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#292929] text-[#A1A1AA] transition-colors duration-200 hover:border-[#F15A24] hover:text-[#F4F4F5] disabled:cursor-not-allowed disabled:opacity-30 sm:inline-flex sm:h-11 sm:w-11"
        >
          <ChevronRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
