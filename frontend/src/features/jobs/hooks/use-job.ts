import { skipToken, useQuery } from "@tanstack/react-query";
import { fetchJob } from "@/features/jobs/api";
import type { Job } from "@/features/jobs/types";

/** Shows the copy from the list right away while the job itself loads. */
export function useJob(id: number | null, listedJob: Job | undefined) {
  return useQuery({
    queryKey: ["jobs", "detail", id],
    queryFn: id === null ? skipToken : ({ signal }) => fetchJob(id, signal),
    placeholderData: listedJob,
  });
}
