import { useMutation, useQueryClient } from "@tanstack/react-query";
import { syncProviders } from "@/features/providers/api";

export function useSyncProviders() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: syncProviders,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["jobs"] }),
  });
}
