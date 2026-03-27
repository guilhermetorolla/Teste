import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { GradientHeader } from "@/components/shared/GradientHeader";
import { EmployeeCard } from "@/components/shared/EmployeeCard";
import { EmployeesEmptyState } from "@/components/shared/EmployeesEmptyState";
import { AddEmployeeDialog } from "@/components/shared/AddEmployeeDialog";
import { EditUserDialog } from "@/components/shared/EditUserDialog";
import { DeleteUserDialog } from "@/components/shared/DeleteUserDialog";
import { useEmployees } from "@/hooks/api/useEmployees";
import { useDepartments } from "@/hooks/api/useDepartments";
import { useAuth } from "@/contexts/AuthContext";
import { useBackendPermissions } from "@/hooks/useBackendPermissions";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, UserPlus, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Employee } from "@/data/types";

export default function EmployeesPage() {
  const { data: employees = [], isLoading } = useEmployees();
  const { data: departments = [] } = useDepartments();
  const { toast } = useToast();
  const { user } = useAuth();

  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [localEmployees, setLocalEmployees] = useState<Employee[]>([]);

  // Check permissions from backend
  const { hasPermission } = useBackendPermissions();
  const canEditUsers = hasPermission("users:edit");
  const canDeleteUsers = hasPermission("users:delete");

  const allEmployees = [...employees, ...localEmployees];

  const filtered = allEmployees.filter((e) => {
    const matchSearch = e.name.toLowerCase().includes(search.toLowerCase()) || e.role.toLowerCase().includes(search.toLowerCase());
    const matchDept = !deptFilter || e.departmentId === deptFilter;
    const matchStatus = !statusFilter || e.status === statusFilter;
    return matchSearch && matchDept && matchStatus;
  });

  const handleEmployeeCreated = (employee: Employee) => {
    setLocalEmployees((prev) => [...prev, employee]);
    toast({ title: "Colaborador adicionado", description: `${employee.name} foi adicionado com sucesso.` });
  };

  const handleEditClick = (employee: Employee) => {
    setSelectedEmployee(employee);
    setEditDialogOpen(true);
  };

  const handleDeleteClick = (employee: Employee) => {
    setSelectedEmployee(employee);
    setDeleteDialogOpen(true);
  };

  const handleUserUpdated = (updatedEmployee: Employee) => {
    setLocalEmployees((prev) =>
      prev.map((e) => (e.id === updatedEmployee.id ? updatedEmployee : e))
    );
  };

  const handleUserDeleted = (userId: string) => {
    setLocalEmployees((prev) => prev.filter((e) => e.id !== userId));
  };

  const isEmpty = !isLoading && allEmployees.length === 0;

  return (
    <AppLayout>
      <GradientHeader
        title="Colaboradores"
        description={`${allEmployees.length} colaboradores cadastrados`}
        icon={Users}
        action={
          <Button onClick={() => setAddDialogOpen(true)} className="gap-2 bg-primary-foreground/15 border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/25">
            <UserPlus className="w-4 h-4" />Adicionar colaborador
          </Button>
        }
      />

      {!isEmpty && (
        <div className="flex flex-col sm:flex-row gap-3 mb-6 animate-fade-in" style={{ animationDelay: "150ms", animationFillMode: "backwards" }}>
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por nome ou cargo..." className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-input bg-card text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="px-4 py-2.5 rounded-lg border border-input bg-card text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring">
            <option value="">Todos os departamentos</option>
            {departments.map((d) => (<option key={d.id} value={d.id}>{d.name}</option>))}
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-4 py-2.5 rounded-lg border border-input bg-card text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring">
            <option value="">Todos os status</option>
            <option value="active">Ativo</option>
            <option value="inactive">Inativo</option>
          </select>
          <Badge variant="secondary" className="self-center gap-1.5 px-3 py-1.5 hidden sm:flex">
            <Users className="w-3.5 h-3.5" /> {filtered.length}
          </Badge>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (<Skeleton key={i} className="h-48 rounded-xl" />))}
        </div>
      ) : isEmpty ? (
        <EmployeesEmptyState onAddClick={() => setAddDialogOpen(true)} />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map((e, i) => (
              <div key={e.id} className="animate-fade-in" style={{ animationDelay: `${200 + i * 50}ms`, animationFillMode: "backwards" }}>
                <EmployeeCard
                  employee={e}
                  onEdit={handleEditClick}
                  onDelete={handleDeleteClick}
                  canEdit={canEditUsers}
                  canDelete={canDeleteUsers}
                />
              </div>
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="text-center py-16 animate-fade-in">
              <div className="w-16 h-16 rounded-2xl bg-gradient-brand mx-auto mb-4 flex items-center justify-center shadow-brand">
                <Filter className="w-8 h-8 text-primary-foreground" />
              </div>
              <p className="font-medium text-foreground mb-1">Nenhum colaborador encontrado</p>
              <p className="text-sm text-muted-foreground">Tente ajustar os filtros de busca.</p>
            </div>
          )}
        </>
      )}

      <AddEmployeeDialog open={addDialogOpen} onOpenChange={setAddDialogOpen} departments={departments.map((d) => ({ id: d.id, name: d.name }))} onEmployeeCreated={handleEmployeeCreated} />
      <EditUserDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        user={selectedEmployee}
        onUserUpdated={handleUserUpdated}
      />
      <DeleteUserDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        user={selectedEmployee}
        onUserDeleted={handleUserDeleted}
      />
    </AppLayout>
  );
}
