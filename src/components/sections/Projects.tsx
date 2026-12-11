import { projects } from "@/data/projects";
import { MotionReveal, SectionDivider } from "@/components/ui/MotionReveal";
import { ProjectCarousel } from "@/components/ui/ProjectCarousel";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Projects() {
  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="scroll-mt-20 bg-[#09090B]"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8 lg:px-10">
        <SectionDivider />
        <div className="py-10 sm:py-12">
          <MotionReveal>
            <div className="mb-4 text-center sm:mb-6">
              <SectionHeading
                id="projects-heading"
                title="Projects We've Worked On."
              />
            </div>
          </MotionReveal>

          <ProjectCarousel projects={projects} />
        </div>
      </div>
    </section>
  );
}
