import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { DepartmentStatusBadge } from "./DepartmentStatusBadge";
import { Users, MessageSquare, Trophy, CalendarDays, Edit, UserPlus, Archive } from "lucide-react";
import type { Department, Employee } from "@/data/types";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  department: Department | null;
  employees: Employee[];
  onEdit: () => void;
  onArchive: () => void;
  onLinkEmployees: () => void;
}

export function DepartmentDetailDialog({ open, onOpenChange, department, employees, onEdit, onArchive, onLinkEmployees }: Props) {
  if (!department) return null;

  const deptEmployees = employees.filter((e) => e.departmentId === department.id);
  const feedbackCount = Math.floor(Math.random() * 30) + 5; // mock
  const rankPosition = Math.floor(Math.random() * 5) + 1; // mock

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto p-0">
        {/* Cover Image */}
        {department.coverImage && (
          <div className="h-40 overflow-hidden rounded-t-lg">
            <img src={department.coverImage} alt={department.name} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="p-6 pt-4">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `hsl(${department.color} / 0.15)` }}>
              <div className="w-4 h-4 rounded-full" style={{ backgroundColor: `hsl(${department.color})` }} />
            </div>
            <div className="flex-1">
              <DialogTitle className="text-xl">{department.name}</DialogTitle>
              <DialogDescription>{department.description || "Sem descrição"}</DialogDescription>
            </div>
            <DepartmentStatusBadge status={department.status} />
          </div>
        </DialogHeader>

        {/* KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-2">
          <div className="bg-muted/50 rounded-lg p-3 text-center">
            <Users className="w-4 h-4 mx-auto text-primary mb-1" />
            <p className="text-lg font-bold text-foreground">{deptEmployees.length}</p>
            <p className="text-xs text-muted-foreground">Colaboradores</p>
          </div>
          <div className="bg-muted/50 rounded-lg p-3 text-center">
            <MessageSquare className="w-4 h-4 mx-auto text-accent mb-1" />
            <p className="text-lg font-bold text-foreground">{feedbackCount}</p>
            <p className="text-xs text-muted-foreground">Feedbacks</p>
          </div>
          <div className="bg-muted/50 rounded-lg p-3 text-center">
            <Trophy className="w-4 h-4 mx-auto text-accent mb-1" />
            <p className="text-lg font-bold text-foreground">{rankPosition}º</p>
            <p className="text-xs text-muted-foreground">Ranking</p>
          </div>
          <div className="bg-muted/50 rounded-lg p-3 text-center">
            <div className="w-4 h-4 mx-auto mb-1 text-primary font-bold text-xs flex items-center justify-center">Pts</div>
            <p className="text-lg font-bold text-foreground">{department.totalPoints}</p>
            <p className="text-xs text-muted-foreground">Pontos totais</p>
          </div>
        </div>

        {/* Info */}
        <div className="space-y-3 mt-2">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground font-medium w-28">Líder:</span>
            <span className="text-foreground">{department.leader || "Não definido"}</span>
          </div>
          {department.createdAt && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground font-medium w-28">Criado em:</span>
              <span className="text-foreground flex items-center gap-1">
                <CalendarDays className="w-3.5 h-3.5" />
                {format(new Date(department.createdAt), "dd 'de' MMM 'de' yyyy", { locale: ptBR })}
              </span>
            </div>
          )}
          {department.notes && (
            <div className="text-sm">
              <span className="text-muted-foreground font-medium">Observações:</span>
              <p className="text-foreground mt-1 bg-muted/50 rounded-lg p-3">{department.notes}</p>
            </div>
          )}
        </div>

        {/* Employees list */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold text-foreground">Colaboradores do setor</h4>
            <Button variant="outline" size="sm" onClick={onLinkEmployees} className="gap-1.5">
              <UserPlus className="w-3.5 h-3.5" />Vincular
            </Button>
          </div>
          {deptEmployees.length > 0 ? (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {deptEmployees.map((e) => (
                <div key={e.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors">
                  <img src={e.avatar} alt={e.name} className="w-8 h-8 rounded-full bg-muted" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{e.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{e.role}</p>
                  </div>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${e.status === "active" ? "bg-emerald-light text-primary" : "bg-muted text-muted-foreground"}`}>
                    {e.status === "active" ? "Ativo" : "Inativo"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-muted/30 rounded-lg">
              <Users className="w-8 h-8 mx-auto text-muted-foreground/40 mb-2" />
              <p className="text-sm text-muted-foreground">Nenhum colaborador vinculado</p>
              <Button variant="ghost" size="sm" onClick={onLinkEmployees} className="mt-2 text-primary">
                Vincular colaboradores
              </Button>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-between pt-4 border-t border-border mt-2">
          <Button variant="outline" size="sm" className="gap-1.5 text-destructive hover:text-destructive" onClick={onArchive}>
            <Archive className="w-3.5 h-3.5" />{department.status === "inactive" ? "Reativar" : "Arquivar"}
          </Button>
          <Button size="sm" className="gap-1.5" onClick={onEdit}>
            <Edit className="w-3.5 h-3.5" />Editar departamento
          </Button>
        </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
