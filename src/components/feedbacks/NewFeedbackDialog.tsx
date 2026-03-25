import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FEEDBACK_TYPES, type FeedbackType } from "@/data/feedbackTypes";
import { useCultureStore } from "@/hooks/useCultureStore";
import { Coins, Send, Heart } from "lucide-react";
import type { Employee } from "@/data/types";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employees: Employee[];
  currentUserId: string;
  onSubmit: (data: {
    toId: string; toName: string; toAvatar: string; toDepartment: string;
    type: FeedbackType; title: string; message: string; coins: number; visibility: "public" | "private";
    linkedValueId: string; linkedValueTitle: string;
  }) => void;
}

export function NewFeedbackDialog({ open, onOpenChange, employees, currentUserId, onSubmit }: Props) {
  const [toId, setToId] = useState("");
  const [type, setType] = useState<FeedbackType>("reconhecimento");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [coins, setCoins] = useState(5);
  const [visibility, setVisibility] = useState<"public" | "private">("public");
  const [linkedValueId, setLinkedValueId] = useState("");

  const { data: cultureData } = useCultureStore();
  const values = cultureData.values;

  const otherEmployees = employees.filter((e) => e.id !== currentUserId && e.status === "active");
  const selectedEmployee = employees.find((e) => e.id === toId);
  const selectedType = FEEDBACK_TYPES.find((t) => t.value === type);
  const selectedValue = values.find((v) => v.id === linkedValueId);

  const canSubmit = toId && title.trim() && message.trim() && coins > 0 && linkedValueId;

  function handleSubmit() {
    if (!canSubmit || !selectedEmployee || !selectedValue) return;
    onSubmit({
      toId: selectedEmployee.id,
      toName: selectedEmployee.name,
      toAvatar: selectedEmployee.avatar,
      toDepartment: selectedEmployee.department,
      type, title: title.trim(), message: message.trim(), coins, visibility,
      linkedValueId: selectedValue.id,
      linkedValueTitle: selectedValue.title,
    });
    resetForm();
    onOpenChange(false);
  }

  function resetForm() {
    setToId(""); setType("reconhecimento"); setTitle(""); setMessage(""); setCoins(5); setVisibility("public"); setLinkedValueId("");
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) resetForm(); onOpenChange(v); }}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Send className="w-5 h-5 text-primary" /> Novo Feedback
          </DialogTitle>
          <DialogDescription>Reconheça um colega e envie coins como forma de valorização.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Destinatário */}
          <div className="space-y-1.5">
            <Label>Destinatário</Label>
            <Select value={toId} onValueChange={setToId}>
              <SelectTrigger><SelectValue placeholder="Selecione o colaborador" /></SelectTrigger>
              <SelectContent>
                {otherEmployees.map((e) => (
                  <SelectItem key={e.id} value={e.id}>
                    <span className="flex items-center gap-2">
                      <img src={e.avatar} alt="" className="w-5 h-5 rounded-full" />
                      {e.name} — <span className="text-muted-foreground">{e.department}</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Valor vinculado */}
          <div className="space-y-1.5">
            <Label className="flex items-center gap-1.5">
              <Heart className="w-4 h-4 text-primary" /> Valor vinculado <span className="text-destructive">*</span>
            </Label>
            {values.length === 0 ? (
              <p className="text-sm text-muted-foreground bg-muted/50 rounded-lg px-3 py-2">
                Nenhum valor cadastrado. Cadastre valores na aba <strong>Cultura</strong> primeiro.
              </p>
            ) : (
              <Select value={linkedValueId} onValueChange={setLinkedValueId}>
                <SelectTrigger><SelectValue placeholder="Selecione um valor" /></SelectTrigger>
                <SelectContent>
                  {values.map((v) => (
                    <SelectItem key={v.id} value={v.id}>
                      <span className="flex items-center gap-2">
                        {v.icon && <span>{v.icon}</span>}
                        {v.title}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {/* Tipo */}
          <div className="space-y-1.5">
            <Label>Tipo de feedback</Label>
            <Select value={type} onValueChange={(v) => setType(v as FeedbackType)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {FEEDBACK_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    <span className="flex items-center gap-2">{t.icon} {t.label}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Título */}
          <div className="space-y-1.5">
            <Label>Título</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Entrega excepcional" maxLength={100} />
          </div>

          {/* Mensagem */}
          <div className="space-y-1.5">
            <Label>Mensagem</Label>
            <Textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Descreva o motivo do reconhecimento..." rows={3} maxLength={500} />
            <p className="text-xs text-muted-foreground text-right">{message.length}/500</p>
          </div>

          {/* Coins */}
          <div className="space-y-1.5">
            <Label className="flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-accent" /> Coins
            </Label>
            <div className="flex items-center gap-3">
              <Input type="number" min={1} max={100} value={coins} onChange={(e) => setCoins(Math.max(1, Math.min(100, parseInt(e.target.value) || 1)))} className="w-24" />
              <div className="flex gap-1.5">
                {[5, 10, 15, 20].map((v) => (
                  <button key={v} type="button" onClick={() => setCoins(v)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all active:scale-95 ${coins === v ? "bg-primary text-primary-foreground shadow-brand" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"}`}>
                    {v}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Visibilidade */}
          <div className="space-y-1.5">
            <Label>Visibilidade</Label>
            <Select value={visibility} onValueChange={(v) => setVisibility(v as "public" | "private")}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="public">🌐 Público — visível para todos</SelectItem>
                <SelectItem value="private">🔒 Privado — apenas remetente e destinatário</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Preview */}
          {selectedEmployee && (
            <div className="rounded-xl border border-border bg-muted/40 p-4 space-y-2">
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Resumo</p>
              <div className="flex items-center gap-3">
                <img src={selectedEmployee.avatar} alt="" className="w-10 h-10 rounded-full border-2 border-primary/20" />
                <div>
                  <p className="text-sm font-semibold text-foreground">{selectedEmployee.name}</p>
                  <p className="text-xs text-muted-foreground">{selectedEmployee.department}</p>
                </div>
                <div className="ml-auto flex items-center gap-1 bg-accent/10 rounded-full px-3 py-1">
                  <Coins className="w-4 h-4 text-accent" />
                  <span className="font-bold text-sm text-accent-foreground">+{coins}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {selectedType && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                    {selectedType.icon} {selectedType.label}
                  </span>
                )}
                {selectedValue && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-accent/10 text-accent-foreground">
                    <Heart className="w-3 h-3" /> {selectedValue.icon} {selectedValue.title}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => { resetForm(); onOpenChange(false); }}>Cancelar</Button>
          <Button disabled={!canSubmit} onClick={handleSubmit} className="gap-2">
            <Send className="w-4 h-4" /> Enviar feedback
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
