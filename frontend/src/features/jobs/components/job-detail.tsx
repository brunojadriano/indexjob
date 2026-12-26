import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { JobDescription } from "@/features/jobs/components/job-description";
import {
  getVisibleDescription,
  isGitHubIssue,
  parseExternalUrl,
  parseTitle,
} from "@/features/jobs/job-content";
import type { Job } from "@/features/jobs/types";

export function JobDetail({ job }: { job: Job }) {
  const { role, meta } = parseTitle(job.title);
  const description = getVisibleDescription(job);
  const url = parseExternalUrl(job.url);

  return (
    <article className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-6 lg:px-16 lg:py-10">
        <div className="max-w-170">
          <h2 className="text-[1.375rem] leading-7 font-semibold tracking-tight wrap-anywhere lg:text-2xl lg:leading-8">
            {role}
          </h2>
          {meta && (
            <p className="mt-2 text-[0.9375rem] leading-6 wrap-anywhere text-muted-foreground">
              {meta}
            </p>
          )}
          {url && (
            <div className="mt-2 flex items-center gap-3 lg:mt-5">
              <ApplyLink url={url} className="max-lg:hidden" />
              <span className="text-[0.8125rem] text-muted-foreground">
                {url.hostname.replace(/^www\./, "")}
              </span>
            </div>
          )}
          <hr className="my-6 lg:my-7" />
          {description ? (
            <JobDescription markdown={description} />
          ) : (
            <p className="text-muted-foreground">Descrição não informada</p>
          )}
        </div>
      </div>
      {url && (
        <div className="border-t px-5 py-4 lg:hidden">
          <ApplyLink url={url} className="h-11 w-full" />
        </div>
      )}
    </article>
  );
}

function ApplyLink({ url, className }: { url: URL; className?: string }) {
  return (
    <Button asChild className={className}>
      <a href={url.href} target="_blank" rel="noreferrer">
        {isGitHubIssue(url) ? "Ver publicação" : "Candidatar-se"}
        <ArrowUpRight data-icon="inline-end" />
      </a>
    </Button>
  );
}
