import { useState, useMemo, useCallback } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/hooks/useAuth";
import { useEmployees } from "@/hooks/api/useEmployees";
import { useDepartments } from "@/hooks/api/useDepartments";
import { useFeedbackStore } from "@/hooks/useFeedbackStore";
import { useNotificationStore } from "@/hooks/useNotificationStore";
import { FEEDBACK_TYPES, FeedbackType } from "@/data/feedbackTypes";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Users, MessageSquare, Coins, Trophy, Search, Send, Sparkles, TrendingUp } from "lucide-react";

export default function LeaderPanelPage() {
  const { user } = useAuth();
  const { data: employees = [] } = useEmployees();
  const { data: departments = [] } = useDepartments();
  const { feedbacks, addFeedback } = useFeedbackStore();
  const { addNotification } = useNotificationStore();
  const { toast } = useToast();

  const [search, setSearch] = useState("");
  const [toId, setToId] = useState("");
  const [fbType, setFbType] = useState<FeedbackType>("reconhecimento");
  const [message, setMessage] = useState("");
  const [coins, setCoins] = useState(10);

  const myDept = departments.find(
    (d) => d.id === user?.departmentId || d.name === "Tecnologia"
  );
  const deptName = myDept?.name ?? "Meu Departamento";

  const teamMembers = useMemo(() => {
    const deptMatch = myDept?.name ?? "";
    return employees.filter(
      (e) =>
        e.department === deptMatch ||
        (user?.departmentId && e.departmentId === user.departmentId)
    );
  }, [employees, myDept, user]);

  const filteredTeam = useMemo(() => {
    if (!search) return teamMembers;
    const q = search.toLowerCase();
    return teamMembers.filter(
      (e) =>
        e.name.toLowerCase().includes(q) || e.role.toLowerCase().includes(q)
    );
  }, [teamMembers, search]);

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const teamIds = useMemo(() => new Set(teamMembers.map((e) => e.id)), [teamMembers]);

  const monthlyFeedbacks = useMemo(
    () =>
      feedbacks.filter(
        (fb) =>
          fb.createdAt >= monthStart &&
          (teamIds.has(fb.toId) || teamIds.has(fb.fromId))
      ),
    [feedbacks, monthStart, teamIds]
  );

  const teamCoins = useMemo(
    () =>
      feedbacks
        .filter((fb) => teamIds.has(fb.toId))
        .reduce((sum, fb) => sum + fb.coins, 0),
    [feedbacks, teamIds]
  );

  const deptRanking = useMemo(() => {
    const deptPoints = departments.map((d) => ({
      id: d.id,
      points: d.totalPoints ?? 0,
    }));
    deptPoints.sort((a, b) => b.points - a.points);
    const pos = deptPoints.findIndex((d) => d.id === myDept?.id);
    return pos >= 0 ? pos + 1 : departments.length;
  }, [departments, myDept]);

  const maxPoints = useMemo(
    () => Math.max(...teamMembers.map((e) => e.points || 0), 1),
    [teamMembers]
  );

  const handleSendFeedback = useCallback(() => {
    if (!toId || !message.trim() || !user) return;
    const recipient = employees.find((e) => e.id === toId);
    if (!recipient) return;

    const selectedType = FEEDBACK_TYPES.find((t) => t.value === fbType);

    addFeedback({
      fromId: user.id,
      fromName: user.name,
      fromAvatar: user.avatarUrl ?? `https://api.dicebear.com/8.x/avataaars/svg?seed=${user.name}`,
      fromDepartment: deptName,
      toId: recipient.id,
      toName: recipient.name,
      toAvatar: recipient.avatar,
      toDepartment: recipient.department,
      type: fbType,
      title: selectedType?.label ?? "Reconhecimento",
      message: message.trim(),
      coins,
      visibility: "public",
      linkedValueId: "",
      linkedValueTitle: "",
    });

    addNotification({
      type: "feedback_received",
      title: "Novo feedback!",
      message: `${user.name} enviou um ${selectedType?.label ?? "feedback"} para você`,
    });

    toast({ title: "Feedback enviado!", description: `Reconhecimento enviado para ${recipient.name}` });
    setToId("");
    setMessage("");
    setCoins(10);
  }, [toId, message, user, employees, fbType, coins, deptName, addFeedback, addNotification, toast]);

  const activeMembers = teamMembers.filter((e) => e.status === "active").length;

  const kpis = [
    {
      title: "Membros Ativos",
      value: activeMembers,
      icon: Users,
      gradient: "bg-gradient-brand",
      shadow: "shadow-brand",
      sub: `de ${teamMembers.length} total`,
    },
    {
      title: "Feedbacks no Mês",
      value: monthlyFeedbacks.length,
      icon: MessageSquare,
      gradient: "bg-gradient-celebration",
      shadow: "shadow-brand",
      sub: `${monthlyFeedbacks.filter((f) => teamIds.has(f.toId)).length} recebidos`,
    },
    {
      title: "Moedas do Time",
      value: teamCoins.toLocaleString("pt-BR"),
      icon: Coins,
      gradient: "bg-gradient-gold",
      shadow: "shadow-gold",
      sub: "acumuladas",
    },
    {
      title: "Ranking Dept.",
      value: `${deptRanking}º`,
      icon: Trophy,
      gradient: "bg-gradient-brand",
      shadow: "shadow-brand",
      sub: `de ${departments.length} departamentos`,
    },
  ];

  return (
    <AppLayout>
      {/* Hero Header */}
      <div className="bg-gradient-brand rounded-2xl p-6 md:p-8 mb-8 shadow-brand animate-fade-in relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent/10 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl" />
        <div className="relative z-10 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-primary-foreground/15 flex items-center justify-center backdrop-blur-sm">
            <Sparkles className="w-7 h-7 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-primary-foreground">
              Painel do Líder
            </h1>
            <p className="text-primary-foreground/70 text-sm md:text-base mt-0.5">
              Gestão da equipe — <strong className="text-primary-foreground/90">{deptName}</strong>
            </p>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {kpis.map((kpi, i) => (
          <div
            key={kpi.title}
            className={`${kpi.gradient} ${kpi.shadow} rounded-xl p-5 text-primary-foreground animate-scale-in relative overflow-hidden group`}
            style={{ animationDelay: `${i * 80}ms`, animationFillMode: "backwards" }}
          >
            <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-primary-foreground/5 rounded-full group-hover:scale-150 transition-transform duration-500" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold uppercase tracking-wider opacity-80">
                  {kpi.title}
                </p>
                <div className="w-9 h-9 rounded-lg bg-primary-foreground/15 flex items-center justify-center backdrop-blur-sm">
                  <kpi.icon className="w-4.5 h-4.5" />
                </div>
              </div>
              <p className="text-3xl font-extrabold tracking-tight">{kpi.value}</p>
              <p className="text-xs opacity-70 mt-1">{kpi.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Team list */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center gap-3 animate-fade-in" style={{ animationDelay: "200ms", animationFillMode: "backwards" }}>
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar membro da equipe..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Badge variant="secondary" className="gap-1.5 px-3 py-1.5">
              <Users className="w-3.5 h-3.5" />
              {filteredTeam.length}
            </Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredTeam.map((member, i) => {
              const received = feedbacks.filter((fb) => fb.toId === member.id).length;
              const sent = feedbacks.filter((fb) => fb.fromId === member.id).length;
              const isActive = member.status === "active";
              const pointsPercent = Math.round(((member.points || 0) / maxPoints) * 100);

              return (
                <div
                  key={member.id}
                  className={`bg-card border rounded-xl p-4 transition-all duration-300 hover:shadow-lg hover:border-accent/40 hover:-translate-y-0.5 animate-fade-in ${
                    isActive ? "border-l-4 border-l-accent border-border" : "border-l-4 border-l-muted border-border opacity-75"
                  }`}
                  style={{ animationDelay: `${300 + i * 60}ms`, animationFillMode: "backwards" }}
                >
                  <div className="flex items-center gap-3">
                    <div className={`relative shrink-0 ${isActive ? "ring-2 ring-accent ring-offset-2 ring-offset-card" : ""} rounded-full`}>
                      <img
                        src={member.avatar}
                        alt={member.name}
                        className="w-11 h-11 rounded-full bg-muted object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-foreground truncate">
                        {member.name}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {member.role}
                      </p>
                    </div>
                    <Badge
                      variant={isActive ? "default" : "secondary"}
                      className="text-[10px] shrink-0"
                    >
                      {isActive ? "Ativo" : "Inativo"}
                    </Badge>
                  </div>

                  {/* Points progress */}
                  <div className="mt-3 pt-3 border-t border-border">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <TrendingUp className="w-3 h-3 text-accent" />
                        <strong className="text-foreground">{member.points || 0}</strong> pts
                      </span>
                      <span className="text-muted-foreground">{received} rec · {sent} env</span>
                    </div>
                    <Progress value={pointsPercent} className="h-1.5" />
                  </div>
                </div>
              );
            })}
          </div>

          {filteredTeam.length === 0 && (
            <div className="text-center py-16 animate-fade-in">
              <div className="w-16 h-16 rounded-2xl bg-gradient-brand mx-auto mb-4 flex items-center justify-center shadow-brand">
                <Users className="w-8 h-8 text-primary-foreground" />
              </div>
              <p className="text-sm font-medium text-foreground mb-1">Nenhum membro encontrado</p>
              <p className="text-xs text-muted-foreground">Tente buscar com outro termo</p>
            </div>
          )}
        </div>

        {/* Quick Feedback */}
        <div
          className="bg-card border border-border rounded-xl overflow-hidden h-fit sticky top-6 shadow-sm hover:shadow-lg hover:border-accent/30 transition-all duration-300 animate-fade-in"
          style={{ animationDelay: "250ms", animationFillMode: "backwards" }}
        >
          <div className="bg-gradient-brand p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary-foreground/15 flex items-center justify-center backdrop-blur-sm">
              <Send className="w-4 h-4 text-primary-foreground" />
            </div>
            <div>
              <h3 className="font-bold text-primary-foreground text-sm">Feedback Rápido</h3>
              <p className="text-primary-foreground/60 text-xs">Reconheça sua equipe</p>
            </div>
          </div>

          <div className="p-5 space-y-4">
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Destinatário</Label>
              <Select value={toId} onValueChange={setToId}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue placeholder="Selecionar membro" />
                </SelectTrigger>
                <SelectContent>
                  {teamMembers
                    .filter((e) => e.id !== user?.id && e.status === "active")
                    .map((e) => (
                      <SelectItem key={e.id} value={e.id}>
                        {e.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tipo</Label>
              <Select value={fbType} onValueChange={(v) => setFbType(v as FeedbackType)}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FEEDBACK_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.icon} {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Mensagem</Label>
              <Textarea
                className="mt-1.5"
                placeholder="Escreva o reconhecimento..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={300}
                rows={3}
              />
              <p className="text-[11px] text-muted-foreground mt-1 text-right">
                {message.length}/300
              </p>
            </div>

            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Moedas</Label>
              <Input
                type="number"
                min={1}
                max={100}
                value={coins}
                onChange={(e) => setCoins(Number(e.target.value))}
                className="mt-1.5"
              />
            </div>

            <Button
              className="w-full bg-gradient-brand hover:opacity-90 shadow-brand transition-all duration-300 gap-2"
              disabled={!toId || !message.trim()}
              onClick={handleSendFeedback}
            >
              <Send className="w-4 h-4" />
              Enviar Feedback
            </Button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
