import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import type { PaginatedJobs } from "@/features/jobs/types";

type JobPaginationProps = {
  data: PaginatedJobs;
  getPageHref: (page: number) => string;
};

export function JobPagination({ data, getPageHref }: JobPaginationProps) {
  const { page, pages, limit, total, items } = data;
  const start = (page - 1) * limit + 1;
  const end = start + items.length - 1;

  return (
    <nav
      aria-label="Paginação"
      className="flex h-14 shrink-0 items-center gap-2 border-t px-5"
    >
      <p className="flex-1 text-[0.8125rem] text-muted-foreground">
        {formatNumber(start)}–{formatNumber(end)} de {formatNumber(total)} vagas
      </p>
      <PageButton
        label="Página anterior"
        href={page > 1 ? getPageHref(page - 1) : null}
      >
        <ChevronLeft />
      </PageButton>
      <p className="text-[0.8125rem] whitespace-nowrap tabular-nums">
        <span className="sr-only">
          Página {formatNumber(page)} de {formatNumber(pages)}
        </span>
        <span aria-hidden>
          {formatNumber(page)} / {formatNumber(pages)}
        </span>
      </p>
      <PageButton
        label="Próxima página"
        href={page < pages ? getPageHref(page + 1) : null}
      >
        <ChevronRight />
      </PageButton>
    </nav>
  );
}

type PageButtonProps = {
  label: string;
  href: string | null;
  children: ReactNode;
};

function PageButton({ label, href, children }: PageButtonProps) {
  if (href === null) {
    return (
      <Button variant="outline" size="icon" aria-label={label} disabled>
        {children}
      </Button>
    );
  }

  return (
    <Button variant="outline" size="icon" asChild>
      <Link to={href} aria-label={label}>
        {children}
      </Link>
    </Button>
  );
}

function formatNumber(value: number) {
  return value.toLocaleString("pt-BR");
}
