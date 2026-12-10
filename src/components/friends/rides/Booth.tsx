import type { ReactNode } from "react";

const SCALLOPS = 8;

/**
 * A midway game booth: striped awning, a lit header, a counter. The game's
 * own props go in `children`, drawn between the back wall and the counter.
 */
export function Booth({ label, children, front }: { label: string; children?: ReactNode; front?: ReactNode }) {
  const w = 320 / SCALLOPS;
  return (
    <>
      <rect x="44" y="96" width="312" height="204" className="fr-booth__wall" />
      <rect x="36" y="96" width="14" height="204" className="fr-art__red" />
      <rect x="350" y="96" width="14" height="204" className="fr-art__red" />
      {children}
      {/* Awning */}
      {Array.from({ length: SCALLOPS }, (_, i) => (
        <path key={i} d={`M ${40 + i * w} 70 L ${40 + (i + 1) * w} 70 L ${40 + (i + 1) * w} 104 Q ${40 + (i + 0.5) * w} 122 ${40 + i * w} 104 Z`} className={i % 2 ? "fr-art__cream" : "fr-art__red"} />
      ))}
      <rect x="54" y="26" width="292" height="44" rx="8" className="fr-art__plum" />
      {Array.from({ length: 15 }, (_, i) => (
        <circle key={i} className="fr-art__bulb" cx={66 + i * 19.1} cy="33" r="2.6" />
      ))}
      <text x="200" y="62" textAnchor="middle" className="fr-booth__label">
        {label}
      </text>
      {front}
      {/* Counter */}
      <rect x="30" y="248" width="340" height="16" rx="4" className="fr-art__cream" />
      <rect x="40" y="264" width="320" height="36" className="fr-booth__front" />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={48 + i * 40} y="270" width="24" height="24" rx="3" className={i % 2 ? "fr-art__teal" : "fr-art__red"} opacity="0.85" />
      ))}
    </>
  );
}
