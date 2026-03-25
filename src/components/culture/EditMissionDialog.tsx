import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface Props {
  open: boolean;
  onClose: () => void;
  initial?: { mission: string; vision: string };
  onSave: (mission: string, vision: string) => void;
}

export function EditMissionDialog({ open, onClose, initial, onSave }: Props) {
  const [mission, setMission] = useState(initial?.mission ?? "");
  const [vision, setVision] = useState(initial?.vision ?? "");

  useEffect(() => {
    if (open) {
      setMission(initial?.mission ?? "");
      setVision(initial?.vision ?? "");
    }
  }, [open, initial]);

  const handleSave = () => {
    onSave(mission.trim(), vision.trim());
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Editar Missão e Visão</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Missão</Label>
            <Textarea value={mission} onChange={(e) => setMission(e.target.value)} placeholder="Qual é a missão da empresa?" rows={3} />
          </div>
          <div className="space-y-2">
            <Label>Visão</Label>
            <Textarea value={vision} onChange={(e) => setVision(e.target.value)} placeholder="Qual é a visão da empresa?" rows={3} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave} disabled={!mission.trim()}>Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
