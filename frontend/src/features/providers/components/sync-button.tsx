import type { ComponentProps } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SyncButtonProps = Omit<ComponentProps<typeof Button>, "children"> & {
  isPending: boolean;
};

export function SyncButton({ isPending, ...props }: SyncButtonProps) {
  return (
    <Button disabled={isPending} {...props}>
      <RefreshCw
        data-icon="inline-start"
        className={cn(isPending && "motion-safe:animate-spin")}
      />
      {isPending ? "Sincronizando…" : "Sincronizar"}
    </Button>
  );
}
