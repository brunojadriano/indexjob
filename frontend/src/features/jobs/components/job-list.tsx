import { Bookmark } from "lucide-react";
import { Link } from "react-router";
import { Skeleton } from "@/components/ui/skeleton";
import { parseTitle } from "@/features/jobs/job-content";
import type { Job } from "@/features/jobs/types";

type JobListProps = {
  jobs: Job[];
  selectedId: number | null;
  getJobHref: (id: number) => string;
};

export function JobList({ jobs, selectedId, getJobHref }: JobListProps) {
  return (
    <ul>
      {jobs.map((job) => {
        const { role, meta } = parseTitle(job.title);

        return (
          <li key={job.id} className="border-b">
            <Link
              to={getJobHref(job.id)}
              aria-current={job.id === selectedId ? "true" : undefined}
              className="group flex flex-col gap-1 px-5 py-3 text-sm outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset aria-[current=true]:bg-muted"
            >
              <span className="flex items-start justify-between gap-2">
                <span className="font-medium wrap-anywhere group-aria-[current=true]:font-semibold">
                  {role}
                </span>
                {job.saved && (
                  <>
                    <Bookmark
                      aria-hidden
                      className="mt-0.75 size-3.5 shrink-0 fill-current"
                    />
                    <span className="sr-only">Salva</span>
                  </>
                )}
              </span>
              {meta && (
                <span className="text-[0.8125rem] wrap-anywhere text-muted-foreground group-aria-[current=true]:text-foreground">
                  {meta}
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function JobListSkeleton() {
  return (
    <div role="status" aria-label="Carregando vagas">
      {Array.from({ length: 10 }, (_, index) => (
        <div key={index} className="flex flex-col gap-3 border-b px-5 py-4">
          <Skeleton className="h-3.5 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}
