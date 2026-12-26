import { useState } from "react";
import { useSearchParams } from "react-router";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ApplicationsMenu } from "@/features/applications/components/applications-menu";
import { AuthorCredit } from "@/features/author/components/author-credit";
import { EmptyIndex } from "@/features/jobs/components/empty-index";
import { JobDetail } from "@/features/jobs/components/job-detail";
import { JobListPanel } from "@/features/jobs/components/job-list-panel";
import { JobsHeader } from "@/features/jobs/components/jobs-header";
import { NoJobSelected } from "@/features/jobs/components/no-job-selected";
import { useJob } from "@/features/jobs/hooks/use-job";
import { useJobs } from "@/features/jobs/hooks/use-jobs";
import { buildJobsHref, parseJobsParams } from "@/features/jobs/job-url";
import { SyncButton } from "@/features/providers/components/sync-button";
import { useSyncProviders } from "@/features/providers/hooks/use-sync-providers";
import { cn } from "@/lib/utils";

export function JobsPage() {
  const [searchParams] = useSearchParams();
  const { page, selectedId, filters } = parseJobsParams(searchParams);

  // A new key drops text typed in the search but not applied yet.
  const [searchKey, setSearchKey] = useState(0);

  const jobs = useJobs(page, filters);
  const sync = useSyncProviders();

  const { data } = jobs;
  const listedJob = data?.items.find((job) => job.id === selectedId);
  const job = useJob(selectedId, listedJob);
  const selectedJob = job.data ?? listedJob;
  const isIndexEmpty =
    !filters.saved &&
    filters.query.trim() === "" &&
    !jobs.isPlaceholderData &&
    data?.total === 0;

  return (
    <div className="flex h-dvh flex-col">
      <JobsHeader
        filters={filters}
        page={page}
        selectedJob={selectedJob}
        isIndexEmpty={isIndexEmpty}
        isSynced={sync.isSuccess}
        onReset={() => setSearchKey((key) => key + 1)}
      >
        {!isIndexEmpty && (
          <>
            <ApplicationsMenu />
            <SyncButton
              compact
              variant="outline"
              isPending={sync.isPending}
              onClick={() => sync.mutate()}
            />
          </>
        )}
      </JobsHeader>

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
        <main className="relative flex flex-1">
          <EmptyIndex>
            <SyncButton
              isPending={sync.isPending}
              onClick={() => sync.mutate()}
            />
          </EmptyIndex>
          <AuthorCredit className="absolute right-4 bottom-3" />
        </main>
      ) : (
        <main className="relative flex min-h-0 flex-1">
          {/* On small screens the detail covers the list, which stays laid out
              underneath to keep its scroll position. */}
          <JobListPanel
            jobs={jobs}
            filters={filters}
            openJobId={selectedJob?.id}
            searchKey={searchKey}
            footer={<AuthorCredit />}
          />

          <section
            aria-label="Detalhes da vaga"
            className={cn(
              "min-w-0 flex-1 bg-background max-lg:absolute max-lg:inset-0 lg:relative",
              !selectedJob && "max-lg:hidden",
            )}
          >
            {selectedJob ? (
              <JobDetail
                key={selectedJob.id}
                job={selectedJob}
                backHref={buildJobsHref({ ...filters, page })}
              />
            ) : (
              data &&
              data.items.length > 0 &&
              !job.isLoading && <NoJobSelected isError={job.isError} />
            )}
            {!selectedJob && !job.isLoading && (
              <AuthorCredit className="absolute right-4 bottom-3" />
            )}
          </section>
        </main>
      )}
    </div>
  );
}
