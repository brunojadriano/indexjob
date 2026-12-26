import { useQuery } from "@tanstack/react-query";
import { fetchJobs } from "@/features/jobs/api";

const PAGE_SIZE = 20;

export function useJobs(page: number, saved: boolean) {
  return useQuery({
    queryKey: ["jobs", { page, limit: PAGE_SIZE, saved }] as const,
    queryFn: ({ signal }) => fetchJobs(page, PAGE_SIZE, saved, signal),
    // Keeps the list visible between pages, but not between all and saved jobs.
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey[1].saved === saved ? previousData : undefined,
  });
}
