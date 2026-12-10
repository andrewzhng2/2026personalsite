"use client";

import type { Job } from "@/data/career";
import { Still } from "@/components/ui/Media";

/**
 * One role on the career tree. Closed: photo, title, company.
 * Open: grows in place to show a larger photo, dates, summary, bullets and tags.
 */
export default function JobCard({ job, open, onToggle }: { job: Job; open: boolean; onToggle: () => void }) {
  const head = job.lane === "head";
  const bodyId = `job-${job.id}`;
  const photo = `jobs/${job.id}.jpg`;

  return (
    <article className={`job job--${job.lane} ${open ? "is-open" : ""}`} data-job>
      <span className="job__fill" aria-hidden />
      <svg className="job__trace" aria-hidden>
        <rect className="job__outline" x="0" y="0" width="100%" height="100%" rx="10" />
      </svg>

      {head && <span className="job__tag">HEAD</span>}

      <button
        type="button"
        className="job__head"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={onToggle}
        data-cursor={open ? "Close" : "Open"}
      >
        <span className="job__thumb">
          <Still slug="career" file={photo} sizes="56px" />
        </span>
        <span className="job__meta">
          <span className="job__title">{job.title}</span>
          <span className="job__co">
            <i className="job__led" aria-hidden />
            {job.company}
          </span>
        </span>
        <span className="job__toggle" aria-hidden>
          {open ? "[−]" : "[+]"}
        </span>
      </button>

      <div className="job__body" id={bodyId} role="region" aria-label={`${job.title}, ${job.company}`} inert={!open}>
        <div className="job__inner">
          <div className="job__photo">
            <Still slug="career" file={photo} sizes="(max-width: 760px) 90vw, 420px" />
          </div>
          <p className="job__when">
            {job.dates} <span aria-hidden>·</span> {job.location}
          </p>
          <p className="job__summary">{job.summary}</p>
          {job.bullets.length > 0 && (
            <ul className="job__bullets">
              {job.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          )}
          {job.tags.length > 0 && (
            <ul className="job__tags" aria-label="Skills">
              {job.tags.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </article>
  );
}
