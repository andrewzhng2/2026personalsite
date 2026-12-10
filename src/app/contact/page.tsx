import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { PILLARS } from "@/data/pillars";

export const metadata: Metadata = { title: "Contact — AZ" };

const LINKS = [
  { label: "Email", value: "andrew.zhng2@gmail.com", href: "mailto:andrew.zhng2@gmail.com" },
  { label: "LinkedIn", value: "Andrew Zhang", href: "https://www.linkedin.com/in/andrew-zhang2/" },
  { label: "Instagram", value: "@andrewzhng", href: "instagram.com/andrewzhng" },
];

export default function ContactPage() {
  return (
    <main className="contact">
      <div className="contact__spectrum" aria-hidden>
        {PILLARS.map((p) => (
          <span key={p.slug} style={{ "--c": p.color } as CSSProperties} />
        ))}
      </div>
      <h1 className="contact__title">
        Say
        <br />
        hello.
      </h1>
      <ul className="contact__links">
        {LINKS.map((l) => (
          <li key={l.label}>
            <span>{l.label}</span>
            <a href={l.href} className="roll" data-text={l.value}>
              <span>{l.value}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="contact__note">Full contact page coming next.</p>
    </main>
  );
}
