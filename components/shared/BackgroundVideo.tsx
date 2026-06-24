"use client";

import { useEffect, useRef, useState } from "react";

type BackgroundVideoProps = {
  /** Path under /public, e.g. /videos/bg-loop.mp4 */
  src: string;
  /** Optional poster image shown before the video loads */
  poster?: string;
  /** Blur amount in px applied to the video (hides low quality) */
  blur?: number;
};

const SAFETY_MS = 2500;

/**
 * Fixed, full-screen, muted, looping background video. Fades in once ready —
 * robustly: it also handles the case where the video was already buffered
 * before the listeners attached, and never stays blank thanks to a fallback.
 */
export default function BackgroundVideo({
  src,
  poster,
  blur = 0,
}: BackgroundVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    const markReady = () => setReady(true);

    // Already buffered before we attached? Show it now.
    if (video.readyState >= 2) markReady();

    video.addEventListener("loadeddata", markReady);
    video.addEventListener("canplay", markReady);

    // Nudge playback (muted autoplay is allowed).
    const playing = video.play();
    if (playing && typeof playing.catch === "function") playing.catch(() => {});

    // Safety net: never leave the page blank even if events never fire.
    const timer = window.setTimeout(markReady, SAFETY_MS);

    return () => {
      video.removeEventListener("loadeddata", markReady);
      video.removeEventListener("canplay", markReady);
      window.clearTimeout(timer);
    };
  }, [src]);

  return (
    <>
      <video
        ref={ref}
        className="bg-video scale-105"
        style={{
          filter: blur ? `blur(${blur}px)` : undefined,
          opacity: ready ? 1 : 0,
          transition: "opacity 0.7s ease",
          willChange: "opacity",
        }}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster={poster}
      >
        <source src={src} type="video/mp4" />
      </video>
      <div className="bg-veil" />
    </>
  );
}
