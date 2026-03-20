import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { useDepartments } from "@/hooks/api/useDepartments";
import { useEmployees } from "@/hooks/api/useEmployees";
import { Building2, Users, Coins, ChevronRight } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";

export default function DepartmentsPage() {
  const { id } = useParams();
  const { data: departments = [], isLoading } = useDepartments();
  const { data: employees = [] } = useEmployees();

  if (id) {
    const dept = departments.find((d) => d.id === id);
    const members = employees.filter((e) => e.departmentId === id);
    const totalPoints = members.reduce((sum, e) => sum + e.points, 0);

    return (
      <AppLayout>
        <PageHeader
          title={dept?.name ?? "Departamento"}
          description={`${members.length} colaboradores`}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <div className="bg-card border border-border rounded-xl p-5">
            <p className="text-sm text-muted-foreground mb-1">Total de colaboradores</p>
            <p className="text-2xl font-bold text-foreground">{members.length}</p>
          </div>
          <div className="bg-card border border-border rounded-xl p-5">
            <p className="text-sm text-muted-foreground mb-1">Pontos totais</p>
            <p className="text-2xl font-bold text-foreground">{totalPoints.toLocaleString("pt-BR")}</p>
          </div>
        </div>
        <div className="space-y-2">
          {members.map((e) => (
            <Link key={e.id} to={`/colaboradores/${e.id}`} className="flex items-center gap-3 p-4 bg-card border border-border rounded-xl hover:border-primary/20 transition-all">
              <img src={e.avatar} alt={e.name} className="w-10 h-10 rounded-full bg-muted" />
              <div className="flex-1">
                <p className="font-medium text-foreground">{e.name}</p>
                <p className="text-sm text-muted-foreground">{e.role}</p>
              </div>
              <div className="flex items-center gap-1 text-sm font-semibold text-accent-foreground">
                <Coins className="w-3.5 h-3.5 text-accent" />{e.points}
              </div>
            </Link>
          ))}
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <PageHeader title="Departamentos" description={`${departments.length} departamentos`} />
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {departments.map((d) => {
            const members = employees.filter((e) => e.departmentId === d.id);
            const pts = members.reduce((s, e) => s + e.points, 0);
            return (
              <Link key={d.id} to={`/departamentos/${d.id}`} className="bg-card border border-border rounded-xl p-5 hover:shadow-md hover:border-primary/20 transition-all group">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-emerald-light flex items-center justify-center">
                      <Building2 className="w-5 h-5 text-primary" />
                    </div>
                    <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">{d.name}</h3>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <div className="flex items-center gap-6 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><Users className="w-4 h-4" />{members.length} colaboradores</span>
                  <span className="flex items-center gap-1"><Coins className="w-4 h-4" />{pts.toLocaleString("pt-BR")} pts</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </AppLayout>
  );
}
