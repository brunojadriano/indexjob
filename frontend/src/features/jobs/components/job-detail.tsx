import { ArrowLeft, ArrowUpRight, Bookmark } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { JobDescription } from "@/features/jobs/components/job-description";
import { useToggleSaved } from "@/features/jobs/hooks/use-toggle-saved";
import {
  formatMeta,
  getVisibleDescription,
  isGitHubIssue,
  parseExternalUrl,
} from "@/features/jobs/job-content";
import type { Job } from "@/features/jobs/types";
import { cn } from "@/lib/utils";

type JobDetailProps = {
  job: Job;
  backHref: string;
};

export function JobDetail({ job, backHref }: JobDetailProps) {
  const meta = formatMeta(job);
  const description = getVisibleDescription(job);
  const url = parseExternalUrl(job.url);
  const toggleSaved = useToggleSaved(job);

  const saveButton = (
    <SaveButton
      saved={job.saved}
      isPending={toggleSaved.isPending}
      onClick={() => toggleSaved.mutate()}
    />
  );
  const saveError = toggleSaved.isError && (
    <p role="alert" className="text-[0.8125rem] text-destructive">
      {job.saved ? "Não foi possível remover" : "Não foi possível salvar"}
    </p>
  );

  return (
    <article className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-6 lg:px-16 lg:pt-6 lg:pb-10">
        <div className="max-w-170">
          {/* Small screens go back from the header. */}
          <Button
            size="icon"
            className="mb-4 bg-foreground/80 text-background hover:bg-foreground/70 max-lg:hidden dark:bg-secondary dark:text-secondary-foreground dark:hover:bg-secondary/80"
            asChild
          >
            <Link to={backHref} aria-label="Fechar vaga" title="Fechar vaga">
              <ArrowLeft />
            </Link>
          </Button>
          <h2 className="text-[1.375rem] leading-7 font-semibold tracking-tight wrap-anywhere lg:text-2xl lg:leading-8">
            {job.title}
          </h2>
          {meta && (
            <p className="mt-2 text-[0.9375rem] leading-6 wrap-anywhere text-muted-foreground">
              {meta}
            </p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-3 lg:mt-5">
            <div className="flex gap-2 max-lg:hidden">
              {url && <ApplyLink url={url} />}
              {saveButton}
            </div>
            {url && (
              <span className="text-[0.8125rem] text-muted-foreground">
                {url.hostname.replace(/^www\./, "")}
              </span>
            )}
            <div className="max-lg:hidden">{saveError}</div>
          </div>
          <hr className="my-6 lg:my-7" />
          {description ? (
            <JobDescription markdown={description} />
          ) : (
            <p className="text-muted-foreground">Descrição não informada</p>
          )}
        </div>
      </div>
      <div className="flex flex-col gap-2 border-t px-5 py-4 lg:hidden">
        {saveError}
        <div className="flex gap-2 *:h-11 *:flex-1">
          {saveButton}
          {url && <ApplyLink url={url} />}
        </div>
      </div>
    </article>
  );
}

type SaveButtonProps = {
  saved: boolean;
  isPending: boolean;
  onClick: () => void;
};

function SaveButton({ saved, isPending, onClick }: SaveButtonProps) {
  return (
    <Button
      variant="outline"
      aria-label="Salvar vaga"
      aria-pressed={saved}
      disabled={isPending}
      onClick={onClick}
    >
      <Bookmark
        data-icon="inline-start"
        className={cn(saved && "fill-current")}
      />
      {saved ? "Salva" : "Salvar"}
    </Button>
  );
}

function ApplyLink({ url }: { url: URL }) {
  return (
    <Button asChild>
      <a href={url.href} target="_blank" rel="noreferrer">
        {isGitHubIssue(url) ? "Ver publicação" : "Candidatar-se"}
        <ArrowUpRight data-icon="inline-end" />
      </a>
    </Button>
  );
}
