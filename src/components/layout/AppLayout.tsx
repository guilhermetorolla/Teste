import { ReactNode, useState } from "react";
import { AppSidebar } from "./AppSidebar";
import { Topbar } from "./Topbar";
import { useBranding } from "@/hooks/useBrandingStore";

interface AppLayoutProps {
  children: ReactNode;
  hideTopbar?: boolean;
  hideSidebar?: boolean;
}

export function AppLayout({ children, hideTopbar = false, hideSidebar = false }: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  useBranding();

  return (
    <div className="min-h-screen flex bg-background">
      {!hideSidebar && <AppSidebar open={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />}
      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${!hideSidebar && sidebarOpen ? "md:ml-64" : !hideSidebar ? "md:ml-20" : ""}`}>
        {!hideTopbar && <Topbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />}
        <main className={`flex-1 overflow-auto ${hideSidebar ? "" : "p-4 md:p-6 lg:p-8"}`}>
          {children}
        </main>
      </div>
    </div>
  );
}
