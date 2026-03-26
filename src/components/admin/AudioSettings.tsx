import { useState } from "react";
import { useAudioStore } from "@/hooks/useAudioStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  Volume2, VolumeX, Play, Pause, Trash2, Plus,
  Music, Shuffle, Settings2, Upload,
} from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

/**
 * AudioSettings - Admin panel for managing recognition audio
 * 
 * FUTURE INTEGRATION POINTS:
 * - Replace "Adicionar" with file upload component connected to storage
 * - Add drag-and-drop reordering
 * - Add preview waveform visualization
 * - Per-event-type audio configuration tabs
 * - Mascot voice toggle with AI voice synthesis
 */
export function AudioSettings() {
  const { config, audios, updateConfig, updateAudio, removeAudio, addAudio, playAudio } = useAudioStore();
  const { toast } = useToast();
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handlePlay = (id: string, index: number) => {
    if (playingId === id) {
      setPlayingId(null);
      return;
    }
    setPlayingId(id);
    playAudio(index);
    setTimeout(() => setPlayingId(null), 3000);
  };

  const handleAdd = () => {
    const nextNum = audios.length + 1;
    const paddedNum = String(nextNum).padStart(2, '0');
    addAudio({
      id: `audio-${paddedNum}-${Date.now()}`,
      name: `parabens-feedback-${paddedNum}`,
      label: `Parabéns Feedback ${paddedNum}`,
      audioUrl: null,
      active: true,
      order: nextNum,
      eventType: 'feedback_positive',
      createdAt: new Date().toISOString(),
    });
    toast({ title: "Áudio adicionado", description: `Parabéns Feedback ${paddedNum} criado.` });
  };

  const handleDelete = () => {
    if (!deleteId) return;
    removeAudio(deleteId);
    toast({ title: "Áudio removido" });
    setDeleteId(null);
  };

  const activeCount = audios.filter((a) => a.active).length;

  return (
    <div className="space-y-6">
      {/* Global Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Settings2 className="w-4 h-4" /> Configurações Gerais de Áudio
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Sons de reconhecimento</Label>
              <p className="text-xs text-muted-foreground">Ativar reprodução automática de áudios</p>
            </div>
            <Switch
              checked={config.enabled}
              onCheckedChange={(enabled) => updateConfig({ enabled })}
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium flex items-center gap-2">
                {config.volume > 0 ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                Volume
              </Label>
              <span className="text-sm text-muted-foreground font-mono">{config.volume}%</span>
            </div>
            <Slider
              value={[config.volume]}
              onValueChange={([v]) => updateConfig({ volume: v })}
              max={100}
              step={5}
              className="w-full"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-3 rounded-lg border bg-card">
              <div>
                <Label className="text-sm font-medium">Tocar no Mural</Label>
                <p className="text-xs text-muted-foreground">Ao exibir novo feedback</p>
              </div>
              <Switch
                checked={config.playOnMural}
                onCheckedChange={(playOnMural) => updateConfig({ playOnMural })}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-card">
              <div>
                <Label className="text-sm font-medium">Tocar na Aprovação</Label>
                <p className="text-xs text-muted-foreground">Ao aprovar feedback</p>
              </div>
              <Switch
                checked={config.playOnApproval}
                onCheckedChange={(playOnApproval) => updateConfig({ playOnApproval })}
              />
            </div>
          </div>

          {/* FUTURE: Mascot voice toggle */}
          {/* <div className="flex items-center justify-between p-3 rounded-lg border bg-card opacity-50">
            <div>
              <Label className="text-sm font-medium">Voz do Mascote</Label>
              <p className="text-xs text-muted-foreground">Em breve</p>
            </div>
            <Switch disabled />
          </div> */}
        </CardContent>
      </Card>

      {/* Audio List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <Music className="w-4 h-4" /> Áudios de Reconhecimento
              <Badge variant="secondary" className="ml-1">{activeCount} ativos</Badge>
            </CardTitle>
            <div className="flex items-center gap-2">
              {/* FUTURE: Upload button connected to storage */}
              <Button variant="outline" size="sm" disabled className="gap-1.5 opacity-50" title="Em breve: upload de áudio">
                <Upload className="w-3.5 h-3.5" /> Upload
              </Button>
              <Button size="sm" onClick={handleAdd} className="gap-1.5">
                <Plus className="w-3.5 h-3.5" /> Adicionar
              </Button>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            <Shuffle className="w-3 h-3 inline mr-1" />
            Um áudio ativo é escolhido aleatoriamente a cada reconhecimento
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {audios.map((audio, index) => (
              <div
                key={audio.id}
                className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                  audio.active ? "bg-card hover:bg-accent/5" : "bg-muted/30 opacity-60"
                }`}
              >
                {/* Play button */}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-9 w-9 p-0 shrink-0"
                  onClick={() => handlePlay(audio.id, index)}
                >
                  {playingId === audio.id ? (
                    <Pause className="w-4 h-4 text-primary" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                </Button>

                {/* Audio info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{audio.label}</p>
                  <p className="text-xs text-muted-foreground font-mono">{audio.name}</p>
                </div>

                {/* Waveform placeholder */}
                {playingId === audio.id && (
                  <div className="flex items-center gap-[2px] h-6">
                    {[0.4, 0.7, 0.3, 1, 0.5, 0.8, 0.35, 0.9].map((h, i) => (
                      <div key={i} className="w-[2px] rounded-full bg-primary" style={{
                        height: `${h * 100}%`,
                        animation: `waveBarAdmin 0.6s ${i * 0.07}s ease-in-out infinite alternate`,
                      }} />
                    ))}
                  </div>
                )}

                {/* Status badge */}
                <Badge variant={audio.active ? "default" : "secondary"} className="shrink-0 text-xs">
                  {audio.active ? "Ativo" : "Inativo"}
                </Badge>

                {/* Toggle active */}
                <Switch
                  checked={audio.active}
                  onCheckedChange={(active) => updateAudio(audio.id, { active })}
                />

                {/* Delete */}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 text-destructive/60 hover:text-destructive shrink-0"
                  onClick={() => setDeleteId(audio.id)}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            ))}

            {audios.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <Music className="w-8 h-8 mx-auto mb-2 opacity-40" />
                <p className="text-sm">Nenhum áudio cadastrado</p>
                <p className="text-xs">Clique em "Adicionar" para criar um novo áudio</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* FUTURE: Per-event configuration */}
      <Card className="opacity-50">
        <CardHeader>
          <CardTitle className="text-base text-muted-foreground">
            🔜 Sons por Tipo de Evento
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Em breve: configure sons diferentes para cada tipo de evento (feedback positivo, construtivo, aniversário, meta atingida, etc.)
          </p>
        </CardContent>
      </Card>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover áudio?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. O áudio será removido da lista.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Remover</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Inline keyframes for waveform animation */}
      <style>{`
        @keyframes waveBarAdmin {
          0% { transform: scaleY(1); }
          100% { transform: scaleY(0.3); }
        }
      `}</style>
    </div>
  );
}
