import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { AUTHOR } from "@/features/author/author";
import { cn } from "@/lib/utils";

export function AuthorCredit({ className }: { className?: string }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={cn("font-normal text-muted-foreground", className)}
        >
          Desenvolvido por {AUTHOR.name}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="end"
        aria-label={`Contato de ${AUTHOR.name}`}
        className="w-60 gap-0 p-1"
      >
        <p className="px-2 py-1.5 text-xs text-muted-foreground">
          {AUTHOR.name}
        </p>
        {AUTHOR.links.map((link) => (
          <a
            key={link.name}
            href={link.url}
            target="_blank"
            rel="noreferrer"
            className="flex h-9 items-center justify-between rounded-md px-2 outline-none hover:bg-accent focus-visible:bg-accent max-sm:h-11"
          >
            {link.name}
            <span className="sr-only">(abre em nova guia)</span>
            <ArrowUpRight className="size-4 text-muted-foreground" />
          </a>
        ))}
      </PopoverContent>
    </Popover>
  );
}
