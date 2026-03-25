import { useState, useMemo } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { KpiCard } from "@/components/shared/KpiCard";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ModerationDetailDialog } from "@/components/approvals/ModerationDetailDialog";
import { useModerationStore } from "@/hooks/useModerationStore";
import { useAuth } from "@/hooks/useAuth";
import type { ModerationEntry, ModerationStatus } from "@/data/moderationTypes";
import { STATUS_LABELS, STATUS_COLORS, VIOLATION_LABELS } from "@/data/moderationTypes";
import {
  Shield, ShieldCheck, ShieldAlert, ShieldX, Clock, Search,
  Filter, BarChart3, CheckCircle, XCircle, AlertTriangle, Eye,
} from "lucide-react";

export default function ApprovalsPage() {
  const { user } = useAuth();
  const { entries, stats, updateStatus } = useModerationStore();

  const [detail, setDetail] = useState<ModerationEntry | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [search, setSearch] = useState("");
  const [contentTypeFilter, setContentTypeFilter] = useState("");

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

  return (
    <AppLayout>
      <PageHeader
        title="Aprovações"
        description="Moderação automática de conteúdo da plataforma"
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        <KpiCard title="Analisados" value={stats.total} icon={Shield} change="total" changeType="neutral" />
        <KpiCard title="Aprovados" value={stats.approved} icon={ShieldCheck} variant="brand" change="automático" changeType="positive" />
        <KpiCard title="Bloqueados" value={stats.blocked} icon={ShieldX} change="automático" changeType="negative" />
        <KpiCard title="Em revisão" value={stats.review} icon={Clock} variant="gold" change="pendentes" changeType="neutral" />
        <KpiCard title="Rejeitados" value={stats.rejected} icon={ShieldAlert} change="manual" changeType="negative" />
        <KpiCard title="Taxa aprovação" value={`${stats.approvalRate}%`} icon={BarChart3} variant="brand" change="geral" changeType="neutral" />
      </div>

      {isEmpty ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-1">Nenhum conteúdo moderado</h3>
          <p className="text-sm text-muted-foreground mb-2 max-w-md">
            A moderação automática analisa feedbacks e mensagens enviados na plataforma.
            Conteúdos adequados são aprovados automaticamente e conteúdos inadequados são bloqueados antes de chegar ao destinatário.
          </p>
          <p className="text-xs text-muted-foreground">
            Envie um feedback na aba <strong>Feedbacks</strong> para ver a moderação em ação.
          </p>
        </div>
      ) : (
        <>
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="flex bg-secondary rounded-lg p-1 gap-0.5">
              {[
                { key: "", label: "Todos", count: entries.length },
                { key: "approved", label: "Aprovados", count: stats.approved, icon: CheckCircle },
                { key: "blocked", label: "Bloqueados", count: stats.blocked, icon: XCircle },
                { key: "review", label: "Revisão", count: stats.review, icon: AlertTriangle },
              ].map((t) => (
                <button
                  key={t.key}
                  onClick={() => setStatusFilter(t.key)}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-all active:scale-[0.97] ${
                    statusFilter === t.key
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t.label} <span className="text-xs opacity-60">({t.count})</span>
                </button>
              ))}
            </div>
            <div className="flex-1" />
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar..." className="pl-9 w-48" />
              </div>
              <Select value={contentTypeFilter} onValueChange={setContentTypeFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="feedback">Feedback</SelectItem>
                  <SelectItem value="message">Mensagem</SelectItem>
                  <SelectItem value="recognition">Reconhecimento</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* List */}
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Filter className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p className="font-medium">Nenhum registro encontrado</p>
              <p className="text-sm mt-1">Tente ajustar os filtros.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {/* Table header */}
              <div className="hidden lg:grid grid-cols-[1fr_140px_140px_200px_120px_80px] gap-3 px-4 py-2 text-xs font-medium uppercase tracking-wider text-muted-foreground border-b border-border">
                <span>Conteúdo</span>
                <span>Autor</span>
                <span>Destinatário</span>
                <span>Motivo</span>
                <span>Status</span>
                <span className="text-right">Ação</span>
              </div>
              {filtered.map((entry) => (
                <ModerationRow key={entry.id} entry={entry} onClick={() => setDetail(entry)} />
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

function ModerationRow({ entry, onClick }: { entry: ModerationEntry; onClick: () => void }) {
  const statusIcon: Record<string, typeof CheckCircle> = {
    approved: CheckCircle,
    blocked: XCircle,
    review: AlertTriangle,
    rejected: XCircle,
  };
  const Icon = statusIcon[entry.status] ?? Shield;

  return (
    <button
      onClick={onClick}
      className="w-full text-left rounded-xl border border-border bg-card p-4 transition-all hover:shadow-md hover:border-primary/20 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {/* Mobile layout */}
      <div className="lg:hidden space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <img src={entry.authorAvatar} alt="" className="w-8 h-8 rounded-full shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">{entry.authorName}</p>
              {entry.recipientName && (
                <p className="text-xs text-muted-foreground truncate">→ {entry.recipientName}</p>
              )}
            </div>
          </div>
          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold shrink-0 ${STATUS_COLORS[entry.status]}`}>
            <Icon className="w-3 h-3" />
            {entry.status === "approved" ? "Aprovado" : entry.status === "blocked" ? "Bloqueado" : entry.status === "review" ? "Revisão" : "Rejeitado"}
          </span>
        </div>
        <p className="text-sm text-foreground/80 line-clamp-2">{entry.contentPreview}</p>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{entry.reason}</span>
          <span>{new Date(entry.analyzedAt).toLocaleDateString("pt-BR")}</span>
        </div>
      </div>

      {/* Desktop layout */}
      <div className="hidden lg:grid grid-cols-[1fr_140px_140px_200px_120px_80px] gap-3 items-center">
        <div className="min-w-0">
          <p className="text-sm text-foreground/80 truncate">{entry.contentPreview}</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {new Date(entry.analyzedAt).toLocaleDateString("pt-BR")} · {entry.contentType === "feedback" ? "Feedback" : entry.contentType}
          </p>
        </div>
        <div className="flex items-center gap-2 min-w-0">
          <img src={entry.authorAvatar} alt="" className="w-6 h-6 rounded-full shrink-0" />
          <span className="text-sm text-foreground truncate">{entry.authorName}</span>
        </div>
        <span className="text-sm text-foreground truncate">{entry.recipientName ?? "—"}</span>
        <span className="text-sm text-muted-foreground truncate">{entry.reason}</span>
        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold w-fit ${STATUS_COLORS[entry.status]}`}>
          <Icon className="w-3 h-3" />
          {entry.status === "approved" ? "Aprovado" : entry.status === "blocked" ? "Bloqueado" : entry.status === "review" ? "Revisão" : "Rejeitado"}
        </span>
        <div className="text-right">
          <Eye className="w-4 h-4 text-muted-foreground inline-block" />
        </div>
      </div>
    </button>
  );
}
