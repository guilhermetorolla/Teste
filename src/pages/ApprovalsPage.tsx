import { useState, useMemo } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ModerationDetailDialog } from "@/components/approvals/ModerationDetailDialog";
import { useModerationStore } from "@/hooks/useModerationStore";
import { useAuth } from "@/hooks/useAuth";
import type { ModerationEntry } from "@/data/moderationTypes";
import { STATUS_COLORS, VIOLATION_LABELS } from "@/data/moderationTypes";
import {
  Shield, ShieldCheck, ShieldAlert, ShieldX, Clock, Search,
  CheckCircle, XCircle, AlertTriangle, Eye, TrendingUp, Users, Zap,
  ArrowRight, FileText, MessageSquare, Award,
} from "lucide-react";

export default function ApprovalsPage() {
  const { user } = useAuth();
  const { entries, stats, updateStatus } = useModerationStore();

  const [detail, setDetail] = useState<ModerationEntry | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [contentTypeFilter, setContentTypeFilter] = useState("all");

  const filtered = useMemo(() => {
    let list = entries;
    if (statusFilter && statusFilter !== "all") list = list.filter((e) => e.status === statusFilter);
    if (contentTypeFilter && contentTypeFilter !== "all") list = list.filter((e) => e.contentType === contentTypeFilter);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (e) =>
          e.authorName.toLowerCase().includes(q) ||
          (e.recipientName?.toLowerCase().includes(q) ?? false) ||
          e.contentPreview.toLowerCase().includes(q) ||
          e.reason.toLowerCase().includes(q)
      );
    }
    return list;
  }, [entries, statusFilter, contentTypeFilter, search]);

  const handleApprove = (id: string) => updateStatus(id, "approved", user?.name);
  const handleReject = (id: string) => updateStatus(id, "rejected", user?.name);

  const isEmpty = entries.length === 0;

  const contentTypeIcon = {
    feedback: FileText,
    message: MessageSquare,
    recognition: Award,
  };

  return (
    <AppLayout>
      <PageHeader
        title="Central de Aprovações"
        description="Gerencie e modere todo o conteúdo da plataforma"
      />

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 group hover:shadow-lg transition-all">
          <div className="absolute top-0 right-0 w-20 h-20 bg-primary/5 rounded-full -translate-y-6 translate-x-6" />
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary" />
            </div>
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total</span>
          </div>
          <p className="text-3xl font-bold text-foreground">{stats.total}</p>
          <p className="text-xs text-muted-foreground mt-1">conteúdos analisados</p>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 group hover:shadow-lg transition-all">
          <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/5 rounded-full -translate-y-6 translate-x-6" />
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-emerald-500" />
            </div>
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Aprovados</span>
          </div>
          <p className="text-3xl font-bold text-foreground">{stats.approved}</p>
          <div className="flex items-center gap-1 mt-1">
            <TrendingUp className="w-3 h-3 text-emerald-500" />
            <p className="text-xs text-emerald-500 font-medium">{stats.approvalRate}% taxa</p>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 group hover:shadow-lg transition-all">
          <div className="absolute top-0 right-0 w-20 h-20 bg-amber-500/5 rounded-full -translate-y-6 translate-x-6" />
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-500" />
            </div>
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Em revisão</span>
          </div>
          <p className="text-3xl font-bold text-foreground">{stats.review}</p>
          <p className="text-xs text-amber-500 font-medium mt-1">{stats.review > 0 ? "ação necessária" : "tudo em dia"}</p>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 group hover:shadow-lg transition-all">
          <div className="absolute top-0 right-0 w-20 h-20 bg-destructive/5 rounded-full -translate-y-6 translate-x-6" />
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
              <ShieldX className="w-5 h-5 text-destructive" />
            </div>
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Bloqueados</span>
          </div>
          <p className="text-3xl font-bold text-foreground">{stats.blocked + stats.rejected}</p>
          <p className="text-xs text-muted-foreground mt-1">{stats.blocked} auto · {stats.rejected} manual</p>
        </div>
      </div>

      {isEmpty ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mb-6 shadow-lg">
            <Shield className="w-10 h-10 text-primary" />
          </div>
          <h3 className="text-xl font-bold text-foreground mb-2">Nenhum conteúdo moderado</h3>
          <p className="text-sm text-muted-foreground max-w-md leading-relaxed">
            A moderação automática analisa feedbacks e mensagens enviados na plataforma.
            Conteúdos adequados são aprovados automaticamente.
          </p>
          <div className="flex items-center gap-2 mt-6 px-4 py-2 rounded-full bg-muted/50 text-xs text-muted-foreground">
            <Zap className="w-3.5 h-3.5 text-primary" />
            Envie um feedback para ver a moderação em ação
          </div>
        </div>
      ) : (
        <>
          {/* Toolbar */}
          <div className="flex flex-col lg:flex-row items-start lg:items-center gap-3 mb-5">
            <Tabs value={statusFilter} onValueChange={setStatusFilter} className="w-full lg:w-auto">
              <TabsList className="h-10 p-1 bg-muted/50">
                <TabsTrigger value="all" className="text-sm gap-1.5 px-4">
                  <Users className="w-3.5 h-3.5" /> Todos
                  <Badge variant="secondary" className="ml-1 h-5 min-w-[20px] text-[10px]">{entries.length}</Badge>
                </TabsTrigger>
                <TabsTrigger value="review" className="text-sm gap-1.5 px-4">
                  <AlertTriangle className="w-3.5 h-3.5" /> Revisão
                  {stats.review > 0 && <Badge className="ml-1 h-5 min-w-[20px] text-[10px] bg-amber-500">{stats.review}</Badge>}
                </TabsTrigger>
                <TabsTrigger value="approved" className="text-sm gap-1.5 px-4">
                  <CheckCircle className="w-3.5 h-3.5" /> Aprovados
                </TabsTrigger>
                <TabsTrigger value="blocked" className="text-sm gap-1.5 px-4">
                  <XCircle className="w-3.5 h-3.5" /> Bloqueados
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="flex gap-2 ml-auto w-full lg:w-auto">
              <div className="relative flex-1 lg:flex-initial">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar conteúdo..."
                  className="pl-9 h-10 w-full lg:w-56"
                />
              </div>
              <Select value={contentTypeFilter} onValueChange={setContentTypeFilter}>
                <SelectTrigger className="h-10 w-36">
                  <SelectValue placeholder="Tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os tipos</SelectItem>
                  <SelectItem value="feedback">Feedback</SelectItem>
                  <SelectItem value="message">Mensagem</SelectItem>
                  <SelectItem value="recognition">Reconhecimento</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Content List */}
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Search className="w-10 h-10 text-muted-foreground/30 mb-4" />
              <p className="font-semibold text-foreground">Nenhum registro encontrado</p>
              <p className="text-sm text-muted-foreground mt-1">Tente ajustar os filtros ou a busca.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((entry) => (
                <ModerationCard key={entry.id} entry={entry} onClick={() => setDetail(entry)} contentTypeIcon={contentTypeIcon} />
              ))}
            </div>
          )}
        </>
      )}

      <ModerationDetailDialog
        open={!!detail}
        onOpenChange={(v) => { if (!v) setDetail(null); }}
        entry={detail}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    </AppLayout>
  );
}

