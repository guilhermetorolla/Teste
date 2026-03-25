import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Search } from "lucide-react";
import type { Employee, Department } from "@/data/types";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  department: Department | null;
  employees: Employee[];
  onLink: (employeeIds: string[]) => void;
}

export function LinkEmployeesDialog({ open, onOpenChange, department, employees, onLink }: Props) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  if (!department) return null;

  const alreadyLinked = employees.filter((e) => e.departmentId === department.id).map((e) => e.id);
  const available = employees.filter((e) => !alreadyLinked.includes(e.id));
  const filtered = available.filter((e) => e.name.toLowerCase().includes(search.toLowerCase()));

  const toggle = (id: string) => {
    setSelected((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  };

  const handleSave = () => {
    onLink(selected);
    setSelected([]);
    setSearch("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Vincular colaboradores</DialogTitle>
          <DialogDescription>Selecione os colaboradores para vincular ao departamento "{department.name}".</DialogDescription>
        </DialogHeader>

        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar colaborador..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-input bg-card text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="max-h-64 overflow-y-auto space-y-1">
          {filtered.length > 0 ? filtered.map((e) => (
            <label key={e.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors">
              <Checkbox checked={selected.includes(e.id)} onCheckedChange={() => toggle(e.id)} />
              <img src={e.avatar} alt={e.name} className="w-7 h-7 rounded-full bg-muted" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{e.name}</p>
                <p className="text-xs text-muted-foreground truncate">{e.role} · {e.department}</p>
              </div>
            </label>
          )) : (
            <p className="text-sm text-muted-foreground text-center py-6">Nenhum colaborador disponível</p>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-3 border-t border-border">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSave} disabled={selected.length === 0}>
            Vincular {selected.length > 0 ? `(${selected.length})` : ""}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
