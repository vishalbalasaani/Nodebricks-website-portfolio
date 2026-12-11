"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { HeroMediaConfig } from "@/config/site";

interface AboutMediaProps {
  media: HeroMediaConfig;
}

/**
 * Reusable About Media layer supporting seamless looping 4K orbital animation,
 * instant poster frame, and directional contrast scrims for clean text readability.
 */
export function AboutMedia({ media }: AboutMediaProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const showVideo = Boolean(media.videoSrc) && !videoFailed;
  const showPosterImage =
    Boolean(media.posterSrc || media.imageSrc) && !imageFailed;
  const fallbackImage = media.posterSrc || media.imageSrc;

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !showVideo) return;

    if (video.paused) {
      video.play().catch(() => {
        // Autoplay fallback handled gracefully by poster image
      });
    }
  }, [showVideo]);

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#09090B]"
      aria-hidden="true"
    >
      {/* Instant poster frame */}
      {showPosterImage && fallbackImage && (
        <Image
          src={fallbackImage}
          alt={media.alt}
          fill
          unoptimized
          sizes="100vw"
          onError={() => setImageFailed(true)}
          className="object-cover object-[72%_center] md:object-right"
        />
      )}

      {/* Seamless 4K looping orbital background video */}
      {showVideo && media.videoSrc && (
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster={media.posterSrc ?? undefined}
          onError={() => setVideoFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-[72%_center] md:object-right"
        >
          <source src={media.videoSrc} type="video/mp4" />
        </video>
      )}

      {/* Mobile directional dark contrast scrim */}
      <div
        className="absolute inset-0 md:hidden"
        style={{
          background:
            "linear-gradient(180deg, rgba(9, 9, 11, 0.92) 0%, rgba(9, 9, 11, 0.72) 48%, rgba(9, 9, 11, 0.92) 100%)",
        }}
      />

      {/* Desktop & Tablet directional contrast scrim keeping left text crisp & right screens bright */}
      <div
        className="absolute inset-0 hidden md:block"
        style={{
          background: [
            "linear-gradient(90deg, rgba(9, 9, 11, 0.98) 0%, rgba(9, 9, 11, 0.88) 38%, rgba(9, 9, 11, 0.25) 68%, rgba(9, 9, 11, 0.1) 100%)",
            "linear-gradient(180deg, #09090B 0%, rgba(9, 9, 11, 0) 16%, rgba(9, 9, 11, 0) 84%, #09090B 100%)",
          ].join(", "),
        }}
      />
    </div>
  );
}
