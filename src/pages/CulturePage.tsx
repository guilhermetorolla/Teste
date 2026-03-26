import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { GradientHeader } from "@/components/shared/GradientHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useCultureStore } from "@/hooks/useCultureStore";
import { EditMessageDialog } from "@/components/culture/EditMessageDialog";
import { EditMissionDialog } from "@/components/culture/EditMissionDialog";
import { EditValueDialog } from "@/components/culture/EditValueDialog";
import { EditBehaviorDialog } from "@/components/culture/EditBehaviorDialog";
import { EditCampaignDialog } from "@/components/culture/EditCampaignDialog";
import { EditContentDialog } from "@/components/culture/EditContentDialog";
import { EditHighlightDialog } from "@/components/culture/EditHighlightDialog";
import { useToast } from "@/hooks/use-toast";
import type { CultureValueItem, CultureBehavior, CultureCampaign, CultureContent, CultureHighlight } from "@/data/cultureTypes";
import {
  Pencil, Plus, Trash2, Star, GripVertical, Target, Eye, Heart,
  Megaphone, FileText, Award, Sparkles, ArrowUp, ArrowDown,
} from "lucide-react";

export default function CulturePage() {
  const { hasRole } = useAuth();
  const isAdmin = hasRole(["ADMIN", "LEADER"]);
  const store = useCultureStore();
  const { toast } = useToast();

  // Dialog states
  const [msgOpen, setMsgOpen] = useState(false);
  const [missionOpen, setMissionOpen] = useState(false);
  const [valueOpen, setValueOpen] = useState(false);
  const [editingValue, setEditingValue] = useState<CultureValueItem | null>(null);
  const [behaviorOpen, setBehaviorOpen] = useState(false);
  const [editingBehavior, setEditingBehavior] = useState<CultureBehavior | null>(null);
  const [campaignOpen, setCampaignOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<CultureCampaign | null>(null);
  const [contentOpen, setContentOpen] = useState(false);
  const [editingContent, setEditingContent] = useState<CultureContent | null>(null);
  const [highlightOpen, setHighlightOpen] = useState(false);
  const [editingHighlight, setEditingHighlight] = useState<CultureHighlight | null>(null);
  const [expandedContent, setExpandedContent] = useState<string | null>(null);

  const notify = (msg: string) => toast({ title: msg });

  // Reorder helpers
  const moveItem = (list: { id: string; order: number }[], id: string, dir: -1 | 1, reorderFn: (ids: string[]) => void) => {
    const sorted = [...list].sort((a, b) => a.order - b.order);
    const idx = sorted.findIndex((x) => x.id === id);
    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= sorted.length) return;
    const ids = sorted.map((x) => x.id);
    [ids[idx], ids[newIdx]] = [ids[newIdx], ids[idx]];
    reorderFn(ids);
  };

  const campaignStatusLabel = (s: CultureCampaign["status"]) => {
    if (s === "active") return "Ativa";
    if (s === "upcoming") return "Em breve";
    return "Encerrada";
  };

  const campaignStatusVariant = (s: CultureCampaign["status"]): "default" | "secondary" | "destructive" => {
    if (s === "active") return "default";
    if (s === "upcoming") return "secondary";
    return "destructive";
  };

  // Empty state
  if (store.isEmpty && isAdmin) {
    return (
      <AppLayout>
        <GradientHeader title="Cultura" description="Valores, missão e identidade da empresa" icon={Heart} />
        <div className="flex flex-col items-center justify-center py-20 space-y-6">
          <div className="rounded-full bg-primary/10 p-6">
            <Sparkles className="h-12 w-12 text-primary" />
          </div>
          <div className="text-center max-w-md space-y-2">
            <h2 className="text-xl font-semibold text-foreground">Nenhuma cultura configurada</h2>
            <p className="text-muted-foreground">Comece definindo a identidade cultural da sua empresa.</p>
          </div>
          <div className="flex flex-wrap gap-3 justify-center">
            <Button onClick={() => setMsgOpen(true)}><Pencil className="mr-2 h-4 w-4" />Configurar cultura</Button>
            <Button variant="outline" onClick={() => { setEditingValue(null); setValueOpen(true); }}><Plus className="mr-2 h-4 w-4" />Adicionar primeiro valor</Button>
            <Button variant="outline" onClick={() => { setEditingCampaign(null); setCampaignOpen(true); }}><Plus className="mr-2 h-4 w-4" />Criar primeira campanha</Button>
          </div>
        </div>
        <EditMessageDialog open={msgOpen} onClose={() => setMsgOpen(false)} initial={store.data.message} onSave={(t, c) => { store.updateMessage(t, c); notify("Mensagem salva"); }} />
        <EditValueDialog open={valueOpen} onClose={() => setValueOpen(false)} initial={editingValue} onSave={(d) => { store.addValue(d); notify("Valor adicionado"); }} />
        <EditCampaignDialog open={campaignOpen} onClose={() => setCampaignOpen(false)} initial={editingCampaign} onSave={(d) => { store.addCampaign(d); notify("Campanha criada"); }} />
      </AppLayout>
    );
  }

  if (store.isEmpty) {
    return (
      <AppLayout>
        <GradientHeader title="Cultura" description="Valores, missão e identidade da empresa" icon={Heart} />
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <Sparkles className="h-12 w-12 text-muted-foreground/40" />
          <p className="text-muted-foreground">A cultura da empresa ainda não foi configurada.</p>
        </div>
      </AppLayout>
    );
  }

  const sortedValues = [...store.data.values].sort((a, b) => a.order - b.order);
  const sortedBehaviors = [...store.data.behaviors].sort((a, b) => a.order - b.order);

  return (
    <AppLayout>
      <GradientHeader
        title="Cultura"
        description="Valores, missão e identidade da empresa"
        icon={Heart}
        action={isAdmin ? <Button variant="outline" size="sm" onClick={() => setMsgOpen(true)} className="bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/20"><Pencil className="mr-2 h-4 w-4" />Editar cultura</Button> : undefined}
      />

      <div className="space-y-8">
        {/* Mensagem principal */}
        {store.data.message.title && (
          <Card>
            <CardContent className="p-6 md:p-8">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <h2 className="text-xl font-bold text-foreground">{store.data.message.title}</h2>
                  {store.data.message.content && <p className="text-muted-foreground leading-relaxed max-w-3xl">{store.data.message.content}</p>}
                </div>
                {isAdmin && (
                  <Button variant="ghost" size="icon" onClick={() => setMsgOpen(true)}><Pencil className="h-4 w-4" /></Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Missão e Visão */}
        {(store.data.mission.mission || store.data.mission.vision) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {store.data.mission.mission && (
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-primary" />
                    <CardTitle className="text-base">Missão</CardTitle>
                  </div>
                </CardHeader>
                <CardContent><p className="text-sm text-muted-foreground leading-relaxed">{store.data.mission.mission}</p></CardContent>
              </Card>
            )}
            {store.data.mission.vision && (
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2">
                    <Eye className="h-5 w-5 text-accent" />
                    <CardTitle className="text-base">Visão</CardTitle>
                  </div>
                </CardHeader>
                <CardContent><p className="text-sm text-muted-foreground leading-relaxed">{store.data.mission.vision}</p></CardContent>
              </Card>
            )}
            {isAdmin && (
              <div className="md:col-span-2 flex justify-end">
                <Button variant="ghost" size="sm" onClick={() => setMissionOpen(true)}><Pencil className="mr-2 h-4 w-4" />Editar missão/visão</Button>
              </div>
            )}
          </div>
        )}
        {!store.data.mission.mission && !store.data.mission.vision && isAdmin && (
          <Button variant="outline" size="sm" onClick={() => setMissionOpen(true)}><Plus className="mr-2 h-4 w-4" />Adicionar missão e visão</Button>
        )}

        {/* Valores */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-semibold text-foreground">Valores</h3>
              <Badge variant="secondary" className="ml-1">{sortedValues.length}</Badge>
            </div>
            {isAdmin && (
              <Button size="sm" onClick={() => { setEditingValue(null); setValueOpen(true); }}><Plus className="mr-2 h-4 w-4" />Adicionar valor</Button>
            )}
          </div>
          {sortedValues.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum valor cadastrado.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {sortedValues.map((v) => (
                <Card key={v.id} className="group relative">
                  <CardContent className="p-5">
                    <div className="flex items-start gap-3">
                      {v.icon && <span className="text-2xl flex-shrink-0">{v.icon}</span>}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-foreground">{v.title}</h4>
                        {v.description && <p className="text-sm text-muted-foreground mt-1 line-clamp-3">{v.description}</p>}
                      </div>
                    </div>
                    {isAdmin && (
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => moveItem(sortedValues, v.id, -1, store.reorderValues)}><ArrowUp className="h-3 w-3" /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => moveItem(sortedValues, v.id, 1, store.reorderValues)}><ArrowDown className="h-3 w-3" /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setEditingValue(v); setValueOpen(true); }}><Pencil className="h-3 w-3" /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => { store.removeValue(v.id); notify("Valor removido"); }}><Trash2 className="h-3 w-3" /></Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Comportamentos */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <GripVertical className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-semibold text-foreground">Comportamentos Esperados</h3>
              <Badge variant="secondary" className="ml-1">{sortedBehaviors.length}</Badge>
            </div>
            {isAdmin && (
              <Button size="sm" onClick={() => { setEditingBehavior(null); setBehaviorOpen(true); }}><Plus className="mr-2 h-4 w-4" />Adicionar</Button>
            )}
          </div>
          {sortedBehaviors.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum comportamento cadastrado.</p>
          ) : (
            <div className="space-y-3">
              {sortedBehaviors.map((b) => (
                <Card key={b.id} className="group">
                  <CardContent className="p-4 flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium text-foreground">{b.title}</h4>
                        {b.category && <Badge variant="outline" className="text-xs">{b.category}</Badge>}
                      </div>
                      {b.description && <p className="text-sm text-muted-foreground mt-1">{b.description}</p>}
                    </div>
                    {isAdmin && (
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 flex-shrink-0">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => moveItem(sortedBehaviors, b.id, -1, store.reorderBehaviors)}><ArrowUp className="h-3 w-3" /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => moveItem(sortedBehaviors, b.id, 1, store.reorderBehaviors)}><ArrowDown className="h-3 w-3" /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setEditingBehavior(b); setBehaviorOpen(true); }}><Pencil className="h-3 w-3" /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => { store.removeBehavior(b.id); notify("Comportamento removido"); }}><Trash2 className="h-3 w-3" /></Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Campanhas */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-semibold text-foreground">Campanhas Internas</h3>
              <Badge variant="secondary" className="ml-1">{store.data.campaigns.length}</Badge>
            </div>
            {isAdmin && (
              <Button size="sm" onClick={() => { setEditingCampaign(null); setCampaignOpen(true); }}><Plus className="mr-2 h-4 w-4" />Adicionar campanha</Button>
            )}
          </div>
          {store.data.campaigns.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma campanha cadastrada.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {store.data.campaigns.map((c) => (
                <Card key={c.id} className="group overflow-hidden">
                  {c.imageUrl && (
                    <div className="h-36 bg-muted overflow-hidden">
                      <img src={c.imageUrl} alt={c.title} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-foreground">{c.title}</h4>
                          <Badge variant={campaignStatusVariant(c.status)}>{campaignStatusLabel(c.status)}</Badge>
                          {c.featured && <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />}
                        </div>
                        <p className="text-sm text-muted-foreground">{c.description}</p>
                        {(c.startDate || c.endDate) && (
                          <p className="text-xs text-muted-foreground mt-2">{c.startDate} — {c.endDate}</p>
                        )}
                      </div>
                      {isAdmin && (
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 flex-shrink-0">
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { store.toggleCampaignFeatured(c.id); notify(c.featured ? "Destaque removido" : "Campanha destacada"); }}><Star className="h-3 w-3" /></Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setEditingCampaign(c); setCampaignOpen(true); }}><Pencil className="h-3 w-3" /></Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => { store.removeCampaign(c.id); notify("Campanha removida"); }}><Trash2 className="h-3 w-3" /></Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Conteúdos Culturais */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-semibold text-foreground">Conteúdos Culturais</h3>
              <Badge variant="secondary" className="ml-1">{store.data.contents.length}</Badge>
            </div>
            {isAdmin && (
              <Button size="sm" onClick={() => { setEditingContent(null); setContentOpen(true); }}><Plus className="mr-2 h-4 w-4" />Adicionar conteúdo</Button>
            )}
          </div>
          {store.data.contents.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum conteúdo cadastrado.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {store.data.contents.map((c) => (
                <Card key={c.id} className="group">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <h4 className="font-semibold text-foreground">{c.title}</h4>
                        {c.category && <Badge variant="outline" className="text-xs mt-1">{c.category}</Badge>}
                      </div>
                      {isAdmin && (
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 flex-shrink-0">
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setEditingContent(c); setContentOpen(true); }}><Pencil className="h-3 w-3" /></Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => { store.removeContent(c.id); notify("Conteúdo removido"); }}><Trash2 className="h-3 w-3" /></Button>
                        </div>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{c.shortDescription}</p>
                    {c.fullText && (
                      <>
                        {expandedContent === c.id ? (
                          <div className="mt-3 text-sm text-foreground/80 leading-relaxed border-t pt-3">
                            <p>{c.fullText}</p>
                            <Button variant="link" size="sm" className="p-0 h-auto mt-1" onClick={() => setExpandedContent(null)}>Recolher</Button>
                          </div>
                        ) : (
                          <Button variant="link" size="sm" className="p-0 h-auto mt-2" onClick={() => setExpandedContent(c.id)}>Ver mais</Button>
                        )}
                      </>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Destaques */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-semibold text-foreground">Destaques e Reconhecimentos</h3>
              <Badge variant="secondary" className="ml-1">{store.data.highlights.length}</Badge>
            </div>
            {isAdmin && (
              <Button size="sm" onClick={() => { setEditingHighlight(null); setHighlightOpen(true); }}><Plus className="mr-2 h-4 w-4" />Adicionar destaque</Button>
            )}
          </div>
          {store.data.highlights.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum destaque cadastrado.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {store.data.highlights.map((h) => (
                <Card key={h.id} className="group">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Award className="h-4 w-4 text-accent" />
                          <h4 className="font-semibold text-foreground">{h.employeeName}</h4>
                        </div>
                        <p className="text-xs text-muted-foreground">{h.departmentName} • {h.period}</p>
                        <p className="text-sm text-muted-foreground mt-2">{h.message}</p>
                      </div>
                      {isAdmin && (
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 flex-shrink-0">
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setEditingHighlight(h); setHighlightOpen(true); }}><Pencil className="h-3 w-3" /></Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => { store.removeHighlight(h.id); notify("Destaque removido"); }}><Trash2 className="h-3 w-3" /></Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Dialogs */}
      <EditMessageDialog open={msgOpen} onClose={() => setMsgOpen(false)} initial={store.data.message} onSave={(t, c) => { store.updateMessage(t, c); notify("Mensagem atualizada"); }} />
      <EditMissionDialog open={missionOpen} onClose={() => setMissionOpen(false)} initial={store.data.mission} onSave={(m, v) => { store.updateMission(m, v); notify("Missão/Visão atualizada"); }} />
      <EditValueDialog open={valueOpen} onClose={() => setValueOpen(false)} initial={editingValue} onSave={(d) => { if (editingValue) { store.editValue(editingValue.id, d); notify("Valor atualizado"); } else { store.addValue(d); notify("Valor adicionado"); } }} />
      <EditBehaviorDialog open={behaviorOpen} onClose={() => setBehaviorOpen(false)} initial={editingBehavior} onSave={(d) => { if (editingBehavior) { store.editBehavior(editingBehavior.id, d); notify("Comportamento atualizado"); } else { store.addBehavior(d); notify("Comportamento adicionado"); } }} />
      <EditCampaignDialog open={campaignOpen} onClose={() => setCampaignOpen(false)} initial={editingCampaign} onSave={(d) => { if (editingCampaign) { store.editCampaign(editingCampaign.id, d); notify("Campanha atualizada"); } else { store.addCampaign(d); notify("Campanha criada"); } }} />
      <EditContentDialog open={contentOpen} onClose={() => setContentOpen(false)} initial={editingContent} onSave={(d) => { if (editingContent) { store.editContent(editingContent.id, d); notify("Conteúdo atualizado"); } else { store.addContent(d); notify("Conteúdo adicionado"); } }} />
      <EditHighlightDialog open={highlightOpen} onClose={() => setHighlightOpen(false)} initial={editingHighlight} onSave={(d) => { if (editingHighlight) { store.editHighlight(editingHighlight.id, d); notify("Destaque atualizado"); } else { store.addHighlight(d); notify("Destaque adicionado"); } }} />
    </AppLayout>
  );
}
