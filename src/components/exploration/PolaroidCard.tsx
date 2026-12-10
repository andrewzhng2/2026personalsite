"use client";

import type { ReactNode } from "react";
import type { City } from "@/data/exploration";
import AsciiPhoto from "./AsciiPhoto";

/**
 * An instax-style print: photo on top, a handwritten "City, Country" underneath.
 * The photo stays ASCII art until `revealed`.
 */
export default function PolaroidCard({
  city,
  revealed,
  sizes,
  className = "",
  children,
}: {
  city: City;
  revealed: boolean;
  sizes?: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <span className={`pc ${className}`}>
      <span className="pc__photo">
        <AsciiPhoto file={city.photos[0]} revealed={revealed} sizes={sizes} alt={`${city.city}, ${city.country}`} />
      </span>
      <span className="pc__caption">
        {city.city}, {city.country}
      </span>
      {children}
    </span>
  );
}
