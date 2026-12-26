import { useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { syncProviders } from "@/features/providers/api";

const SUCCESS_VISIBLE_MS = 5000;

/** Success clears itself after a few seconds. Errors stay until the next sync. */
export function useSyncProviders() {
  const queryClient = useQueryClient();

  const sync = useMutation({
    mutationFn: syncProviders,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["jobs"] }),
  });
  const { isSuccess, reset } = sync;

  useEffect(() => {
    if (!isSuccess) return;

    const timeout = setTimeout(reset, SUCCESS_VISIBLE_MS);
    return () => clearTimeout(timeout);
  }, [isSuccess, reset]);

  return sync;
}
