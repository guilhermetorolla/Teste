import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { GradientHeader } from "@/components/shared/GradientHeader";
import { DepartmentsEmptyState } from "@/components/departments/DepartmentsEmptyState";
import { DepartmentStatusBadge } from "@/components/departments/DepartmentStatusBadge";
import { AddDepartmentDialog } from "@/components/departments/AddDepartmentDialog";
import { DepartmentDetailDialog } from "@/components/departments/DepartmentDetailDialog";
import { LinkEmployeesDialog } from "@/components/departments/LinkEmployeesDialog";
import { useDepartments } from "@/hooks/api/useDepartments";
import { useEmployees } from "@/hooks/api/useEmployees";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Search, Filter, Plus, Building2, Users, MessageSquare, Trophy, MoreHorizontal, Edit, Eye, UserPlus, Archive } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { Department, Employee } from "@/data/types";

export default function DepartmentsPage() {
  const { data: departments = [], isLoading } = useDepartments();
  const { data: employees = [] } = useEmployees();
  const { toast } = useToast();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [detailDept, setDetailDept] = useState<Department | null>(null);
  const [linkDept, setLinkDept] = useState<Department | null>(null);
  const [localDepartments, setLocalDepartments] = useState<Department[]>([]);
  const [localEmployees, setLocalEmployees] = useState<Employee[]>([]);

  const allDepartments = [...departments, ...localDepartments];
  const allEmployees = [...employees, ...localEmployees];

  const filtered = allDepartments.filter((d) => {
    const matchSearch = d.name.toLowerCase().includes(search.toLowerCase()) || d.leader.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || d.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalEmployees = allEmployees.length;
  const activeDepts = allDepartments.filter((d) => d.status === "active").length;
  const totalFeedbacks = allDepartments.reduce((sum, d) => sum + Math.floor(Math.random() * 20) + 3, 0);

  const handleSaveDepartment = (dept: Department) => {
    if (editingDept) {
      setLocalDepartments((prev) => prev.map((d) => d.id === dept.id ? dept : d));
      toast({ title: "Departamento atualizado", description: `"${dept.name}" foi atualizado com sucesso.` });
    } else {
      setLocalDepartments((prev) => [...prev, dept]);
      toast({ title: "Departamento criado", description: `"${dept.name}" foi adicionado com sucesso.` });
    }
    setEditingDept(null);
  };

  const handleArchive = (dept: Department) => {
    const newStatus = dept.status === "inactive" ? "active" : "inactive";
    const updated = { ...dept, status: newStatus as Department["status"] };
    setLocalDepartments((prev) => {
      const exists = prev.find((d) => d.id === dept.id);
      return exists ? prev.map((d) => d.id === dept.id ? updated : d) : [...prev, updated];
    });
    toast({ title: newStatus === "inactive" ? "Departamento arquivado" : "Departamento reativado", description: `"${dept.name}" foi ${newStatus === "inactive" ? "arquivado" : "reativado"}.` });
    setDetailDept(null);
  };

  const handleLinkEmployees = (employeeIds: string[]) => {
    if (!linkDept) return;
    setLocalEmployees((prev) => {
      const updated = [...prev];
      for (const id of employeeIds) {
        const existing = allEmployees.find((e) => e.id === id);
        if (existing) {
          updated.push({ ...existing, departmentId: linkDept.id, department: linkDept.name });
        }
      }
      return updated;
    });
    toast({ title: "Colaboradores vinculados", description: `${employeeIds.length} colaborador(es) vinculado(s) ao departamento "${linkDept.name}".` });
  };

  const isEmpty = !isLoading && allDepartments.length === 0;
  const leaders = allEmployees.map((e) => ({ id: e.id, name: e.name }));
  const getEmployeeCount = (deptId: string) => allEmployees.filter((e) => e.departmentId === deptId).length;

  const kpis = [
    { title: "Total de Departamentos", value: allDepartments.length, gradient: "bg-gradient-brand", shadow: "shadow-brand", sub: "cadastrados" },
    { title: "Departamentos Ativos", value: activeDepts, gradient: "bg-gradient-celebration", shadow: "shadow-brand", sub: `de ${allDepartments.length} total` },
    { title: "Colaboradores Alocados", value: totalEmployees, gradient: "bg-gradient-gold", shadow: "shadow-gold", sub: "na plataforma" },
    { title: "Feedbacks Recebidos", value: totalFeedbacks, gradient: "bg-gradient-brand", shadow: "shadow-brand", sub: "todos os setores" },
  ];
  const kpiIcons = [Building2, Building2, Users, MessageSquare];

  return (
    <AppLayout>
      <GradientHeader
        title="Departamentos"
        description={`${allDepartments.length} departamentos cadastrados`}
        icon={Building2}
        action={
          <Button onClick={() => { setEditingDept(null); setAddDialogOpen(true); }} className="gap-2 bg-primary-foreground/15 border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/25">
            <Plus className="w-4 h-4" />Adicionar departamento
          </Button>
        }
      />

      {/* KPIs */}
      {!isEmpty && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {kpis.map((kpi, i) => {
            const Icon = kpiIcons[i];
            return (
              <div
                key={kpi.title}
                className={`${kpi.gradient} ${kpi.shadow} rounded-xl p-5 text-primary-foreground animate-scale-in relative overflow-hidden group`}
                style={{ animationDelay: `${i * 80}ms`, animationFillMode: "backwards" }}
              >
                <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-primary-foreground/5 rounded-full group-hover:scale-150 transition-transform duration-500" />
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-semibold uppercase tracking-wider opacity-80">{kpi.title}</p>
                    <div className="w-9 h-9 rounded-lg bg-primary-foreground/15 flex items-center justify-center backdrop-blur-sm">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-3xl font-extrabold tracking-tight">{typeof kpi.value === "number" ? kpi.value.toLocaleString("pt-BR") : kpi.value}</p>
                  <p className="text-xs opacity-70 mt-1">{kpi.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Search & Filters */}
      {!isEmpty && (
        <div className="flex flex-col sm:flex-row gap-3 mb-6 animate-fade-in" style={{ animationDelay: "200ms", animationFillMode: "backwards" }}>
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome ou líder..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-input bg-card text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 rounded-lg border border-input bg-card text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">Todos os status</option>
            <option value="active">Ativo</option>
            <option value="structuring">Em estruturação</option>
            <option value="inactive">Inativo</option>
          </select>
        </div>
      )}

      {/* Content */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-44 rounded-xl" />)}
        </div>
      ) : isEmpty ? (
        <DepartmentsEmptyState onAddClick={() => setAddDialogOpen(true)} />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((dept, i) => {
              const empCount = getEmployeeCount(dept.id);
              return (
                <div
                  key={dept.id}
                  className="group bg-card border border-border rounded-xl overflow-hidden hover:shadow-lg hover:border-accent/30 hover:-translate-y-0.5 transition-all cursor-pointer animate-fade-in"
                  style={{ animationDelay: `${300 + i * 60}ms`, animationFillMode: "backwards" }}
                  onClick={() => setDetailDept(dept)}
                >
                  {dept.coverImage ? (
                    <div className="h-32 overflow-hidden">
                      <img src={dept.coverImage} alt={dept.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                  ) : (
                    <div className="h-20 bg-gradient-brand opacity-60" />
                  )}

                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-gradient-brand shadow-brand">
                          <Building2 className="w-4 h-4 text-primary-foreground" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors text-sm">{dept.name}</h3>
                          <p className="text-xs text-muted-foreground">{dept.leader || "Sem líder"}</p>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setDetailDept(dept); }}>
                            <Eye className="w-4 h-4 mr-2" />Ver detalhes
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setEditingDept(dept); setAddDialogOpen(true); }}>
                            <Edit className="w-4 h-4 mr-2" />Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setLinkDept(dept); }}>
                            <UserPlus className="w-4 h-4 mr-2" />Vincular colaboradores
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleArchive(dept); }} className="text-destructive">
                            <Archive className="w-4 h-4 mr-2" />{dept.status === "inactive" ? "Reativar" : "Arquivar"}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    {dept.description && (
                      <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{dept.description}</p>
                    )}

                    <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
                      <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{empCount} colaboradores</span>
                      <span className="flex items-center gap-1"><Trophy className="w-3.5 h-3.5" />{dept.totalPoints} pts</span>
                    </div>

                    <div className="pt-3 border-t border-border">
                      <DepartmentStatusBadge status={dept.status} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-16 animate-fade-in">
              <div className="w-16 h-16 rounded-2xl bg-gradient-brand mx-auto mb-4 flex items-center justify-center shadow-brand">
                <Filter className="w-8 h-8 text-primary-foreground" />
              </div>
              <p className="font-medium text-foreground mb-1">Nenhum departamento encontrado</p>
              <p className="text-sm text-muted-foreground">Tente ajustar os filtros de busca.</p>
            </div>
          )}
        </>
      )}

      <AddDepartmentDialog open={addDialogOpen} onOpenChange={(v) => { setAddDialogOpen(v); if (!v) setEditingDept(null); }} onSave={handleSaveDepartment} editingDepartment={editingDept} leaders={leaders} />
      <DepartmentDetailDialog open={!!detailDept} onOpenChange={(v) => { if (!v) setDetailDept(null); }} department={detailDept} employees={allEmployees} onEdit={() => { setEditingDept(detailDept); setDetailDept(null); setAddDialogOpen(true); }} onArchive={() => detailDept && handleArchive(detailDept)} onLinkEmployees={() => { setLinkDept(detailDept); setDetailDept(null); }} />
      <LinkEmployeesDialog open={!!linkDept} onOpenChange={(v) => { if (!v) setLinkDept(null); }} department={linkDept} employees={allEmployees} onLink={handleLinkEmployees} />
    </AppLayout>
  );
}