function ModerationCard({
  entry,
  onClick,
  contentTypeIcon,
}: {
  entry: ModerationEntry;
  onClick: () => void;
  contentTypeIcon: Record<string, any>;
}) {
  const statusConfig = {
    approved: { icon: CheckCircle, label: "Aprovado", accent: "text-emerald-500" },
    blocked: { icon: XCircle, label: "Bloqueado", accent: "text-destructive" },
    review: { icon: AlertTriangle, label: "Em revisão", accent: "text-amber-500" },
    rejected: { icon: ShieldAlert, label: "Rejeitado", accent: "text-destructive" },
  };

  const config = statusConfig[entry.status] ?? statusConfig.review;
  const StatusIcon = config.icon;
  const ContentIcon = contentTypeIcon[entry.contentType] ?? FileText;

  return (
    <button
      onClick={onClick}
      className="w-full text-left rounded-2xl border border-border bg-card p-5 transition-all hover:shadow-lg hover:border-primary/20 active:scale-[0.995] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring group"
    >
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div className="relative shrink-0">
          <img src={entry.authorAvatar} alt="" className="w-11 h-11 rounded-xl object-cover" />
          <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-card flex items-center justify-center ${
            entry.status === "approved" ? "bg-emerald-500" : entry.status === "review" ? "bg-amber-500" : "bg-destructive"
          }`}>
            <StatusIcon className="w-2.5 h-2.5 text-white" />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-semibold text-foreground">{entry.authorName}</span>
            {entry.recipientName && (
              <>
                <ArrowRight className="w-3 h-3 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">{entry.recipientName}</span>
              </>
            )}
          </div>
          <p className="text-sm text-foreground/70 line-clamp-2 leading-relaxed">{entry.contentPreview}</p>
          
          {/* Tags */}
          <div className="flex flex-wrap items-center gap-2 mt-3">
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold ${STATUS_COLORS[entry.status]}`}>
              <StatusIcon className="w-3 h-3" />
              {config.label}
            </span>

            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-muted/60 text-xs text-muted-foreground">
              <ContentIcon className="w-3 h-3" />
              {entry.contentType === "feedback" ? "Feedback" : entry.contentType === "message" ? "Mensagem" : "Reconhecimento"}
            </span>

            {entry.violations.length > 0 && entry.violations.slice(0, 2).map((v) => (
              <span key={v} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-destructive/10 text-xs text-destructive font-medium">
                {VIOLATION_LABELS[v]}
              </span>
            ))}

            <span className="text-[11px] text-muted-foreground ml-auto hidden sm:block">
              {new Date(entry.analyzedAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>
        </div>

        {/* Action hint */}
        <div className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="w-9 h-9 rounded-xl bg-muted/60 flex items-center justify-center">
            <Eye className="w-4 h-4 text-muted-foreground" />
          </div>
        </div>
      </div>
    </button>
  );
}
