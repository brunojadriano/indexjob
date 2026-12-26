import { ArrowUpRight, Briefcase, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { APPLICATION_SITES } from "@/features/applications/application-sites";

export function ApplicationsMenu({ className }: { className?: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className={className}>
          <Briefcase data-icon="inline-start" />
          <span className="max-md:sr-only">Candidaturas</span>
          <ChevronDown
            data-icon="inline-end"
            className="text-muted-foreground max-md:hidden"
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Minhas candidaturas</DropdownMenuLabel>
          {APPLICATION_SITES.map((site) => (
            <DropdownMenuItem
              key={site.name}
              className="h-9 gap-2.5 px-2 max-sm:h-11"
              asChild
            >
              <a href={site.url} target="_blank" rel="noreferrer">
                <img
                  src={site.logo}
                  alt=""
                  className="size-5 rounded-[5px] border"
                />
                <span className="flex-1">{site.name}</span>
                <span className="sr-only">(abre em nova guia)</span>
                <ArrowUpRight className="text-muted-foreground" />
              </a>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
