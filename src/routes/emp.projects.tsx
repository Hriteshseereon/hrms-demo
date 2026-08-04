import { createFileRoute } from "@tanstack/react-router";
import { FolderKanban } from "lucide-react";
import { ProjectsWorkspace } from "@/components/projects/ProjectsWorkspace";
import { useCurrentEmployee } from "@/lib/emp-session";

export const Route = createFileRoute("/emp/projects")({
  head: () => ({
    meta: [
      { title: "Projects & Assignments — SeerHR Employee Portal" },
      { name: "description", content: "View the projects you're part of, track your assigned tasks and post progress updates." },
      { property: "og:title", content: "Projects & Assignments — SeerHR Employee Portal" },
      { property: "og:description", content: "See your project memberships and assigned tasks, and submit updates for approval." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: EmpProjects,
});

function EmpProjects() {
  const me = useCurrentEmployee();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <FolderKanban className="h-6 w-6 text-primary" /> Projects & Assignments
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Projects you're part of and tasks assigned to you. Post updates for manager approval.
        </p>
      </div>
      <ProjectsWorkspace scopeEmployeeId={me.id} canManage={false} />
    </div>
  );
}
