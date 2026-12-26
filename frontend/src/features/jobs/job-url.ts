import type { JobFilters } from "@/features/jobs/types";

type JobsView = JobFilters & { page?: number; jobId?: number };

function parsePositiveInt(value: string | null) {
  return value && /^[1-9]\d{0,8}$/.test(value) ? Number(value) : null;
}

/** Reads the view from the URL, replacing invalid values with the defaults. */
export function parseJobsParams(params: URLSearchParams) {
  const filters: JobFilters = {
    saved: params.get("saved") === "1",
    query: (params.get("q") ?? "").slice(0, 100),
    searchIn: params.get("in") === "description" ? "description" : "title",
  };

  return {
    page: parsePositiveInt(params.get("page")) ?? 1,
    selectedId: parsePositiveInt(params.get("job")),
    filters,
  };
}

export function buildJobsHref({
  page = 1,
  jobId,
  saved,
  query,
  searchIn,
}: JobsView) {
  const params = new URLSearchParams();
  if (saved) params.set("saved", "1");
  if (query) params.set("q", query);
  if (searchIn === "description") params.set("in", searchIn);
  if (page > 1) params.set("page", String(page));
  if (jobId) params.set("job", String(jobId));
  return `/?${params}`;
}
