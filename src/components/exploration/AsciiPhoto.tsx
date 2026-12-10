"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { media } from "@/data/pillars";
import { cityPhoto } from "@/data/exploration";
import { Still } from "@/components/ui/Media";

/** Columns of characters across the photo. Rows follow from the photo's shape. */
const COLS = 36;
/** A monospace glyph is ~0.6em wide on a 1em line. */
const GLYPH = 0.6;
/** Dark to light. */
const RAMP = " .:-=+*#%@";

const cache = new Map<string, string>();

/** Turns a photo into ASCII art, cropped like `object-fit: cover` to `aspect` (w / h). */
function toAscii(img: HTMLImageElement, aspect: number) {
  const rows = Math.round((COLS / aspect) * GLYPH);
  const c = document.createElement("canvas");
  c.width = COLS;
  c.height = rows;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  // Each cell is a glyph (taller than wide), so sample a squashed version of the cover crop.
  const target = aspect;
  const src = img.naturalWidth / img.naturalHeight;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;
  if (src > target) sw = sh * target;
  else sh = sw / target;
  ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, 0, 0, COLS, rows);
  const { data } = ctx.getImageData(0, 0, COLS, rows);

  const lum: number[] = [];
  for (let i = 0; i < data.length; i += 4) lum.push(0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]);
  // Stretch contrast so dull photos still read.
  const sorted = [...lum].sort((a, b) => a - b);
  const lo = sorted[Math.floor(sorted.length * 0.03)];
  const hi = sorted[Math.floor(sorted.length * 0.97)];
  const span = Math.max(1, hi - lo);

  let out = "";
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < COLS; x++) {
      const v = Math.min(1, Math.max(0, (lum[y * COLS + x] - lo) / span));
      out += RAMP[Math.min(RAMP.length - 1, Math.floor(v * RAMP.length))];
    }
    out += "\n";
  }
  return out;
}

/** Stand-in pattern for a photo that hasn't been added yet. */
function fallback(aspect: number) {
  const rows = Math.round((COLS / aspect) * GLYPH);
  let out = "";
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < COLS; x++) {
      const v = (Math.sin(x * 0.45 + y * 0.2) + Math.cos(y * 0.5 - x * 0.12) + 2) / 4;
      out += RAMP[Math.floor(v * (RAMP.length - 1))];
    }
    out += "\n";
  }
  return out;
}

/**
 * A photo that starts as ASCII art. When `revealed` turns true the characters
 * dissolve and the real photo fades in underneath.
 */
export default function AsciiPhoto({
  file,
  revealed,
  aspect = 46 / 62,
  sizes = "160px",
  alt = "",
}: {
  file: string;
  revealed: boolean;
  aspect?: number;
  sizes?: string;
  alt?: string;
}) {
  const src = media("exploration", cityPhoto(file));
  const [text, setText] = useState(() => cache.get(src) ?? "");
  const pre = useRef<HTMLPreElement>(null);
  const photo = useRef<HTMLSpanElement>(null);
  const was = useRef<boolean | null>(null);

  // Build the ASCII once per photo (cached for every card that shows it).
  useEffect(() => {
    if (cache.has(src)) return;
    let live = true;
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      const t = toAscii(img, aspect);
      cache.set(src, t);
      if (live) setText(t);
    };
    img.onerror = () => {
      const t = fallback(aspect);
      cache.set(src, t);
      if (live) setText(t);
    };
    img.src = src;
    return () => {
      live = false;
    };
  }, [src, aspect]);

  // Dissolve: characters drop out at random while the photo comes up.
  useEffect(() => {
    const el = pre.current;
    const ph = photo.current;
    if (!el || !ph) return;
    // Only animate a real hidden → revealed change, never a first paint or a late-loading ASCII.
    const animate = was.current === false && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    was.current = revealed;

    if (!revealed) {
      gsap.killTweensOf([el, ph]);
      el.textContent = text;
      gsap.set(el, { opacity: 1 });
      gsap.set(ph, { opacity: 0, filter: "blur(6px)" });
      return;
    }
    if (!animate) {
      el.textContent = text;
      gsap.set(el, { opacity: 0 });
      gsap.set(ph, { opacity: 1, filter: "blur(0px)" });
      return;
    }
    const chars = text.split("");
    const cut = chars.map(() => Math.random());
    const st = { p: 0 };
    const tl = gsap.timeline();
    tl.to(st, {
      p: 1,
      duration: 0.9,
      ease: "power1.in",
      onUpdate: () => {
        el.textContent = chars.map((ch, i) => (ch === "\n" || cut[i] > st.p ? ch : " ")).join("");
      },
    })
      .to(ph, { opacity: 1, filter: "blur(0px)", duration: 1.1, ease: "power2.out" }, 0.15)
      .set(el, { opacity: 0 });
    return () => {
      tl.kill();
    };
  }, [revealed, text]);

  return (
    <span className="ascii" style={{ aspectRatio: `${aspect}` }}>
      <span ref={photo} className="ascii__photo">
        <Still slug="exploration" file={cityPhoto(file)} alt={alt} sizes={sizes} />
      </span>
      {/* Filled in from the effect, so the dissolve can rewrite it frame by frame. */}
      <pre ref={pre} className="ascii__text" aria-hidden style={{ fontSize: `calc(100cqw / ${COLS * GLYPH})` }} />
    </span>
  );
}
