import { createFileRoute } from "@tanstack/react-router";
import { ListTodo } from "lucide-react";
import { TaskBoard } from "@/components/tasks/TaskBoard";

export const Route = createFileRoute("/org/tasks")({
  head: () => ({
    meta: [
      { title: "Task Management — SeerHR" },
      { name: "description", content: "Create tasks, assign them to employees and track deadlines, effort and progress." },
      { property: "og:title", content: "Task Management — SeerHR" },
      { property: "og:description", content: "Assign and track employee tasks with priorities, deadlines and effort estimates." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TasksPage,
});

function TasksPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <ListTodo className="h-6 w-6 text-primary" /> Task Management
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Assign work to employees with deadlines, effort estimates, priorities and attachments.
        </p>
      </div>
      <TaskBoard />
    </div>
  );
}
