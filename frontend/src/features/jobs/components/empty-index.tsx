import type { ReactNode } from "react";
import { LogoMark } from "@/components/logo-mark";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

/** First use, before any sync. Receives the action that fills the index. */
export function EmptyIndex({ children }: { children: ReactNode }) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia>
          <LogoMark className="size-32 opacity-10" />
        </EmptyMedia>
        <EmptyTitle className="text-xl font-semibold">
          Nenhuma vaga no índice
        </EmptyTitle>
        <EmptyDescription className="text-[0.9375rem]">
          Sincronize para baixar as vagas abertas. Elas ficam salvas na sua
          máquina.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>{children}</EmptyContent>
    </Empty>
  );
}
