import { createFileRoute } from "@tanstack/react-router";
import { ListTodo } from "lucide-react";
import { TaskBoard } from "@/components/tasks/TaskBoard";
import { useCurrentEmployee } from "@/lib/emp-session";

export const Route = createFileRoute("/emp/tasks")({
  head: () => ({ meta: [
    { title: "My Tasks — SeerHR Employee Portal" },
    { name: "description", content: "See the tasks assigned to you, log hours, update progress and post status updates." },
    { property: "og:title", content: "My Tasks — SeerHR Employee Portal" },
    { property: "og:description", content: "Track and update the tasks assigned to you." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: EmpTasks,
});

function EmpTasks() {
  const me = useCurrentEmployee();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <ListTodo className="h-6 w-6 text-primary" /> My Tasks
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Tasks assigned to you. Update status, log hours and post progress notes.
        </p>
      </div>
      <TaskBoard scopeEmployeeId={me.id} canCreate={false} />
    </div>
  );
}
