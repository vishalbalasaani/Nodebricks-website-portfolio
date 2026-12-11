"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { HeroMediaConfig } from "@/config/site";

interface HeroMediaProps {
  media: HeroMediaConfig;
}

/**
 * Reusable Hero Media layer supporting seamless looping 4K background video,
 * instant poster frame, responsive desktop/mobile framing, and crisp contrast scrim.
 */
export function HeroMedia({ media }: HeroMediaProps) {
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

    // Trigger playback immediately on mount/refresh without waiting for React synthetic events
    if (video.paused) {
      video.play().catch(() => {
        // Autoplay policy fallback handled gracefully by poster image
      });
    }
  }, [showVideo]);

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#09090B]"
      aria-hidden="true"
    >
      {/* Fallback dark atmosphere when no media is available */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 55% at 78% 26%, rgba(241, 90, 36, 0.2) 0%, rgba(169, 46, 28, 0.08) 45%, rgba(9, 9, 11, 0) 78%), linear-gradient(180deg, #0D0908 0%, #09090B 75%)",
        }}
      />

      {/* Instant poster image behind video */}
      {showPosterImage && fallbackImage && (
        <Image
          src={fallbackImage}
          alt={media.alt}
          fill
          priority
          sizes="100vw"
          onError={() => setImageFailed(true)}
          className="object-cover object-[64%_center] sm:object-center"
        />
      )}

      {/* Seamless 4K looping background video (visible immediately, zero artificial fade delay) */}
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
          className="absolute inset-0 h-full w-full object-cover object-[64%_center] sm:object-center"
        >
          <source src={media.videoSrc} type="video/mp4" />
        </video>
      )}

      {/* Directional dark contrast scrim (no blur) */}
      <div
        className="absolute inset-0 sm:hidden"
        style={{
          background:
            "linear-gradient(180deg, rgba(9, 9, 11, 0.62) 0%, rgba(9, 9, 11, 0.72) 55%, rgba(9, 9, 11, 0.96) 100%)",
        }}
      />
      <div
        className="absolute inset-0 hidden sm:block"
        style={{
          background: [
            "linear-gradient(90deg, rgba(9, 9, 11, 0.90) 0%, rgba(9, 9, 11, 0.74) 44%, rgba(9, 9, 11, 0.34) 100%)",
            "linear-gradient(180deg, rgba(9, 9, 11, 0.45) 0%, rgba(9, 9, 11, 0.12) 48%, rgba(9, 9, 11, 0.96) 100%)",
          ].join(", "),
        }}
      />
    </div>
  );
}
