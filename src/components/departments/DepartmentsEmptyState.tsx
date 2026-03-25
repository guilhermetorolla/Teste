import { Building2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DepartmentsEmptyStateProps {
  onAddClick: () => void;
}

export function DepartmentsEmptyState({ onAddClick }: DepartmentsEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 animate-fade-in">
      <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-6">
        <Building2 className="w-9 h-9 text-primary" />
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">Nenhum departamento cadastrado</h3>
      <p className="text-sm text-muted-foreground text-center max-w-sm mb-6">
        Organize sua empresa criando departamentos. Vincule colaboradores, acompanhe indicadores e gerencie cada setor de forma simples.
      </p>
      <Button onClick={onAddClick} className="gap-2">
        <Plus className="w-4 h-4" />Criar primeiro departamento
      </Button>
    </div>
  );
}
