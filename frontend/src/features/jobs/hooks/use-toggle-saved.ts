import { useMutation, useQueryClient } from "@tanstack/react-query";
import { setJobSaved } from "@/features/jobs/api";
import type { Job } from "@/features/jobs/types";

export function useToggleSaved(job: Job) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => setJobSaved(job.id, !job.saved),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["jobs"] }),
  });
}
