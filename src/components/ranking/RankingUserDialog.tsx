import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Coins, Trophy, MessageSquare, TrendingUp } from "lucide-react";
import type { WalletEntry, FeedbackEntry } from "@/data/feedbackTypes";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  user: {
    name: string;
    avatar: string;
    department: string;
    position: number;
    coins: number;
    feedbackCount: number;
  } | null;
  walletEntries: WalletEntry[];
  recentFeedbacks: FeedbackEntry[];
}

export function RankingUserDialog({ open, onOpenChange, user, walletEntries, recentFeedbacks }: Props) {
  if (!user) return null;

  const received = walletEntries.filter((w) => w.type === "received");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-primary" /> Detalhes do Ranking
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-5 py-2">
          {/* Profile */}
          <div className="flex items-center gap-4 rounded-xl bg-muted/40 p-4">
            <div className="relative">
              <img src={user.avatar} alt="" className="w-14 h-14 rounded-full border-2 border-primary/30" />
              <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">
                {user.position}º
              </span>
            </div>
            <div>
              <p className="text-lg font-bold text-foreground">{user.name}</p>
              <p className="text-sm text-muted-foreground">{user.department}</p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-lg border border-border p-3 text-center">
              <Coins className="w-5 h-5 text-accent mx-auto mb-1" />
              <p className="text-lg font-bold text-foreground">{user.coins}</p>
              <p className="text-xs text-muted-foreground">Coins</p>
            </div>
            <div className="rounded-lg border border-border p-3 text-center">
              <MessageSquare className="w-5 h-5 text-primary mx-auto mb-1" />
              <p className="text-lg font-bold text-foreground">{user.feedbackCount}</p>
              <p className="text-xs text-muted-foreground">Feedbacks</p>
            </div>
            <div className="rounded-lg border border-border p-3 text-center">
              <TrendingUp className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
              <p className="text-lg font-bold text-foreground">{user.position}º</p>
              <p className="text-xs text-muted-foreground">Posição</p>
            </div>
          </div>

          {/* Recent received */}
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Últimos recebimentos</p>
            {received.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhum recebimento ainda.</p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {received.slice(0, 8).map((w) => (
                  <div key={w.id} className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
                    <div>
                      <p className="text-sm text-foreground">{w.fromName ?? "—"}</p>
                      <p className="text-xs text-muted-foreground">{new Date(w.createdAt).toLocaleDateString("pt-BR")}</p>
                    </div>
                    <span className="flex items-center gap-1 text-sm font-bold text-accent-foreground">
                      <Coins className="w-3.5 h-3.5 text-accent" /> +{w.coins}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent feedbacks */}
          {recentFeedbacks.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Feedbacks recebidos</p>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {recentFeedbacks.slice(0, 5).map((fb) => (
                  <div key={fb.id} className="rounded-lg border border-border px-3 py-2">
                    <p className="text-sm font-semibold text-foreground">{fb.title}</p>
                    <p className="text-xs text-muted-foreground line-clamp-2">{fb.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">por {fb.fromName} · {new Date(fb.createdAt).toLocaleDateString("pt-BR")}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
