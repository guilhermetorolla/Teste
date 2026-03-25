import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import type { CultureContent } from "@/data/cultureTypes";

interface Props {
  open: boolean;
  onClose: () => void;
  initial?: CultureContent | null;
  onSave: (data: Omit<CultureContent, "id">) => void;
}

export function EditContentDialog({ open, onClose, initial, onSave }: Props) {
  const [title, setTitle] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [category, setCategory] = useState("");
  const [fullText, setFullText] = useState("");

  useEffect(() => {
    if (open) {
      setTitle(initial?.title ?? "");
      setShortDescription(initial?.shortDescription ?? "");
      setCategory(initial?.category ?? "");
      setFullText(initial?.fullText ?? "");
    }
  }, [open, initial]);

  const handleSave = () => {
    onSave({ title: title.trim(), shortDescription: shortDescription.trim(), category: category.trim(), fullText: fullText.trim() });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{initial ? "Editar Conteúdo" : "Adicionar Conteúdo"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Título</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título do conteúdo" />
          </div>
          <div className="space-y-2">
            <Label>Descrição curta</Label>
            <Input value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} placeholder="Resumo breve" />
          </div>
          <div className="space-y-2">
            <Label>Categoria</Label>
            <Input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Ex: Institucional" />
          </div>
          <div className="space-y-2">
            <Label>Texto complementar (opcional)</Label>
            <Textarea value={fullText} onChange={(e) => setFullText(e.target.value)} placeholder="Texto completo..." rows={4} />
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
