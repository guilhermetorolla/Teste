import { UserPlus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmployeesEmptyStateProps {
  onAddClick: () => void;
}

export function EmployeesEmptyState({ onAddClick }: EmployeesEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 animate-fade-in">
      <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-6">
        <Users className="w-9 h-9 text-primary" />
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">
        Nenhum colaborador cadastrado
      </h3>
      <p className="text-sm text-muted-foreground text-center max-w-sm mb-6">
        Comece adicionando os membros da sua equipe para gerenciar reconhecimentos,
        feedbacks e acompanhar a cultura da empresa.
      </p>
      <Button onClick={onAddClick} className="gap-2">
        <UserPlus className="w-4 h-4" />
        Adicionar primeiro colaborador
      </Button>
    </div>
  );
}
