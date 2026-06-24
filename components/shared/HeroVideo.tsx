"use client";

import { useRef } from "react";

/**
 * Full-screen entry video that plays once and freezes on its last frame.
 * We pause on `onEnded` so the final frame stays as a still backdrop.
 */
export default function HeroVideo({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  return (
    <video
      ref={ref}
      className="absolute inset-0 h-full w-full scale-105 object-cover"
      style={{ filter: "blur(2.5px) saturate(1.12) brightness(1.02)" }}
      autoPlay
      muted
      playsInline
      onEnded={() => ref.current?.pause()}
    >
      <source src={src} type="video/mp4" />
    </video>
  );
}
