import type { Job, PaginatedJobs } from "@/features/jobs/types";

export async function fetchJobs(
  page: number,
  limit: number,
  saved: boolean,
  signal: AbortSignal,
): Promise<PaginatedJobs> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    saved: String(saved),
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
