import { useState } from "react";
import { Bookmark, ChevronLeft } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { LogoMark } from "@/components/logo-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { ApplicationsMenu } from "@/features/applications/components/applications-menu";
import { JobDetail } from "@/features/jobs/components/job-detail";
import { JobList, JobListSkeleton } from "@/features/jobs/components/job-list";
import { JobPagination } from "@/features/jobs/components/job-pagination";
import { JobSearch } from "@/features/jobs/components/job-search";
import { useJob } from "@/features/jobs/hooks/use-job";
import { useJobs } from "@/features/jobs/hooks/use-jobs";
import type { JobFilters } from "@/features/jobs/types";
import { SyncButton } from "@/features/providers/components/sync-button";
import { useSyncProviders } from "@/features/providers/hooks/use-sync-providers";
import { cn } from "@/lib/utils";

function parsePositiveInt(value: string | null) {
  return value && /^[1-9]\d{0,8}$/.test(value) ? Number(value) : null;
}

type View = JobFilters & { page?: number; jobId?: number };

function buildHref({ page = 1, jobId, saved, query, searchIn }: View) {
  const params = new URLSearchParams();
  if (saved) params.set("saved", "1");
  if (query) params.set("q", query);
  if (searchIn === "description") params.set("in", searchIn);
  if (page > 1) params.set("page", String(page));
  if (jobId) params.set("job", String(jobId));
  return `/?${params}`;
}

export function JobsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const page = parsePositiveInt(searchParams.get("page")) ?? 1;
  const selectedId = parsePositiveInt(searchParams.get("job"));

  const filters: JobFilters = {
    saved: searchParams.get("saved") === "1",
    query: (searchParams.get("q") ?? "").slice(0, 100),
    searchIn:
      searchParams.get("in") === "description" ? "description" : "title",
  };
  const { saved, query, searchIn } = filters;
  const hasQuery = query.trim() !== "";

  // A new key drops text typed in the search but not applied yet.
  const [searchKey, setSearchKey] = useState(0);

  const jobs = useJobs(page, filters);
  const sync = useSyncProviders();

  const { data } = jobs;
  const listedJob = data?.items.find((job) => job.id === selectedId);
  const job = useJob(selectedId, listedJob);
  const selectedJob = job.data ?? listedJob;
  const isIndexEmpty =
    !saved && !hasQuery && !jobs.isPlaceholderData && data?.total === 0;

  function changeFilters(changes: Partial<JobFilters>) {
    // Typing would otherwise leave one history entry for each search.
    navigate(buildHref({ ...filters, ...changes, jobId: selectedJob?.id }), {
      replace: true,
    });
  }

  return (
    <div className="flex h-dvh flex-col">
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
            onClick={() => setSearchKey((key) => key + 1)}
          >
            <LogoMark className="size-4 shrink-0" />
            IndexJob
          </Link>
        </h1>
        {selectedJob && (
          <div className="flex-1 lg:hidden">
            <Button variant="ghost" size="lg" className="-ml-2.5" asChild>
              <Link to={buildHref({ ...filters, page })}>
                <ChevronLeft data-icon="inline-start" />
                Vagas
              </Link>
            </Button>
          </div>
        )}
        <p role="status" className="text-[0.8125rem] text-success">
          {sync.isSuccess && (
            <>
              <span className="max-sm:hidden">Sincronização concluída</span>
              <span className="sm:hidden">Concluída</span>
            </>
          )}
        </p>
        {!isIndexEmpty && (
          <Button
            variant={saved ? "secondary" : "ghost"}
            className={cn(selectedJob && "max-lg:hidden")}
            asChild
          >
            <Link
              to={buildHref({
                ...filters,
                saved: !saved,
                jobId: selectedJob?.id,
              })}
              aria-current={saved ? "true" : undefined}
            >
              <Bookmark
                data-icon="inline-start"
                className={cn(saved && "fill-current")}
              />
              <span className="max-sm:sr-only">Salvas</span>
            </Link>
          </Button>
        )}
        {!isIndexEmpty && (
          <ApplicationsMenu className={cn(selectedJob && "max-lg:hidden")} />
        )}
        {!isIndexEmpty && (
          <SyncButton
            compact
            variant="outline"
            className={cn(selectedJob && "max-lg:hidden")}
            isPending={sync.isPending}
            onClick={() => sync.mutate()}
          />
        )}
        <ThemeToggle />
      </header>

      {sync.isError && (
        <div className="border-b px-5 py-3">
          <Alert variant="destructive">
            <AlertTitle>Falha ao sincronizar</AlertTitle>
            <AlertDescription>
              {data &&
                !isIndexEmpty &&
                "As vagas já salvas continuam disponíveis. "}
              Tente sincronizar novamente.
            </AlertDescription>
          </Alert>
        </div>
      )}

      {isIndexEmpty ? (
        <main className="flex flex-1">
          <Empty>
            <EmptyHeader>
              <EmptyMedia>
                <LogoMark className="size-32 opacity-10" />
              </EmptyMedia>
              <EmptyTitle className="text-xl font-semibold">
                Nenhuma vaga no índice
              </EmptyTitle>
              <EmptyDescription className="text-[0.9375rem]">
                Sincronize para baixar as vagas abertas. Elas ficam salvas na
                sua máquina.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <SyncButton
                isPending={sync.isPending}
                onClick={() => sync.mutate()}
              />
            </EmptyContent>
          </Empty>
        </main>
      ) : (
        <main className="relative flex min-h-0 flex-1">
          {/* On small screens the detail covers the list, which stays laid out
              underneath to keep its scroll position. */}
          <section
            aria-label="Lista de vagas"
            className={cn(
              "flex w-full flex-col lg:w-105 lg:shrink-0 lg:border-r",
              selectedJob && "max-lg:invisible",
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
                "min-h-0 flex-1 overflow-y-auto transition-opacity",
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
                <JobList
                  jobs={data.items}
                  selectedId={selectedId}
                  getJobHref={(id) =>
                    buildHref({ ...filters, page: data.page, jobId: id })
                  }
                />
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
                    <Link
                      to={buildHref({ ...filters, jobId: selectedJob?.id })}
                    >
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
                  buildHref({
                    ...filters,
                    page: target,
                    jobId: selectedJob?.id,
                  })
                }
              />
            )}
          </section>

          <section
            aria-label="Detalhes da vaga"
            className={cn(
              "min-w-0 flex-1 bg-background max-lg:absolute max-lg:inset-0",
              !selectedJob && "max-lg:hidden",
            )}
          >
            {selectedJob ? (
              <JobDetail
                key={selectedJob.id}
                job={selectedJob}
                backHref={buildHref({ ...filters, page })}
              />
            ) : (
              data &&
              data.items.length > 0 &&
              !job.isLoading && (
                <div className="flex h-full flex-col items-center justify-center gap-6 text-sm">
                  {/* Opacity instead of a translucent color, which would show
                      where the strokes overlap. */}
                  <LogoMark className="size-32 opacity-10" />
                  <p className="text-muted-foreground">
                    {job.isError
                      ? "Não foi possível carregar a vaga"
                      : "Selecione uma vaga para ler a descrição"}
                  </p>
                </div>
              )
            )}
          </section>
        </main>
      )}
    </div>
  );
}
