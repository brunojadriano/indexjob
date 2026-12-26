import type { ReactNode } from "react";
import { Bookmark, ChevronLeft } from "lucide-react";
import { Link } from "react-router";
import { LogoMark } from "@/components/logo-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { buildJobsHref } from "@/features/jobs/job-url";
import type { Job, JobFilters } from "@/features/jobs/types";
import { cn } from "@/lib/utils";

type JobsHeaderProps = {
  filters: JobFilters;
  page: number;
  selectedJob: Job | undefined;
  isIndexEmpty: boolean;
  isSynced: boolean;
  onReset: () => void;
  /** Actions from other features, which only the page can bring in. */
  children?: ReactNode;
};

export function JobsHeader({
  filters,
  page,
  selectedJob,
  isIndexEmpty,
  isSynced,
  onReset,
  children,
}: JobsHeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-1 border-b px-5 sm:gap-2">
      <h1
        className={cn(
          "flex flex-1 font-semibold",
          // Shows up when reached by keyboard, so focus is never invisible.
          selectedJob && "max-lg:not-focus-within:sr-only",
        )}
      >
        <Link
          to="/"
          title="Voltar ao início"
          className="flex items-center gap-1.5 rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          onClick={onReset}
        >
          <LogoMark className="size-4 shrink-0" />
          IndexJob
        </Link>
      </h1>
      {selectedJob && (
        <div className="flex-1 lg:hidden">
          <Button variant="ghost" size="lg" className="-ml-2.5" asChild>
            <Link to={buildJobsHref({ ...filters, page })}>
              <ChevronLeft data-icon="inline-start" />
              Vagas
            </Link>
          </Button>
        </div>
      )}
      <p role="status" className="text-[0.8125rem] text-success">
        {isSynced && (
          <>
            <span className="max-sm:hidden">Sincronização concluída</span>
            <span className="sm:hidden">Concluída</span>
          </>
        )}
      </p>
      {!isIndexEmpty && (
        <Button
          variant={filters.saved ? "secondary" : "ghost"}
          className={cn(selectedJob && "max-lg:hidden")}
          asChild
        >
          <Link
            to={buildJobsHref({
              ...filters,
              saved: !filters.saved,
              jobId: selectedJob?.id,
            })}
            aria-current={filters.saved ? "true" : undefined}
          >
            <Bookmark
              data-icon="inline-start"
              className={cn(filters.saved && "fill-current")}
            />
            <span className="max-sm:sr-only">Salvas</span>
          </Link>
        </Button>
      )}
      {/* No box of its own, so the actions are spaced like the other items. */}
      <div className={cn("contents", selectedJob && "max-lg:hidden")}>
        {children}
      </div>
      <ThemeToggle />
    </header>
  );
}
