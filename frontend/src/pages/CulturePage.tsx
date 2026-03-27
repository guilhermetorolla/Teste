import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { useCultureValues } from "@/hooks/api/useCultureValues";
import { Users, Lightbulb, Star, Shield, Heart, Rocket } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { LucideIcon } from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  Users, Lightbulb, Star, Shield, Heart, Rocket,
};

export default function CulturePage() {
  const { data: cultureValues = [], isLoading } = useCultureValues();

  return (
    <AppLayout>
      <PageHeader title="Valores Culturais" description="Os princípios que guiam nossa cultura" />

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-40 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {cultureValues.map((v) => {
            const Icon = iconMap[v.icon] ?? Star;
            return (
              <div key={v.id} className="bg-card border border-border rounded-xl p-6 hover:shadow-md hover:border-primary/20 transition-all">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-light flex items-center justify-center flex-shrink-0">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground mb-1">{v.name}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{v.description}</p>
                    {v.usageCount > 0 && (
                      <p className="text-xs text-muted-foreground mt-3 font-medium">{v.usageCount} menções</p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AppLayout>
  );
}
