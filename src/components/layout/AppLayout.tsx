import { ReactNode, useState } from "react";
import { AppSidebar } from "./AppSidebar";
import { Topbar } from "./Topbar";
import { useBranding } from "@/hooks/useBrandingStore";

interface AppLayoutProps {
  children: ReactNode;
  hideTopbar?: boolean;
}

export function AppLayout({ children, hideTopbar = false }: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  // Trigger branding CSS vars application on mount
  useBranding();

  return (
    <div className="min-h-screen flex bg-background">
      <AppSidebar open={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${sidebarOpen ? "md:ml-64" : "md:ml-20"}`}>
        {!hideTopbar && <Topbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />}
        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
