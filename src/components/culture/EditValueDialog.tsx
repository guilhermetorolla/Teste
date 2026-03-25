import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import type { CultureValueItem } from "@/data/cultureTypes";

interface Props {
  open: boolean;
  onClose: () => void;
  initial?: CultureValueItem | null;
  onSave: (data: { title: string; description: string; icon: string }) => void;
}

export function EditValueDialog({ open, onClose, initial, onSave }: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("");

  useEffect(() => {
    if (open) {
      setTitle(initial?.title ?? "");
      setDescription(initial?.description ?? "");
      setIcon(initial?.icon ?? "");
    }
  }, [open, initial]);

  const handleSave = () => {
    onSave({ title: title.trim(), description: description.trim(), icon: icon.trim() });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{initial ? "Editar Valor" : "Adicionar Valor"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Título</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Integridade" />
          </div>
          <div className="space-y-2">
            <Label>Descrição</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Descreva o valor..." rows={3} />
          </div>
          <div className="space-y-2">
            <Label>Ícone (emoji opcional)</Label>
            <Input value={icon} onChange={(e) => setIcon(e.target.value)} placeholder="Ex: ⭐" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave} disabled={!title.trim()}>Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
