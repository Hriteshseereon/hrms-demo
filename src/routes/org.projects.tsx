import { createFileRoute } from "@tanstack/react-router";
import { FolderKanban } from "lucide-react";
import { ProjectsWorkspace } from "@/components/projects/ProjectsWorkspace";
import { useCurrentUser } from "@/lib/auth-session";

export const Route = createFileRoute("/org/projects")({
  head: () => ({
    meta: [
      { title: "Projects & Assignments — SeerHR" },
      { name: "description", content: "Create client projects, assign tasks, track progress and approve employee updates." },
      { property: "og:title", content: "Projects & Assignments — SeerHR" },
      { property: "og:description", content: "Manage projects, team assignments and task approvals in one workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProjectsPage,
});

const MANAGE_ROLES = new Set(["Admin", "CEO", "COO", "CFO", "CTO", "CHRO", "HR", "Manager"]);

function ProjectsPage() {
  const me = useCurrentUser();
  const canManage = MANAGE_ROLES.has(me.role);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <FolderKanban className="h-6 w-6 text-primary" /> Projects & Assignments
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Set up client projects, assign teams and tasks, and approve progress updates.
        </p>
      </div>
      <ProjectsWorkspace canManage={canManage} />
    </div>
  );
}
