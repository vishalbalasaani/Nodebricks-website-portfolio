import { siteConfig } from "@/config/site";
import { HeroContent } from "@/components/sections/HeroContent";
import { HeroMedia } from "@/components/ui/HeroMedia";

export function Hero() {
  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      className="relative flex min-h-[100svh] min-h-dvh items-center overflow-x-clip pt-20 pb-10 sm:pt-24 sm:pb-12"
    >
      <HeroMedia media={siteConfig.heroMedia} />

      <div className="relative z-10 mx-auto w-full max-w-[1160px] px-5 sm:px-8 lg:px-10">
        <HeroContent />
      </div>
    </section>
  );
}
