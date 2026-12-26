import { LogoMark } from "@/components/logo-mark";

export function NoJobSelected({ isError }: { isError: boolean }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 text-sm">
      {/* Opacity instead of a translucent color, which would show
          where the strokes overlap. */}
      <LogoMark className="size-32 opacity-10" />
      <p className="text-muted-foreground">
        {isError
          ? "Não foi possível carregar a vaga"
          : "Selecione uma vaga para ler a descrição"}
      </p>
    </div>
  );
}
