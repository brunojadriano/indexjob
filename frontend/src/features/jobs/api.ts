import type { PaginatedJobs } from "@/features/jobs/types";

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
