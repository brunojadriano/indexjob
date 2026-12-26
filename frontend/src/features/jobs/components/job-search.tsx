import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import type { SearchIn } from "@/features/jobs/types";

const DEBOUNCE_MS = 300;

type JobSearchProps = {
  query: string;
  searchIn: SearchIn;
  onQueryChange: (query: string) => void;
  onSearchInChange: (searchIn: SearchIn) => void;
};

export function JobSearch({
  query,
  searchIn,
  onQueryChange,
  onSearchInChange,
}: JobSearchProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(query);
  const [sentQuery, setSentQuery] = useState(query);
  const [seenQuery, setSeenQuery] = useState(query);

  // Follows changes made outside the field, such as the browser back button,
  // without undoing what was typed while the last search was being applied.
  if (query !== seenQuery) {
    setSeenQuery(query);
    if (query !== sentQuery) {
      setSentQuery(query);
      setText(query);
    }
  }

  const applyText = useEffectEvent(() => {
    if (text === query) return;
    setSentQuery(text);
    onQueryChange(text);
  });

  useEffect(() => {
    const timeout = setTimeout(applyText, DEBOUNCE_MS);
    return () => clearTimeout(timeout);
  }, [text]);

  function clear() {
    setText("");
    setSentQuery("");
    onQueryChange("");
    inputRef.current?.focus();
  }

  return (
    <search className="flex h-14 shrink-0 items-center gap-2 border-b px-5">
      <div className="relative flex-1">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          ref={inputRef}
          value={text}
          maxLength={100}
          placeholder="Buscar vagas"
          aria-label="Buscar vagas"
          className="px-8"
          onChange={(event) => setText(event.target.value)}
        />
        {text && (
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Limpar busca"
            className="absolute top-1 right-1"
            onClick={clear}
          >
            <X />
          </Button>
        )}
      </div>
      <NativeSelect
        aria-label="Buscar em"
        value={searchIn}
        onChange={(event) => onSearchInChange(event.target.value as SearchIn)}
      >
        <NativeSelectOption value="title">Título</NativeSelectOption>
        <NativeSelectOption value="description">Descrição</NativeSelectOption>
      </NativeSelect>
    </search>
  );
}
