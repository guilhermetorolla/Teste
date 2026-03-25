import { Link } from "react-router-dom";
import { Employee } from "@/data/types";
import { Coins } from "lucide-react";

interface EmployeeCardProps {
  employee: Employee;
  compact?: boolean;
}

export function EmployeeCard({ employee, compact }: EmployeeCardProps) {
  return (
    <Link
      to={`/colaboradores/${employee.id}`}
      className="group block bg-card border border-border rounded-xl p-4 hover:shadow-md hover:border-primary/20 transition-all"
    >
      <div className={`flex ${compact ? "items-center gap-3" : "flex-col items-center text-center gap-3"}`}>
        <img
          src={employee.avatar}
          alt={employee.name}
          className={`rounded-full bg-muted ${compact ? "w-10 h-10" : "w-16 h-16"}`}
        />
        <div className={compact ? "flex-1 min-w-0" : ""}>
          <p className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors truncate">
            {employee.name}
          </p>
          <p className="text-xs text-muted-foreground truncate">{employee.role}</p>
          {!compact && <p className="text-xs text-muted-foreground">{employee.department}</p>}
        </div>
        <div className={`flex items-center gap-1 ${compact ? "" : "mt-1"}`}>
          <Coins className="w-3.5 h-3.5 text-accent" />
          <span className="text-sm font-bold text-accent-foreground">{employee.points}</span>
        </div>
      </div>
      {!compact && (
        <div className="mt-3 pt-3 border-t border-border">
          <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
            employee.status === "active"
              ? "bg-emerald-light text-primary"
              : "bg-muted text-muted-foreground"
          }`}>
            {employee.status === "active" ? "Ativo" : "Inativo"}
          </span>
        </div>
      )}
    </Link>
  );
}
