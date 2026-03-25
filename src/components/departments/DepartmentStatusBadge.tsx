import { cn } from "@/lib/utils";

const statusConfig = {
  active: { label: "Ativo", className: "bg-emerald-light text-primary" },
  structuring: { label: "Em estruturação", className: "bg-gold-light text-accent-foreground" },
  inactive: { label: "Inativo", className: "bg-muted text-muted-foreground" },
};

export function DepartmentStatusBadge({ status }: { status: "active" | "structuring" | "inactive" }) {
  const config = statusConfig[status];
  return (
    <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium", config.className)}>
      {config.label}
    </span>
  );
}
