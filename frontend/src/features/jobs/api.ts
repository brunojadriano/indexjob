import type { Job, JobFilters, PaginatedJobs } from "@/features/jobs/types";

type FetchJobsParams = JobFilters & { page: number; limit: number };

export async function fetchJobs(
  { page, limit, saved, query, searchIn }: FetchJobsParams,
  signal: AbortSignal,
): Promise<PaginatedJobs> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    saved: String(saved),
    q: query,
    search_in: searchIn,
  });
  const response = await fetch(`/api/jobs?${params}`, { signal });

  if (!response.ok) {
    throw new Error(`Failed to fetch jobs: ${response.status}`);
  }

  return response.json();
}

export async function fetchJob(
  id: number,
  signal: AbortSignal,
): Promise<Job | null> {
  const response = await fetch(`/api/jobs/${id}`, { signal });

  if (response.status === 404) return null;

  if (!response.ok) {
    throw new Error(`Failed to fetch job: ${response.status}`);
  }

  return response.json();
}

export async function setJobSaved(id: number, saved: boolean): Promise<void> {
  const response = await fetch(`/api/jobs/${id}/saved`, {
    method: saved ? "PUT" : "DELETE",
  });

  if (!response.ok) {
    throw new Error(`Failed to update saved job: ${response.status}`);
  }
}
