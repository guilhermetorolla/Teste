import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { PRIZE_CATEGORIES, type Prize } from "@/data/prizeTypes";
import { Gift } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
  initial?: Prize | null;
  onSave: (data: Omit<Prize, "id" | "order">) => void;
}

export function EditPrizeDialog({ open, onClose, initial, onSave }: Props) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [requiredCoins, setRequiredCoins] = useState(100);
  const [category, setCategory] = useState<string>("Outro");
  const [status, setStatus] = useState<"active" | "inactive">("active");
  const [imageUrl, setImageUrl] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (open) {
      setName(initial?.name ?? "");
      setDescription(initial?.description ?? "");
      setRequiredCoins(initial?.requiredCoins ?? 100);
      setCategory(initial?.category ?? "Outro");
      setStatus(initial?.status ?? "active");
      setImageUrl(initial?.imageUrl ?? "");
      setNote(initial?.note ?? "");
    }
  }, [open, initial]);

  const handleSave = () => {
    onSave({ name: name.trim(), description: description.trim(), requiredCoins, category, status, imageUrl: imageUrl.trim(), note: note.trim() });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Gift className="w-5 h-5 text-primary" />
            {initial ? "Editar Prêmio" : "Novo Prêmio"}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Nome do prêmio</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Day Off" maxLength={80} />
          </div>
          <div className="space-y-1.5">
            <Label>Descrição</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Descreva o prêmio..." rows={3} maxLength={300} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Coins necessárias</Label>
              <Input type="number" min={1} value={requiredCoins} onChange={(e) => setRequiredCoins(Math.max(1, parseInt(e.target.value) || 1))} />
            </div>
            <div className="space-y-1.5">
              <Label>Categoria</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PRIZE_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>URL da imagem (opcional)</Label>
            <Input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." />
          </div>
          <div className="space-y-1.5">
            <Label>Observação (opcional)</Label>
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="Observações internas..." maxLength={200} />
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border p-3">
            <Label className="text-sm">Prêmio ativo</Label>
            <Switch checked={status === "active"} onCheckedChange={(v) => setStatus(v ? "active" : "inactive")} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave} disabled={!name.trim() || requiredCoins < 1}>Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
