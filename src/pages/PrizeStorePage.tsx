import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { GradientHeader } from "@/components/shared/GradientHeader";
import { usePrizeStore } from "@/hooks/usePrizeStore";
import { useFeedbackStore } from "@/hooks/useFeedbackStore";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Coins, Gift, Search, ShoppingBag, Star, Trophy, Filter } from "lucide-react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { PRIZE_CATEGORIES } from "@/data/prizeTypes";
import type { Prize } from "@/data/prizeTypes";

export default function PrizeStorePage() {
  const { prizes } = usePrizeStore();
  const { getWalletForUser } = useFeedbackStore();
  const { user } = useAuth();
  const { toast } = useToast();

  const wallet = getWalletForUser(user?.id ?? "");
  const activePrizes = prizes.filter((p) => p.status === "active");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [confirmPrize, setConfirmPrize] = useState<Prize | null>(null);

  const filtered = activePrizes
    .filter((p) => category === "all" || p.category === category)
    .filter((p) => !search || p.name.toLowerCase().includes(search.toLowerCase()));

  const handleRedeem = () => {
    if (!confirmPrize) return;
    if (wallet.balance < confirmPrize.requiredCoins) {
      toast({ title: "Moedas insuficientes", description: "Você não tem moedas suficientes para este prêmio.", variant: "destructive" });
    } else {
      toast({ title: "Resgate solicitado! 🎉", description: `"${confirmPrize.name}" será processado em breve.` });
    }
    setConfirmPrize(null);
  };

  const categories = ["all", ...PRIZE_CATEGORIES];

  return (
    <AppLayout>
      <GradientHeader title="Loja de Prêmios" description="Use suas moedas para resgatar prêmios e experiências" icon={Gift} />

      {/* Wallet banner */}
      <div className="bg-gradient-brand rounded-xl p-5 mb-6 flex items-center justify-between shadow-brand">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center">
            <Coins className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <p className="text-sm text-primary-foreground/70">Seu saldo</p>
            <p className="text-3xl font-bold text-primary-foreground">{wallet.balance} <span className="text-base font-normal">moedas</span></p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-6 text-primary-foreground/60 text-sm">
          <div className="text-center">
            <p className="text-lg font-bold text-primary-foreground">{wallet.totalReceived}</p>
            <p className="text-xs">Recebidas</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-primary-foreground">{wallet.totalSent}</p>
            <p className="text-xs">Enviadas</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar prêmios..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-44">
            <Filter className="w-3.5 h-3.5 mr-1" />
            <SelectValue placeholder="Categoria" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas categorias</SelectItem>
            {PRIZE_CATEGORIES.map((cat) => (
              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Prizes grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <ShoppingBag className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
          <p className="text-muted-foreground">Nenhum prêmio encontrado</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((prize) => {
            const canAfford = wallet.balance >= prize.requiredCoins;
            return (
              <Card key={prize.id} className="overflow-hidden group hover:shadow-md transition-shadow">
                {/* Image area */}
                <div className="h-36 bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center relative">
                  {prize.imageUrl ? (
                    <img src={prize.imageUrl} alt={prize.name} className="w-full h-full object-cover" />
                  ) : (
                    <Gift className="w-12 h-12 text-primary/30" />
                  )}
                  <Badge className="absolute top-2 right-2 text-xs" variant="secondary">
                    {prize.category}
                  </Badge>
                </div>

                <CardContent className="p-4">
                  <h3 className="font-semibold text-foreground text-sm mb-1">{prize.name}</h3>
                  <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{prize.description}</p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <Coins className="w-4 h-4 text-accent" />
                      <span className="font-bold text-foreground">{prize.requiredCoins}</span>
                      <span className="text-xs text-muted-foreground">moedas</span>
                    </div>
                    <Button
                      size="sm"
                      variant={canAfford ? "default" : "outline"}
                      onClick={() => setConfirmPrize(prize)}
                      disabled={!canAfford}
                      className="text-xs h-7"
                    >
                      {canAfford ? "Resgatar" : "Insuficiente"}
                    </Button>
                  </div>

                  {!canAfford && (
                    <p className="text-[10px] text-muted-foreground mt-1.5">
                      Faltam {prize.requiredCoins - wallet.balance} moedas
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Confirmation dialog */}
      <Dialog open={!!confirmPrize} onOpenChange={() => setConfirmPrize(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar resgate</DialogTitle>
            <DialogDescription>
              Deseja resgatar "{confirmPrize?.name}"?
            </DialogDescription>
          </DialogHeader>
          {confirmPrize && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <span className="text-sm text-muted-foreground">Custo</span>
                <span className="font-bold flex items-center gap-1"><Coins className="w-4 h-4 text-accent" /> {confirmPrize.requiredCoins}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <span className="text-sm text-muted-foreground">Seu saldo</span>
                <span className="font-bold">{wallet.balance} moedas</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <span className="text-sm text-muted-foreground">Saldo após resgate</span>
                <span className="font-bold text-green-600">{wallet.balance - confirmPrize.requiredCoins} moedas</span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmPrize(null)}>Cancelar</Button>
            <Button onClick={handleRedeem}>Confirmar Resgate</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
