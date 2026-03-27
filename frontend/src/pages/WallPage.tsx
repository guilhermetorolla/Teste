import { AppLayout } from "@/components/layout/AppLayout";
import { RecognitionCard } from "@/components/shared/RecognitionCard";
import { useFeedbacks } from "@/hooks/api/useFeedbacks";
import { Tv, Maximize } from "lucide-react";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function WallPage() {
  const { data: feedbacks = [], isLoading } = useFeedbacks("approved");
  const [fullscreen, setFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setFullscreen(true);
    } else {
      document.exitFullscreen();
      setFullscreen(false);
    }
  };

  if (fullscreen) {
    return (
      <div className="min-h-screen bg-gradient-brand p-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Tv className="w-8 h-8 text-primary-foreground" />
            <h1 className="text-3xl font-bold text-primary-foreground">Mural de Reconhecimento</h1>
          </div>
          <button onClick={toggleFullscreen} className="px-4 py-2 rounded-lg bg-card/20 text-primary-foreground text-sm font-medium hover:bg-card/30 transition-colors">
            Sair do Fullscreen
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {feedbacks.map((f, i) => <RecognitionCard key={f.id} feedback={f} featured={i === 0} />)}
        </div>
      </div>
    );
  }

  return (
    <AppLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Tv className="w-6 h-6 text-primary" /> Mural de Reconhecimento
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Celebrando quem faz a diferença</p>
        </div>
        <button
          onClick={toggleFullscreen}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
        >
          <Maximize className="w-4 h-4" /> Tela Cheia
        </button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {feedbacks.map((f, i) => <RecognitionCard key={f.id} feedback={f} featured={i === 0} />)}
        </div>
      )}
    </AppLayout>
  );
}
