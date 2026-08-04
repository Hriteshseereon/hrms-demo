import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { EmpSidebar } from "@/components/shell/EmpSidebar";
import { EmpTopbar } from "@/components/shell/EmpTopbar";
import { AIAssistant } from "@/components/shell/AIAssistant";
import { AccessDenied } from "@/components/shell/AccessDenied";
import { canOpenPath, useCurrentUser } from "@/lib/auth-session";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/emp")({
  component: EmpShell,
});

function EmpShell() {
  const [collapsed, setCollapsed] = useState(false);
  const me = useCurrentUser();
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const allowed = pathname === "/emp" || canOpenPath(me.role, pathname);
  return (
    <div className="min-h-screen bg-background">
      <EmpSidebar collapsed={collapsed} onToggle={() => setCollapsed((v) => !v)} />
      <div className={cn("transition-all duration-300", collapsed ? "lg:pl-[76px]" : "lg:pl-[260px]")}>
        <EmpTopbar onMenu={() => setCollapsed((v) => !v)} />
        <main className="p-4 md:p-6 lg:p-8">
          {allowed ? <Outlet /> : <AccessDenied role={me.role} homeTo="/emp/dashboard" />}
        </main>
      </div>
      <AIAssistant />
    </div>
  );
}
