import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { UserPlus, Send } from "lucide-react";
import { ManualEmployeeForm } from "./ManualEmployeeForm";
import { ShareFormDialog } from "./ShareFormDialog";
import type { Employee } from "@/data/types";

interface AddEmployeeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  departments: { id: string; name: string }[];
  onEmployeeCreated: (employee: Employee) => void;
}

type Step = "choose" | "manual" | "share";

export function AddEmployeeDialog({
  open,
  onOpenChange,
  departments,
  onEmployeeCreated,
}: AddEmployeeDialogProps) {
  const [step, setStep] = useState<Step>("choose");

  const handleClose = () => {
    onOpenChange(false);
    setTimeout(() => setStep("choose"), 200);
  };

  const handleEmployeeCreated = (employee: Employee) => {
    onEmployeeCreated(employee);
    handleClose();
  };

  return (
    <>
      <Dialog open={open && step !== "share"} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-md md:max-w-lg">
          {step === "choose" && (
            <>
              <DialogHeader>
                <DialogTitle>Adicionar colaborador</DialogTitle>
                <DialogDescription>
                  Escolha como deseja adicionar um novo colaborador à equipe.
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                <button
                  onClick={() => setStep("manual")}
                  className="group flex flex-col items-center gap-3 p-6 rounded-xl border border-border bg-card hover:border-primary/40 hover:shadow-md transition-all text-center"
                >
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <UserPlus className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-foreground">Cadastro manual</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Preencha os dados do colaborador agora
                    </p>
                  </div>
                </button>
                <button
                  onClick={() => {
                    setStep("share");
                  }}
                  className="group flex flex-col items-center gap-3 p-6 rounded-xl border border-border bg-card hover:border-accent/40 hover:shadow-md transition-all text-center"
                >
                  <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center group-hover:bg-accent/20 transition-colors">
                    <Send className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-foreground">Enviar formulário</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Compartilhe um link para o colaborador preencher
                    </p>
                  </div>
                </button>
              </div>
            </>
          )}
          {step === "manual" && (
            <>
              <DialogHeader>
                <DialogTitle>Cadastro manual</DialogTitle>
                <DialogDescription>
                  Preencha as informações do novo colaborador.
                </DialogDescription>
              </DialogHeader>
              <ManualEmployeeForm
                departments={departments}
                onSubmit={handleEmployeeCreated}
                onCancel={handleClose}
              />
            </>
          )}
        </DialogContent>
      </Dialog>

      {step === "share" && (
        <ShareFormDialog
          open={true}
          onOpenChange={(v) => {
            if (!v) handleClose();
          }}
        />
      )}
    </>
  );
}
