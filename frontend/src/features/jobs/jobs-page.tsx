import { Bookmark, ChevronLeft } from "lucide-react";
import { Link, useSearchParams } from "react-router";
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
  EmptyTitle,
} from "@/components/ui/empty";
import { JobDetail } from "@/features/jobs/components/job-detail";
import { JobList, JobListSkeleton } from "@/features/jobs/components/job-list";
import { JobPagination } from "@/features/jobs/components/job-pagination";
import { useJob } from "@/features/jobs/hooks/use-job";
import { useJobs } from "@/features/jobs/hooks/use-jobs";
import { SyncButton } from "@/features/providers/components/sync-button";
import { useSyncProviders } from "@/features/providers/hooks/use-sync-providers";
import { cn } from "@/lib/utils";

function parsePositiveInt(value: string | null) {
  return value && /^[1-9]\d{0,8}$/.test(value) ? Number(value) : null;
}

type View = { page?: number; jobId?: number; saved: boolean };

function buildHref({ page = 1, jobId, saved }: View) {
  const params = new URLSearchParams();
  if (saved) params.set("saved", "1");
  if (page > 1) params.set("page", String(page));
  if (jobId) params.set("job", String(jobId));
  return `/?${params}`;
}

export function JobsPage() {
  const [searchParams] = useSearchParams();
  const page = parsePositiveInt(searchParams.get("page")) ?? 1;
  const selectedId = parsePositiveInt(searchParams.get("job"));

  const saved = searchParams.get("saved") === "1";

  const jobs = useJobs(page, saved);
  const sync = useSyncProviders();

  const { data } = jobs;
  const listedJob = data?.items.find((job) => job.id === selectedId);
  const job = useJob(selectedId, listedJob);
  const selectedJob = job.data ?? listedJob;
  const isIndexEmpty = !saved && data?.total === 0;

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-5">
        <h1
          className={cn(
            "flex-1 font-semibold",
            selectedJob && "max-lg:sr-only",
          )}
        >
          IndexJob
        </h1>
        {selectedJob && (
          <div className="flex-1 lg:hidden">
            <Button variant="ghost" size="lg" className="-ml-2.5" asChild>
              <Link to={buildHref({ page, saved })}>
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
              to={buildHref({ saved: !saved, jobId: selectedJob?.id })}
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
            <div
              key={`${saved}-${data?.page}`}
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
                    buildHref({ page: data.page, jobId: id, saved })
                  }
                />
              )}
              {saved && data?.total === 0 && (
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
                    <Link to={buildHref({ jobId: selectedJob?.id, saved })}>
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
                  buildHref({ page: target, jobId: selectedJob?.id, saved })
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
              <JobDetail key={selectedJob.id} job={selectedJob} />
            ) : (
              data &&
              data.items.length > 0 &&
              !job.isLoading && (
                <p className="flex h-full items-center justify-center text-sm text-muted-foreground">
                  {job.isError
                    ? "Não foi possível carregar a vaga"
                    : "Selecione uma vaga para ler a descrição"}
                </p>
              )
            )}
          </section>
        </main>
      )}
    </div>
  );
}
