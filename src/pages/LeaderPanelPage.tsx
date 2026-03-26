import { useState, useMemo, useCallback } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { KpiCard } from "@/components/shared/KpiCard";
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
import { Users, MessageSquare, Coins, Trophy, Search, Send } from "lucide-react";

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

  // Department info
  const myDept = departments.find(
    (d) => d.id === user?.departmentId || d.name === "Tecnologia"
  );
  const deptName = myDept?.name ?? "Meu Departamento";

  // Team members filtered by department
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

  // KPIs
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

  // Dept ranking position
  const deptRanking = useMemo(() => {
    const deptPoints = departments.map((d) => ({
      id: d.id,
      points: d.totalPoints ?? 0,
    }));
    deptPoints.sort((a, b) => b.points - a.points);
    const pos = deptPoints.findIndex((d) => d.id === myDept?.id);
    return pos >= 0 ? pos + 1 : departments.length;
  }, [departments, myDept]);

  // Quick feedback submit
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
      id: `notif-${Date.now()}`,
      type: "feedback_received",
      title: "Novo feedback!",
      message: `${user.name} enviou um ${selectedType?.label ?? "feedback"} para você`,
      read: false,
      createdAt: new Date().toISOString(),
      userId: recipient.id,
    });

    toast({ title: "Feedback enviado!", description: `Reconhecimento enviado para ${recipient.name}` });
    setToId("");
    setMessage("");
    setCoins(10);
  }, [toId, message, user, employees, fbType, coins, deptName, addFeedback, addNotification, toast]);

  const activeMembers = teamMembers.filter((e) => e.status === "active").length;

  return (
    <AppLayout>
      <PageHeader
        title="Painel do Líder"
        description={`Gestão da equipe — ${deptName}`}
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <KpiCard title="Membros Ativos" value={activeMembers} icon={Users} variant="brand" />
        <KpiCard
          title="Feedbacks no Mês"
          value={monthlyFeedbacks.length}
          icon={MessageSquare}
          change={`${monthlyFeedbacks.filter((f) => teamIds.has(f.toId)).length} recebidos`}
          changeType="positive"
        />
        <KpiCard title="Moedas do Time" value={teamCoins} icon={Coins} variant="gold" />
        <KpiCard
          title="Ranking Dept."
          value={`${deptRanking}º lugar`}
          icon={Trophy}
          change={`de ${departments.length} departamentos`}
          changeType="neutral"
        />
      </div>

      {/* Main content: Team + Quick Feedback */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Team list */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar membro..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Badge variant="secondary">{filteredTeam.length} membros</Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredTeam.map((member) => {
              const received = feedbacks.filter((fb) => fb.toId === member.id).length;
              const sent = feedbacks.filter((fb) => fb.fromId === member.id).length;
              return (
                <div
                  key={member.id}
                  className="bg-card border border-border rounded-xl p-4 hover:shadow-md hover:border-primary/20 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={member.avatar}
                      alt={member.name}
                      className="w-11 h-11 rounded-full bg-muted"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-foreground truncate">
                        {member.name}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {member.role}
                      </p>
                    </div>
                    <Badge
                      variant={member.status === "active" ? "default" : "secondary"}
                      className="text-[10px] shrink-0"
                    >
                      {member.status === "active" ? "Ativo" : "Inativo"}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 mt-3 pt-3 border-t border-border text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5 text-accent" />
                      <strong className="text-foreground">{member.points}</strong> pts
                    </span>
                    <span>{received} recebidos</span>
                    <span>{sent} enviados</span>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredTeam.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Users className="w-10 h-10 mx-auto mb-2 opacity-40" />
              <p className="text-sm">Nenhum membro encontrado</p>
            </div>
          )}
        </div>

        {/* Quick Feedback */}
        <div className="bg-card border border-border rounded-xl p-5 h-fit sticky top-6">
          <h3 className="font-semibold text-foreground flex items-center gap-2 mb-4">
            <Send className="w-4 h-4 text-primary" />
            Feedback Rápido
          </h3>

          <div className="space-y-4">
            <div>
              <Label>Destinatário</Label>
              <Select value={toId} onValueChange={setToId}>
                <SelectTrigger className="mt-1">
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
              <Label>Tipo</Label>
              <Select value={fbType} onValueChange={(v) => setFbType(v as FeedbackType)}>
                <SelectTrigger className="mt-1">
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
              <Label>Mensagem</Label>
              <Textarea
                className="mt-1"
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
              <Label>Moedas</Label>
              <Input
                type="number"
                min={1}
                max={100}
                value={coins}
                onChange={(e) => setCoins(Number(e.target.value))}
                className="mt-1"
              />
            </div>

            <Button
              className="w-full"
              disabled={!toId || !message.trim()}
              onClick={handleSendFeedback}
            >
              <Send className="w-4 h-4 mr-2" />
              Enviar Feedback
            </Button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
