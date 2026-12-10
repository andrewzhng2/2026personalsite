"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { media, type PillarSlug } from "@/data/pillars";

/**
 * Looping, muted clip. Nothing downloads until `play` is first true;
 * the poster still shows meanwhile.
 */
export function Loop({
  slug,
  play,
  className = "",
  file = "loop.mp4",
}: {
  slug: PillarSlug;
  play: boolean;
  className?: string;
  /** Clip in the pillar's media folder. */
  file?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [armed, setArmed] = useState(false);
  if (play && !armed) setArmed(true);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (play) v.play().catch(() => {});
    else v.pause();
  }, [play, armed]);

  return (
    <video
      ref={ref}
      className={`media media--video ${className}`}
      poster={media(slug, "poster.jpg")}
      src={armed ? media(slug, file) : undefined}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
    />
  );
}

/** A still from the pillar's media folder. Falls back to a colour block if missing. */
export function Still({
  slug,
  file,
  alt = "",
  sizes = "50vw",
  className = "",
  priority = false,
}: {
  slug: PillarSlug;
  file: string;
  alt?: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return <span className={`media media--missing ${className}`} aria-hidden />;
  return (
    <Image
      className={`media ${className}`}
      src={media(slug, file)}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      onError={() => setFailed(true)}
    />
  );
}
