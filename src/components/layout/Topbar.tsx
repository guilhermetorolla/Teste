import { useState, useEffect, useRef } from "react";
import { Bell, Plus, Search, LogOut, Menu, Sun, Moon } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useNotificationStore } from "@/hooks/useNotificationStore";
import { useTheme } from "@/hooks/useTheme";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface TopbarProps {
  onToggleSidebar: () => void;
}

export function Topbar({ onToggleSidebar }: TopbarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { notifications, unreadCount, markAsRead, markAllAsRead, clearAll } = useNotificationStore();
  const { dark, toggle: toggleTheme } = useTheme();

  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const container = document.querySelector("main");
    if (!container) return;

    const handleScroll = () => {
      const currentY = container.scrollTop;
      setVisible(currentY <= 10 || currentY < lastScrollY.current);
      lastScrollY.current = currentY;
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const roleLabel: Record<string, string> = {
    ADMIN: "Administrador",
    LEADER: "Líder",
    EMPLOYEE: "Colaborador",
  };

  return (
    <header className={`h-14 border-b border-border bg-background/95 backdrop-blur-sm flex items-center gap-3 px-4 sticky top-0 z-10 transition-transform duration-300 ${visible ? "translate-y-0" : "-translate-y-full"}`}>
      <button onClick={onToggleSidebar} className="md:hidden w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted">
        <Menu className="w-5 h-5 text-muted-foreground" />
      </button>

      <div className="flex-1 max-w-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="search"
            placeholder="Buscar colaboradores, feedbacks..."
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-input bg-muted/40 placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:bg-background transition-colors"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 ml-auto">
        <Link to="/feedbacks/novo">
          <Button
            size="sm"
            className="bg-gradient-brand text-primary-foreground shadow-brand hover:opacity-90 gap-1.5 h-8 text-xs"
          >
            <Plus className="w-3.5 h-3.5" /> Novo Feedback
          </Button>
        </Link>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="w-8 h-8 rounded-lg hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
          title={dark ? "Modo claro" : "Modo escuro"}
        >
          {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="w-8 h-8 rounded-lg hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors relative">
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel className="flex items-center justify-between">
              <span>Notificações</span>
              <div className="flex gap-1">
                {unreadCount > 0 && (
                  <button onClick={markAllAsRead} className="text-[10px] text-primary hover:underline">
                    Marcar todas como lidas
                  </button>
                )}
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {notifications.length === 0 ? (
              <div className="py-6 text-center text-sm text-muted-foreground">Sem notificações</div>
            ) : (
              <>
                {notifications.slice(0, 6).map((n) => (
                  <DropdownMenuItem
                    key={n.id}
                    className={`flex flex-col items-start gap-0.5 py-2.5 cursor-pointer ${!n.read ? "bg-primary/5" : ""}`}
                    onClick={() => {
                      markAsRead(n.id);
                      if (n.link) navigate(n.link);
                    }}
                  >
                    <div className="flex items-center gap-2 w-full">
                      {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />}
                      <span className="text-sm font-medium text-foreground flex-1">{n.title}</span>
                      <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                        {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true, locale: ptBR })}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground pl-3.5">{n.message}</p>
                  </DropdownMenuItem>
                ))}
                {notifications.length > 6 && (
                  <div className="text-center py-2">
                    <span className="text-xs text-muted-foreground">+{notifications.length - 6} notificações</span>
                  </div>
                )}
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-muted transition-colors">
              <img
                src={user?.avatarUrl ?? "https://api.dicebear.com/8.x/avataaars/svg?seed=Admin"}
                alt={user?.name ?? "Usuário"}
                className="w-7 h-7 rounded-full bg-muted"
              />
              <div className="hidden sm:block text-left">
                <p className="text-xs font-medium text-foreground leading-none">
                  {user?.name?.split(" ").slice(0, 2).join(" ") ?? "Usuário"}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {user?.role ? roleLabel[user.role] : ""}
                </p>
              </div>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel className="font-normal">
              <p className="font-medium text-sm">{user?.name}</p>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to={`/colaboradores/${user?.id}`}>Meu perfil</Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleLogout}
              className="text-destructive focus:text-destructive gap-2"
            >
              <LogOut className="w-3.5 h-3.5" /> Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
