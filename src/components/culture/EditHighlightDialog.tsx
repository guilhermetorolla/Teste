import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import type { CultureHighlight } from "@/data/cultureTypes";

interface Props {
  open: boolean;
  onClose: () => void;
  initial?: CultureHighlight | null;
  onSave: (data: Omit<CultureHighlight, "id">) => void;
}

export function EditHighlightDialog({ open, onClose, initial, onSave }: Props) {
  const [employeeName, setEmployeeName] = useState("");
  const [departmentName, setDepartmentName] = useState("");
  const [message, setMessage] = useState("");
  const [period, setPeriod] = useState("");

  useEffect(() => {
    if (open) {
      setEmployeeName(initial?.employeeName ?? "");
      setDepartmentName(initial?.departmentName ?? "");
      setMessage(initial?.message ?? "");
      setPeriod(initial?.period ?? "");
    }
  }, [open, initial]);

  const handleSave = () => {
    onSave({ employeeName: employeeName.trim(), departmentName: departmentName.trim(), message: message.trim(), period: period.trim() });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{initial ? "Editar Destaque" : "Adicionar Destaque"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Colaborador</Label>
            <Input value={employeeName} onChange={(e) => setEmployeeName(e.target.value)} placeholder="Nome do colaborador" />
          </div>
          <div className="space-y-2">
            <Label>Departamento</Label>
            <Input value={departmentName} onChange={(e) => setDepartmentName(e.target.value)} placeholder="Nome do departamento" />
          </div>
          <div className="space-y-2">
            <Label>Mensagem de reconhecimento</Label>
            <Textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Mensagem..." rows={3} />
          </div>
          <div className="space-y-2">
            <Label>Período de referência</Label>
            <Input value={period} onChange={(e) => setPeriod(e.target.value)} placeholder="Ex: Março 2026" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave} disabled={!employeeName.trim()}>Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
