import type { Job } from "@/features/jobs/types";

const REPEATED_SECTIONS = [
  "Company",
  "Job title",
  "Eligible location",
  "Original posting and application",
];

export function formatMeta({ company, location }: Job) {
  return [company, location].filter(Boolean).join(" · ");
}

function normalize(text: string) {
  return text.replace(/\s+/g, " ").trim().toLowerCase();
}

/**
 * Drops the internal source key and the sections whose whole content is already
 * on screen, in the header or in the link. Returns null when nothing is left.
 */
export function getVisibleDescription(job: Job) {
  const alreadyShown = [
    `${job.title} — ${job.location ?? ""}`,
    job.company ?? "",
    job.url,
  ].map(normalize);

  const visible = (job.description ?? "")
    .split(/^(?=#{2,3} )/m)
    .filter((section) => {
      const heading = /^#{2,3} (.+)/.exec(section);
      if (!heading) return true;

      const name = heading[1].trim();
      if (name === "Source key") return false;
      if (!REPEATED_SECTIONS.includes(name)) return true;

      const content = normalize(section.slice(heading[0].length));
      return !alreadyShown.some((text) => text.includes(content));
    })
    .join("");

  const hasText = visible.replace(/<!--[\s\S]*?-->/g, "").trim() !== "";
  return hasText ? visible : null;
}

export function parseExternalUrl(value: string | undefined) {
  if (!value || !URL.canParse(value)) return null;

  const url = new URL(value);
  return ["http:", "https:"].includes(url.protocol) ? url : null;
}

export function isGitHubIssue(url: URL) {
  return url.hostname === "github.com" && /\/issues\/\d+/.test(url.pathname);
}
