import type { ComponentProps } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SyncButtonProps = Omit<ComponentProps<typeof Button>, "children"> & {
  isPending: boolean;
  /** Shows only the icon on small screens. */
  compact?: boolean;
};

export function SyncButton({ isPending, compact, ...props }: SyncButtonProps) {
  return (
    <Button disabled={isPending} {...props}>
      <RefreshCw
        data-icon="inline-start"
        className={cn(isPending && "motion-safe:animate-spin")}
      />
      <span className={cn(compact && "max-sm:sr-only")}>
        {isPending ? "Sincronizando…" : "Sincronizar"}
      </span>
    </Button>
  );
}
