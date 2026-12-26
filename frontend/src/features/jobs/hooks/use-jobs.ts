import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchJobs } from "@/features/jobs/api";

const PAGE_SIZE = 20;

export function useJobs(page: number) {
  return useQuery({
    queryKey: ["jobs", { page, limit: PAGE_SIZE }],
    queryFn: ({ signal }) => fetchJobs(page, PAGE_SIZE, signal),
    placeholderData: keepPreviousData,
  });
}
