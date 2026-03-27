import { Link } from "react-router-dom";
import { Employee } from "@/data/types";
import { Coins, MoreVertical } from "lucide-react";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import { PermissionGate } from "./PermissionGate";

interface EmployeeCardProps {
  employee: Employee;
  compact?: boolean;
  onEdit?: (employee: Employee) => void;
  onDelete?: (employee: Employee) => void;
  canEdit?: boolean;
  canDelete?: boolean;
}

export function EmployeeCard({ employee, compact, onEdit, onDelete, canEdit, canDelete }: EmployeeCardProps) {
  const { user } = useAuth();
  const [showMenu, setShowMenu] = useState(false);
  const hasPermissions = canEdit || canDelete;
  
  // Check permissions from backend
  const canEditUser = canEdit ?? true; // fallback to true if not explicitly set
  const canDeleteUser = canDelete ?? true;

  return (
    <div className="relative group bg-card border border-border rounded-xl p-4 hover:shadow-md hover:border-primary/20 transition-all">
      <PermissionGate permission="users:edit,users:delete" fallback={null}>
        <DropdownMenu open={showMenu} onOpenChange={setShowMenu}>
          <DropdownMenuTrigger asChild>
            <button className="absolute top-2 right-2 p-1.5 rounded-lg bg-muted/0 hover:bg-muted opacity-0 group-hover:opacity-100 transition-opacity">
              <MoreVertical className="w-4 h-4 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            {canEdit && (
              <DropdownMenuItem onClick={() => onEdit?.(employee)}>
                Editar usuário
              </DropdownMenuItem>
            )}
            {canDelete && (
              <DropdownMenuItem
                onClick={() => onDelete?.(employee)}
                className="text-destructive focus:text-destructive"
              >
                Deletar usuário
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </PermissionGate>
      <Link
        to={`/colaboradores/${employee.id}`}
        className="block"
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
    </div>
  );
}
