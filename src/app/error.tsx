"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

type GlobalErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // reset() alone re-renders with the same failed server data
  const handleRetry = () => {
    startTransition(() => {
      router.refresh();
      reset();
    });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-semibold">Algo salió mal :(</h1>
      <p className="text-sm text-muted-foreground max-w-md">
        Ocurrió un error al procesar tu solicitud. Vuelve a intentarlo en unos
        momentos.
      </p>
      {error.digest && (
        <p className="text-xs text-muted-foreground">Código: {error.digest}</p>
      )}
      <Button onClick={handleRetry} disabled={isPending}>
        Reintentar
      </Button>
    </div>
  );
}
