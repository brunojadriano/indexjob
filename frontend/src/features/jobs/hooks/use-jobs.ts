import { useQuery } from "@tanstack/react-query";
import { fetchJobs } from "@/features/jobs/api";
import type { JobFilters } from "@/features/jobs/types";

const PAGE_SIZE = 20;

export function useJobs(page: number, { saved, query, searchIn }: JobFilters) {
  const params = {
    page,
    limit: PAGE_SIZE,
    saved,
    query: query.trim(),
    searchIn,
  };

  return useQuery({
    queryKey: ["jobs", params] as const,
    queryFn: ({ signal }) => fetchJobs(params, signal),
    // Keeps the list visible between pages and searches, but not between all
    // and saved jobs.
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey[1].saved === saved ? previousData : undefined,
  });
}
