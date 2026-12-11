"use client";

import { ArrowUpRight, Monitor, Smartphone } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import type { Project, ProjectStatus } from "@/types/project";

interface ProjectCardProps {
  project: Project;
  onInspect: (project: Project) => void;
}

const statusMeta: Record<
  ProjectStatus,
  { label: string; badgeClass: string }
> = {
  live: {
    label: "Live",
    badgeClass: "border-[#F15A24]/50 bg-[#F15A24]/10 text-[#FF6A2A]",
  },
  demo: {
    label: "Demo",
    badgeClass: "border-[#292929] bg-[#171717] text-[#F5F3EF]",
  },
  concept: {
    label: "Concept",
    badgeClass: "border-[#292929] bg-[#111111] text-[#A6A29E]",
  },
};

export function ProjectCard({ project, onInspect }: ProjectCardProps) {
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">(
    "desktop"
  );
  const [imageError, setImageError] = useState(false);

  const primaryDesktop = project.desktopImage || project.coverImage;
  const activeImage =
    viewportMode === "mobile" && project.mobileImage
      ? project.mobileImage
      : primaryDesktop;

  const hasImage = Boolean(activeImage) && !imageError;
  const hasBothViews = Boolean(primaryDesktop && project.mobileImage);
  const status = statusMeta[project.projectStatus];

  return (
    <article className="group flex h-full flex-col rounded-[4px] border border-[#292929] bg-[#171717] transition-colors duration-200 hover:border-[#3A3A3A]">
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#292929] bg-[#0B0B0B]">
        {hasImage && activeImage ? (
          <>
            <Image
              src={activeImage}
              alt={`${project.name} ${viewportMode} preview`}
              fill
              sizes="(max-width: 768px) 92vw, (max-width: 1280px) 78vw, 68vw"
              onError={() => setImageError(true)}
              className={`transition-transform duration-500 ease-out group-hover:scale-[1.015] ${
                viewportMode === "mobile"
                  ? "object-contain p-5 sm:p-8"
                  : "object-cover object-top"
              }`}
            />
            {hasBothViews && (
              <div
                className="absolute right-4 bottom-4 z-10 inline-flex rounded-[4px] border border-[#292929] bg-[#0B0B0B]/90 p-1"
                role="group"
                aria-label="Preview viewport toggle"
              >
                <button
                  type="button"
                  onClick={() => setViewportMode("desktop")}
                  aria-pressed={viewportMode === "desktop"}
                  className={`inline-flex items-center gap-1.5 rounded-[2px] px-2.5 py-1 text-xs font-medium transition-colors ${
                    viewportMode === "desktop"
                      ? "bg-[#F15A24] text-[#0B0B0B]"
                      : "text-[#A6A29E] hover:text-[#F5F3EF]"
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  <span>Desktop</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewportMode("mobile")}
                  aria-pressed={viewportMode === "mobile"}
                  className={`inline-flex items-center gap-1.5 rounded-[2px] px-2.5 py-1 text-xs font-medium transition-colors ${
                    viewportMode === "mobile"
                      ? "bg-[#F15A24] text-[#0B0B0B]"
                      : "text-[#A6A29E] hover:text-[#F5F3EF]"
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  <span>Mobile</span>
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center p-8 text-center">
            <p className="font-display text-2xl font-medium text-[#F5F3EF] sm:text-3xl">
              {project.name}
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-6 p-6 sm:p-8">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-medium uppercase tracking-[0.14em] text-[#A6A29E]">
              {project.category}
            </span>
            <span
              className={`rounded-[2px] border px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider ${status.badgeClass}`}
            >
              {status.label}
            </span>
          </div>

          <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#F5F3EF]">
            {project.name}
          </h3>

          <p className="max-w-2xl text-sm leading-[1.65] text-[#A6A29E] sm:text-base">
            {project.description}
          </p>
        </div>

        <div className="flex flex-col gap-4 border-t border-[#292929] pt-5 sm:flex-row sm:items-center sm:justify-between">
          {project.technologies.length > 0 && (
            <ul
              aria-label={`${project.name} technologies`}
              className="flex flex-wrap gap-2"
            >
              {project.technologies.map((tech) => (
                <li
                  key={tech}
                  className="rounded-[2px] border border-[#292929] bg-[#111111] px-2.5 py-1 text-xs text-[#A6A29E]"
                >
                  {tech}
                </li>
              ))}
            </ul>
          )}

          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 shrink-0 items-center gap-1.5 text-sm font-medium text-[#FF6A2A] transition-colors hover:text-[#F5F3EF]"
            >
              <span>View Project</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </a>
          ) : (
            <button
              type="button"
              onClick={() => onInspect(project)}
              className="inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 text-left text-sm font-medium text-[#F5F3EF] transition-colors hover:text-[#F15A24]"
            >
              <span>View Project</span>
              <ArrowUpRight
                className="h-4 w-4 text-[#F15A24]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
