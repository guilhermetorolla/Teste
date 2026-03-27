import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";

interface KpiCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  variant?: "default" | "gold" | "brand";
}

export function KpiCard({ title, value, icon: Icon, change, changeType = "neutral", variant = "default" }: KpiCardProps) {
  const bgClass = variant === "gold"
    ? "bg-gradient-gold text-gold-foreground"
    : variant === "brand"
    ? "bg-gradient-brand text-primary-foreground"
    : "bg-card";

  const iconBg = variant === "default"
    ? "bg-emerald-light text-primary"
    : "bg-card/20 text-current";

  return (
    <div className={`rounded-xl p-5 ${bgClass} ${variant === "default" ? "border border-border shadow-sm" : "shadow-brand"} transition-all hover:shadow-md`}>
      <div className="flex items-start justify-between">
        <div>
          <p className={`text-sm font-medium ${variant === "default" ? "text-muted-foreground" : "opacity-80"}`}>{title}</p>
          <p className={`text-2xl font-bold mt-1 ${variant === "default" ? "text-foreground" : ""}`}>{typeof value === "number" ? value.toLocaleString("pt-BR") : value}</p>
          {change && (
            <p className={`text-xs mt-2 font-medium ${
              changeType === "positive" ? "text-primary" : changeType === "negative" ? "text-destructive" : "text-muted-foreground"
            } ${variant !== "default" ? "opacity-90" : ""}`}>
              {change}
            </p>
          )}
        </div>
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${iconBg}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}
