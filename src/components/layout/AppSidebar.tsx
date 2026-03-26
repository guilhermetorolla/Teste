import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Users, Building2, Heart, MessageSquare,
  CheckCircle, Trophy, Tv, Settings, ChevronLeft, UserCog, ShoppingBag
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { usePermissionStore } from "@/hooks/usePermissionStore";
import { useBranding } from "@/hooks/useBrandingStore";
import { useModuleEnabled, MODULE_PATH_MAP } from "@/hooks/useModuleEnabled";
import { useIsMobile } from "@/hooks/use-mobile";

const allMenuItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard", permission: "view_dashboard", moduleKey: "dashboard" },
  { label: "Colaboradores", icon: Users, path: "/colaboradores", permission: "view_employees", moduleKey: "employees" },
  { label: "Departamentos", icon: Building2, path: "/departamentos", permission: "view_departments", moduleKey: "departments" },
  { label: "Cultura", icon: Heart, path: "/cultura", permission: "view_culture", moduleKey: "culture" },
  { label: "Feedbacks", icon: MessageSquare, path: "/feedbacks", permission: "view_feedbacks", moduleKey: "feedbacks" },
  { label: "Aprovações", icon: CheckCircle, path: "/aprovacoes", permission: "view_approvals", moduleKey: "approvals" },
  { label: "Ranking", icon: Trophy, path: "/ranking", permission: "view_ranking", moduleKey: "ranking" },
  { label: "Loja de Prêmios", icon: ShoppingBag, path: "/loja", permission: "view_ranking", moduleKey: "ranking" },
  { label: "Mural", icon: Tv, path: "/mural", permission: "view_mural", moduleKey: "mural" },
];

const allLeaderItems = [
  { label: "Painel do Líder", icon: UserCog, path: "/lider", permission: "view_leader_panel", moduleKey: "" },
];

const allAdminItems = [
  { label: "Administração", icon: Settings, path: "/admin", permission: "view_admin", moduleKey: "" },
];

interface AppSidebarProps {
  open: boolean;
  onToggle: () => void;
}

export function AppSidebar({ open, onToggle }: AppSidebarProps) {
  const location = useLocation();
  const { user } = useAuth();
  const { hasPermission } = usePermissionStore();
  const branding = useBranding();
  const moduleStates = useModuleEnabled();
  const isMobile = useIsMobile();
  const userId = user?.id ?? "";
  const isModuleEnabled = (key: string) => !key || moduleStates[key] !== false;

  const menuItems = allMenuItems.filter((item) => hasPermission(userId, item.permission) && isModuleEnabled(item.moduleKey));
  const leaderItems = allLeaderItems.filter((item) => hasPermission(userId, item.permission) && isModuleEnabled(item.moduleKey));
  const adminItems = allAdminItems.filter((item) => hasPermission(userId, item.permission) && isModuleEnabled(item.moduleKey));

  const NavItem = ({ item }: { item: typeof allMenuItems[0] }) => {
    const active = location.pathname === item.path || location.pathname.startsWith(item.path + "/");
    return (
      <Link
        to={item.path}
        onClick={() => isMobile && onToggle()}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
          active
            ? "bg-sidebar-accent text-sidebar-primary font-semibold"
            : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
        } ${!open ? "justify-center" : ""}`}
        title={!open ? item.label : undefined}
      >
        <item.icon className={`w-5 h-5 flex-shrink-0 ${active ? "text-sidebar-primary" : ""}`} />
        {open && <span className="text-sm truncate">{item.label}</span>}
      </Link>
    );
  };

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-foreground/20 z-40 md:hidden" onClick={onToggle} />
      )}

      <aside
        className={`fixed top-0 left-0 h-full bg-sidebar z-50 transition-all duration-300 flex flex-col border-r border-sidebar-border ${
          open ? "w-64" : "w-0 md:w-20"
        } ${!open ? "overflow-hidden md:overflow-visible" : ""}`}
      >
        <div className={`flex items-center h-16 px-4 border-b border-sidebar-border ${open ? "justify-between" : "justify-center"}`}>
          {open ? (
            <div className="flex items-center gap-2">
              {branding.logoIconUrl ? (
                <img src={branding.logoIconUrl} alt="" className="w-8 h-8 rounded-lg object-contain" />
              ) : (
                <div className="w-8 h-8 rounded-lg bg-sidebar-primary flex items-center justify-center">
                  <Heart className="w-4 h-4 text-sidebar-primary-foreground" />
                </div>
              )}
              <div>
                <span className="text-sm font-bold text-sidebar-accent-foreground">{branding.platformName || "Reconhece"}</span>
                <span className="text-xs block text-sidebar-foreground/60">{branding.slogan || "Plataforma de Cultura"}</span>
              </div>
            </div>
          ) : (
            branding.logoIconUrl ? (
              <img src={branding.logoIconUrl} alt="" className="w-8 h-8 rounded-lg object-contain" />
            ) : (
              <div className="w-8 h-8 rounded-lg bg-sidebar-primary flex items-center justify-center">
                <Heart className="w-4 h-4 text-sidebar-primary-foreground" />
              </div>
            )
          )}
          <button
            onClick={onToggle}
            className="hidden md:flex w-6 h-6 items-center justify-center rounded-full bg-sidebar-accent text-sidebar-foreground hover:text-sidebar-accent-foreground transition-colors"
          >
            <ChevronLeft className={`w-4 h-4 transition-transform duration-300 ${!open ? "rotate-180" : ""}`} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <div className="space-y-1">
            {open && <p className="text-xs font-semibold text-sidebar-foreground/40 uppercase tracking-wider px-3 mb-2">Menu</p>}
            {menuItems.map((item) => (
              <NavItem key={item.path} item={item} />
            ))}
          </div>

          <div className="pt-4 space-y-1">
            {open && <p className="text-xs font-semibold text-sidebar-foreground/40 uppercase tracking-wider px-3 mb-2">Gestão</p>}
            {leaderItems.map((item) => (
              <NavItem key={item.path} item={item} />
            ))}
            {adminItems.map((item) => (
              <NavItem key={item.path} item={item} />
            ))}
          </div>
        </nav>

        {open && (
          <div className="p-4 border-t border-sidebar-border">
            <div className="flex items-center gap-3">
              <img
                src="https://api.dicebear.com/8.x/avataaars/svg?seed=Admin&backgroundColor=b6e3f4"
                alt="Admin"
                className="w-9 h-9 rounded-full bg-sidebar-accent"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-sidebar-accent-foreground truncate">Admin User</p>
                <p className="text-xs text-sidebar-foreground/60 truncate">admin@empresa.com</p>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
