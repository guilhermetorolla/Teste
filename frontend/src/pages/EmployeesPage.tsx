// ─── EmployeesPage.tsx ────────────────────────────────────────────────────────

import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmployeeCard } from "@/components/shared/EmployeeCard";
import { EmployeesEmptyState } from "@/components/shared/EmployeesEmptyState";
import { AddEmployeeDialog } from "@/components/shared/AddEmployeeDialog";
import { useEmployees } from "@/hooks/api/useEmployees";
import { useDepartments } from "@/hooks/api/useDepartments";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Search, Filter, UserPlus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Employee } from "@/data/types";

export default function EmployeesPage() {
  const { data: employees = [], isLoading } = useEmployees();
  const { data: departments = [] } = useDepartments();
  const { toast } = useToast();

  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [localEmployees, setLocalEmployees] = useState<Employee[]>([]);

  // Combina colaboradores do backend com os adicionados localmente
  const allEmployees = [...employees, ...localEmployees];

  const filtered = allEmployees.filter((e) => {
    const matchSearch =
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.role.toLowerCase().includes(search.toLowerCase());
    const matchDept = !deptFilter || e.departmentId === deptFilter;
    const matchStatus = !statusFilter || e.status === statusFilter;
    return matchSearch && matchDept && matchStatus;
  });

  const handleEmployeeCreated = (employee: Employee) => {
    setLocalEmployees((prev) => [...prev, employee]);
    toast({
      title: "Colaborador adicionado",
      description: `${employee.name} foi adicionado com sucesso.`,
    });
  };

  const isEmpty = !isLoading && allEmployees.length === 0;

  return (
    <AppLayout>
      <PageHeader
        title="Colaboradores"
        description={`${allEmployees.length} colaboradores cadastrados`}
        action={
          <Button onClick={() => setAddDialogOpen(true)} className="gap-2">
            <UserPlus className="w-4 h-4" />
            Adicionar colaborador
          </Button>
        }
      />

      {!isEmpty && (
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome ou cargo..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-input bg-card text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-4 py-2.5 rounded-lg border border-input bg-card text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">Todos os departamentos</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 rounded-lg border border-input bg-card text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">Todos os status</option>
            <option value="active">Ativo</option>
            <option value="inactive">Inativo</option>
          </select>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-xl" />
          ))}
        </div>
      ) : isEmpty ? (
        <EmployeesEmptyState onAddClick={() => setAddDialogOpen(true)} />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map((e) => (
              <EmployeeCard key={e.id} employee={e} />
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Filter className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p className="font-medium">Nenhum colaborador encontrado</p>
              <p className="text-sm mt-1">Tente ajustar os filtros de busca.</p>
            </div>
          )}
        </>
      )}

      <AddEmployeeDialog
        open={addDialogOpen}
        onOpenChange={setAddDialogOpen}
        departments={departments.map((d) => ({ id: d.id, name: d.name }))}
        onEmployeeCreated={handleEmployeeCreated}
      />
    </AppLayout>
  );
}
