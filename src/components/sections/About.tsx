import { siteConfig } from "@/config/site";
import { AboutMedia } from "@/components/ui/AboutMedia";
import { MotionReveal, SectionDivider } from "@/components/ui/MotionReveal";

export function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative scroll-mt-20 overflow-x-clip bg-[#09090B]"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8 lg:px-10">
        <SectionDivider />
      </div>

      <div className="relative flex min-h-[300px] items-center py-10 sm:min-h-[340px] sm:py-12 lg:min-h-[380px] lg:py-14">
        <AboutMedia media={siteConfig.aboutMedia} />

        <div className="relative z-10 mx-auto w-full max-w-[1160px] px-5 sm:px-8 lg:px-10">
          <div className="max-w-[520px]">
            <MotionReveal>
              <h2
                id="about-heading"
                className="font-display text-3xl font-semibold leading-[1.14] tracking-[-0.02em] text-[#F4F4F5] sm:text-4xl lg:text-[42px]"
              >
                <span className="block">Websites Built</span>
                <span className="block text-[#F15A24]">With Purpose.</span>
              </h2>
            </MotionReveal>

            <MotionReveal delay={0.05}>
              <p className="mt-5 text-base leading-[1.7] text-[#D4D4D8] sm:text-[17px]">
                At NodeBricks, we design and develop custom websites for
                businesses — crafted to reflect your brand, adapt to every
                screen, and deliver a smooth experience for your customers.
              </p>
            </MotionReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
