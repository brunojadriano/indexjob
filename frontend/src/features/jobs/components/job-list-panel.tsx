import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { JobList, JobListSkeleton } from "@/features/jobs/components/job-list";
import { JobPagination } from "@/features/jobs/components/job-pagination";
import { JobSearch } from "@/features/jobs/components/job-search";
import type { useJobs } from "@/features/jobs/hooks/use-jobs";
import { buildJobsHref } from "@/features/jobs/job-url";
import type { JobFilters } from "@/features/jobs/types";
import { cn } from "@/lib/utils";

type JobListPanelProps = {
  jobs: ReturnType<typeof useJobs>;
  filters: JobFilters;
  openJobId: number | undefined;
  /** Changing it empties the search field. */
  searchKey: number;
  /** Ends the list on small screens, where there is no detail panel. */
  footer?: ReactNode;
};

export function JobListPanel({
  jobs,
  filters,
  openJobId,
  searchKey,
  footer,
}: JobListPanelProps) {
  const navigate = useNavigate();
  const { data } = jobs;
  const { saved, query, searchIn } = filters;
  const hasQuery = query.trim() !== "";

  function changeFilters(changes: Partial<JobFilters>) {
    // Typing would otherwise leave one history entry for each search.
    navigate(buildJobsHref({ ...filters, ...changes, jobId: openJobId }), {
      replace: true,
    });
  }

  return (
    <section
      aria-label="Lista de vagas"
      className={cn(
        "flex w-full flex-col lg:w-105 lg:shrink-0 lg:border-r",
        openJobId && "max-lg:invisible",
      )}
    >
      <JobSearch
        key={searchKey}
        query={query}
        searchIn={searchIn}
        onQueryChange={(value) => changeFilters({ query: value })}
        onSearchInChange={(value) => changeFilters({ searchIn: value })}
      />
      <div
        key={`${saved}-${query.trim()}-${searchIn}-${data?.page}`}
        aria-busy={jobs.isPlaceholderData}
        className={cn(
          // Positioned to keep screen reader texts inside the scroll area.
          "relative min-h-0 flex-1 overflow-y-auto transition-opacity",
          jobs.isPlaceholderData && "opacity-50",
        )}
      >
        {jobs.isPending && <JobListSkeleton />}
        {!data && jobs.isError && (
          <div className="p-5">
            <Alert variant="destructive">
              <AlertTitle>Falha ao carregar as vagas</AlertTitle>
              <AlertDescription>
                Confira se a API do IndexJob está em execução.
              </AlertDescription>
              <AlertAction>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={jobs.isFetching}
                  onClick={() => jobs.refetch()}
                >
                  Tentar
                </Button>
              </AlertAction>
            </Alert>
          </div>
        )}
        {data && data.items.length > 0 && (
          <>
            <JobList
              jobs={data.items}
              selectedId={openJobId}
              getJobHref={(id) =>
                buildJobsHref({ ...filters, page: data.page, jobId: id })
              }
            />
            <div className="flex justify-center py-3 lg:hidden">{footer}</div>
          </>
        )}
        {hasQuery && data?.total === 0 && (
          <div className="flex flex-col gap-1 p-5 text-sm">
            <p className="font-medium">Nenhuma vaga encontrada</p>
            <p className="text-muted-foreground">
              Tente outras palavras ou busque{" "}
              {searchIn === "title" ? "na descrição" : "no título"}.
            </p>
          </div>
        )}
        {saved && !hasQuery && data?.total === 0 && (
          <div className="flex flex-col gap-1 p-5 text-sm">
            <p className="font-medium">Nenhuma vaga salva</p>
            <p className="text-muted-foreground">
              Abra uma vaga e use “Salvar” para encontrá-la aqui.
            </p>
          </div>
        )}
        {data && data.total > 0 && data.items.length === 0 && (
          <div className="flex flex-col items-start gap-3 p-5 text-sm">
            <p>Esta página não existe.</p>
            <Button variant="outline" asChild>
              <Link to={buildJobsHref({ ...filters, jobId: openJobId })}>
                Ir para a primeira página
              </Link>
            </Button>
          </div>
        )}
      </div>
      {data && data.items.length > 0 && (
        <JobPagination
          data={data}
          getPageHref={(target) =>
            buildJobsHref({
              ...filters,
              page: target,
              jobId: openJobId,
            })
          }
        />
      )}
    </section>
  );
}
