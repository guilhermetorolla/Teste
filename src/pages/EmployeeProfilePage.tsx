import { useState } from "react";
import coverBrand from "@/assets/cover-brand.png";
import { useParams, Link } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { GradientHeader } from "@/components/shared/GradientHeader";
import { EditProfileDialog } from "@/components/shared/EditProfileDialog";
import { useEmployee } from "@/hooks/api/useEmployees";
import { useFeedbackStore } from "@/hooks/useFeedbackStore";
import { usePermissionStore } from "@/hooks/usePermissionStore";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Coins, MessageSquare, Calendar, Mail, Building2,
  Award, TrendingUp, ArrowLeft, Star, Users, Pencil,
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useQueryClient } from "@tanstack/react-query";
import { employeeKeys } from "@/hooks/api/useEmployees";

export default function EmployeeProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { data: employee, isLoading } = useEmployee(id);
  const { feedbacks, getWalletForUser } = useFeedbackStore();
  const { getProfileForUser } = usePermissionStore();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [editOpen, setEditOpen] = useState(false);

  const canEdit = user?.id === id || user?.role === "ADMIN";

  if (isLoading) {
    return (
      <AppLayout>
        <div className="space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-48 w-full rounded-xl" />
          <div className="grid grid-cols-3 gap-4">
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!employee) {
    return (
      <AppLayout>
        <GradientHeader title="Colaborador não encontrado" description="" icon={Users} />
        <Link to="/colaboradores">
          <Button variant="outline" size="sm"><ArrowLeft className="w-4 h-4 mr-1" /> Voltar</Button>
        </Link>
      </AppLayout>
    );
  }

  const wallet = getWalletForUser(employee.id);
  const sentFeedbacks = feedbacks.filter((f) => f.fromId === employee.id);
  const receivedFeedbacks = feedbacks.filter((f) => f.toId === employee.id);
  const permProfile = getProfileForUser(employee.id);

  // Simple badge system
  const badges: { label: string; icon: React.ElementType; color: string }[] = [];
  if (receivedFeedbacks.length >= 5) badges.push({ label: "Popular", icon: Star, color: "bg-yellow-100 text-yellow-700" });
  if (sentFeedbacks.length >= 3) badges.push({ label: "Reconhecedor", icon: Award, color: "bg-blue-100 text-blue-700" });
  if (wallet.balance >= 100) badges.push({ label: "Top Moedas", icon: Coins, color: "bg-green-100 text-green-700" });
  if (employee.points >= 100) badges.push({ label: "Engajado", icon: TrendingUp, color: "bg-purple-100 text-purple-700" });

  return (
    <AppLayout>
      <Link to="/colaboradores" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4">
        <ArrowLeft className="w-3.5 h-3.5" /> Voltar para colaboradores
      </Link>

      {/* Profile header */}
      <Card className="mb-6 overflow-hidden">
        <div className="h-32 relative overflow-hidden">
          <img src={coverBrand} alt="" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-primary/60" />
        </div>
        <CardContent className="p-6 -mt-12 relative z-10">
          <div className="flex flex-col sm:flex-row items-start gap-5">
            <img
              src={employee.avatar}
              alt={employee.name}
              className="w-20 h-20 rounded-2xl border-4 border-card shadow-lg"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between flex-wrap gap-2">
                <div>
                  <h1 className="text-xl font-bold text-foreground">{employee.name}</h1>
                  <p className="text-sm text-muted-foreground">{employee.role}</p>
                </div>
                <div className="flex items-center gap-2">
                  {canEdit && (
                    <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
                      <Pencil className="w-3.5 h-3.5 mr-1" /> Editar
                    </Button>
                  )}
                  <Badge variant={employee.status === "active" ? "default" : "secondary"}>
                    {employee.status === "active" ? "Ativo" : "Inativo"}
                  </Badge>
                </div>
              </div>
              <div className="flex flex-wrap gap-4 mt-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {employee.email}</span>
                <span className="flex items-center gap-1"><Building2 className="w-3.5 h-3.5" /> {employee.department}</span>
                <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Desde {format(new Date(employee.joinedAt), "MMM yyyy", { locale: ptBR })}</span>
              </div>
              {permProfile && (
                <div className="mt-2">
                  <Badge variant="outline" className="text-xs">Perfil: {permProfile.name}</Badge>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { title: "Moedas", value: wallet.balance, gradient: "bg-gradient-gold", shadow: "shadow-gold", icon: Coins },
          { title: "Pontos", value: employee.points, gradient: "bg-gradient-brand", shadow: "shadow-brand", icon: TrendingUp },
          { title: "Recebidos", value: receivedFeedbacks.length, gradient: "bg-gradient-celebration", shadow: "shadow-brand", icon: MessageSquare },
          { title: "Enviados", value: sentFeedbacks.length, gradient: "bg-gradient-brand", shadow: "shadow-brand", icon: MessageSquare },
        ].map((kpi, i) => (
          <div
            key={kpi.title}
            className={`${kpi.gradient} ${kpi.shadow} rounded-xl p-5 text-primary-foreground text-center animate-scale-in relative overflow-hidden group`}
            style={{ animationDelay: `${i * 80}ms`, animationFillMode: "backwards" }}
          >
            <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-primary-foreground/5 rounded-full group-hover:scale-150 transition-transform duration-500" />
            <div className="relative z-10">
              <div className="w-9 h-9 rounded-lg bg-primary-foreground/15 flex items-center justify-center backdrop-blur-sm mx-auto mb-2">
                <kpi.icon className="w-4 h-4" />
              </div>
              <p className="text-2xl font-extrabold">{kpi.value}</p>
              <p className="text-xs opacity-70 mt-0.5">{kpi.title}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Badges */}
      {badges.length > 0 && (
        <Card className="mb-6">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Badges</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {badges.map((b) => (
                <div key={b.label} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${b.color}`}>
                  <b.icon className="w-3.5 h-3.5" /> {b.label}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent feedbacks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Reconhecimentos Recebidos</CardTitle>
          </CardHeader>
          <CardContent>
            {receivedFeedbacks.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">Nenhum reconhecimento recebido ainda</p>
            ) : (
              <div className="space-y-3">
                {receivedFeedbacks.slice(0, 5).map((f) => (
                  <div key={f.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50">
                    <img src={f.fromAvatar} alt="" className="w-8 h-8 rounded-full" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">{f.fromName}</p>
                      <p className="text-xs text-muted-foreground truncate">{f.message || f.title}</p>
                    </div>
                    <div className="flex items-center gap-1 text-xs font-medium text-accent">
                      <Coins className="w-3 h-3" /> {f.coins}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Reconhecimentos Enviados</CardTitle>
          </CardHeader>
          <CardContent>
            {sentFeedbacks.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">Nenhum reconhecimento enviado ainda</p>
            ) : (
              <div className="space-y-3">
                {sentFeedbacks.slice(0, 5).map((f) => (
                  <div key={f.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50">
                    <img src={f.toAvatar} alt="" className="w-8 h-8 rounded-full" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">{f.toName}</p>
                      <p className="text-xs text-muted-foreground truncate">{f.message || f.title}</p>
                    </div>
                    <div className="flex items-center gap-1 text-xs font-medium text-accent">
                      <Coins className="w-3 h-3" /> {f.coins}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {employee && canEdit && (
        <EditProfileDialog
          employee={employee}
          open={editOpen}
          onOpenChange={setEditOpen}
          onSave={(updated) => {
            queryClient.setQueryData(employeeKeys.detail(employee.id), { ...employee, ...updated });
            queryClient.invalidateQueries({ queryKey: employeeKeys.list() });
          }}
        />
      )}
    </AppLayout>
  );
}
