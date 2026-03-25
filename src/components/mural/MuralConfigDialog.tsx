import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Settings } from "lucide-react";
import type { MuralConfig } from "@/data/muralTypes";

interface Props {
  open: boolean;
  onClose: () => void;
  config: MuralConfig;
  onSave: (c: Partial<MuralConfig>) => void;
  departments: string[];
}

export function MuralConfigDialog({ open, onClose, config, onSave, departments }: Props) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-primary" /> Configuração do Mural
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Setor exibido</Label>
            <Select value={config.departmentFilter} onValueChange={(v) => onSave({ departmentFilter: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os setores</SelectItem>
                {departments.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Destaque (segundos)</Label>
              <Input type="number" min={3} max={60} value={config.highlightDuration} onChange={(e) => onSave({ highlightDuration: Math.max(3, parseInt(e.target.value) || 12) })} />
            </div>
            <div className="space-y-1.5">
              <Label>Itens no histórico</Label>
              <Input type="number" min={5} max={50} value={config.historyLimit} onChange={(e) => onSave({ historyLimit: Math.max(5, parseInt(e.target.value) || 20) })} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Carrossel (segundos)</Label>
            <Input type="number" min={3} max={30} value={config.carouselInterval} onChange={(e) => onSave({ carouselInterval: Math.max(3, parseInt(e.target.value) || 8) })} />
          </div>
          <div className="space-y-1.5">
            <Label>Mensagem institucional</Label>
            <Textarea value={config.institutionalMessage} onChange={(e) => onSave({ institutionalMessage: e.target.value })} rows={2} maxLength={200} />
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <Label className="text-sm">Efeitos visuais</Label>
              <Switch checked={config.enableEffects} onCheckedChange={(v) => onSave({ enableEffects: v })} />
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <Label className="text-sm">Automação física</Label>
              <Switch checked={config.enableAutomation} onCheckedChange={(v) => onSave({ enableAutomation: v })} />
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <Label className="text-sm">Relógio</Label>
              <Switch checked={config.showClock} onCheckedChange={(v) => onSave({ showClock: v })} />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={onClose}>Fechar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
