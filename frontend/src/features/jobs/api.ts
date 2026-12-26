import type { Job, PaginatedJobs } from "@/features/jobs/types";

export async function fetchJobs(
  page: number,
  limit: number,
  signal: AbortSignal,
): Promise<PaginatedJobs> {
  const response = await fetch(`/api/jobs?page=${page}&limit=${limit}`, {
    signal,
  });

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
