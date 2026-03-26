import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";
import coverBrand from "@/assets/cover-brand.png";

interface GradientHeaderProps {
  title: string;
  description?: string;
  icon: LucideIcon;
  action?: ReactNode;
}

export function GradientHeader({ title, description, icon: Icon, action }: GradientHeaderProps) {
  return (
    <div className="rounded-2xl p-6 md:p-8 mb-8 shadow-brand animate-fade-in relative overflow-hidden">
      <img src={coverBrand} alt="" className="absolute inset-0 w-full h-full object-cover pointer-events-none" />
      <div className="absolute inset-0 bg-primary/60 pointer-events-none" />
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-primary-foreground/15 flex items-center justify-center backdrop-blur-sm">
            <Icon className="w-7 h-7 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-primary-foreground">{title}</h1>
            {description && (
              <p className="text-primary-foreground/70 text-sm md:text-base mt-0.5">{description}</p>
            )}
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  );
}
