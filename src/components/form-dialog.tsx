"use client";

import { useState, type FormEvent, type ReactElement, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

interface FormDialogProps {
  gatilho: ReactElement;
  titulo: string;
  descricao?: string;
  onSubmit: (dados: FormData) => Promise<void>;
  children: ReactNode;
  aberto?: boolean;
  onAbertoChange?: (aberto: boolean) => void;
}

// Modal genérico de formulário: abre pelo `gatilho`, envia o FormData para
// `onSubmit`, mostra erros da API e fecha sozinho em caso de sucesso.
export function FormDialog({
  gatilho,
  titulo,
  descricao,
  onSubmit,
  children,
  aberto,
  onAbertoChange,
}: FormDialogProps) {
  const [abertoInterno, setAbertoInterno] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const estaAberto = aberto ?? abertoInterno;

  function alterarAberto(novoValor: boolean) {
    if (aberto === undefined) setAbertoInterno(novoValor);
    onAbertoChange?.(novoValor);
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setEnviando(true);
    setErro(null);
    try {
      await onSubmit(new FormData(evento.currentTarget));
      alterarAberto(false);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Dialog
      open={estaAberto}
      onOpenChange={(abrir) => {
        alterarAberto(abrir);
        setErro(null);
      }}
    >
      <DialogTrigger render={gatilho} />
      <DialogContent className="flex max-h-[90vh] flex-col overflow-hidden sm:max-w-lg">
        <form onSubmit={enviar} className="flex min-h-0 flex-1 flex-col gap-4">
          <DialogHeader className="shrink-0">
            <DialogTitle>{titulo}</DialogTitle>
            {descricao && <DialogDescription>{descricao}</DialogDescription>}
          </DialogHeader>

          <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto p-0.5">{children}</div>

          {erro && <p className="shrink-0 text-sm text-destructive">{erro}</p>}

          <DialogFooter className="shrink-0">
            <DialogClose render={<Button type="button" variant="outline" />}>Cancelar</DialogClose>
            <Button type="submit" disabled={enviando}>
              {enviando && <Loader2 className="animate-spin" />}
              Salvar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Rótulo + campo, para manter os formulários enxutos.
export function Campo({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

