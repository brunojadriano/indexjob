import type { Job } from "@/features/jobs/types";

// The provider writes titles as "[Company] Role — Location / Work arrangement".
const TITLE_PATTERN = /^\[(.+?)\]\s+(.+?)\s+—\s+(.+)$/;

const REPEATED_SECTIONS = [
  "Company",
  "Job title",
  "Eligible location",
  "Original posting and application",
];

export function parseTitle(title: string) {
  const match = TITLE_PATTERN.exec(title);

  if (!match) return { role: title, meta: null };

  const [, company, role, location] = match;
  return { role, meta: `${company} · ${location}` };
}

function normalize(text: string) {
  return text.replace(/\s+/g, " ").trim().toLowerCase();
}

/**
 * Drops the internal source key and the sections whose whole content is already
 * on screen, in the title or in the link. Returns null when nothing is left.
 */
export function getVisibleDescription(job: Job) {
  const alreadyShown = [job.title, job.url].map(normalize);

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
