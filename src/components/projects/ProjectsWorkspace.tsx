import { useMemo, useState } from "react";
import {
  FolderKanban, Plus, Users, ListTodo, Clock3, CheckCircle2, AlarmClock,
  Download, FileText, MessageSquareText,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsTrigger } from "@/components/ui/tabs";
import { ScrollTabsList } from "@/components/shell/ScrollTabs";
import {
  Dialog, DialogContent, DialogTrigger,
} from "@/components/ui/dialog";
import {
  useProjects, useProjectTasks, deleteProject,
  projectStatusClass, projectPriorityClass, taskStatusClass, approvalClass, taskDueClass, isOverdue,
  type Project, type ProjectTask,
} from "@/lib/project-data";
import { exportCsv, exportReportPdf } from "@/lib/export-utils";
import { useCurrentUser } from "@/lib/auth-session";
import { Kpi, nameOf } from "./project-shared";
import { NewProjectDialog, EditProjectDialog, MembersDialog } from "./ProjectDialogs";
import {
  NewTaskDialog, EditTaskDialog, TaskDetailView, PostUpdateDialog, PendingUpdateRow,
} from "./TaskDialogs";

export function ProjectsWorkspace({
  scopeEmployeeId, canManage = false,
}: { scopeEmployeeId?: string; canManage?: boolean }) {
  const me = useCurrentUser();
  const allProjects = useProjects();
  const allTasks = useProjectTasks();

  const projects = useMemo(
    () => (scopeEmployeeId ? allProjects.filter((p) => p.members.some((m) => m.empId === scopeEmployeeId)) : allProjects),
    [allProjects, scopeEmployeeId],
  );
  const tasks = useMemo(
    () => (scopeEmployeeId ? allTasks.filter((t) => t.assignees.includes(scopeEmployeeId)) : allTasks),
    [allTasks, scopeEmployeeId],
  );

  const [tab, setTab] = useState("projects");
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const [newTaskOpen, setNewTaskOpen] = useState(false);
  const [projectDetail, setProjectDetail] = useState<Project | null>(null);
  const [membersProject, setMembersProject] = useState<Project | null>(null);
  const [editProject, setEditProject] = useState<Project | null>(null);
  const [taskDetail, setTaskDetail] = useState<ProjectTask | null>(null);
  const [editTask, setEditTask] = useState<ProjectTask | null>(null);
  const [postUpdateTask, setPostUpdateTask] = useState<ProjectTask | null>(null);

  const [taskStatusFilter, setTaskStatusFilter] = useState("all");
  const [taskProjectFilter, setTaskProjectFilter] = useState("all");

  const filteredTasks = tasks.filter((t) =>
    (taskStatusFilter === "all" || t.status === taskStatusFilter) &&
    (taskProjectFilter === "all" || (taskProjectFilter === "misc" ? t.projectId === null : t.projectId === taskProjectFilter)));

  const pendingUpdates = tasks.filter((t) => t.approval === "Pending");

  const taskKpi = {
    total: tasks.length,
    active: tasks.filter((t) => t.status === "In Progress").length,
    done: tasks.filter((t) => t.status === "Completed").length,
    overdue: tasks.filter(isOverdue).length,
  };

  const projectKpi = {
    total: projects.length,
    active: projects.filter((p) => p.status === "Active").length,
    completed: projects.filter((p) => p.status === "Completed").length,
  };

  const taskColumns = ["Task", "Project", "Assignees", "Priority", "Start", "Due", "Est. hrs", "Logged hrs", "Progress %", "Status", "Approval"];
  const taskReportRows: (string | number)[][] = filteredTasks.map((t) => [
    t.id, t.projectId ? (allProjects.find((p) => p.id === t.projectId)?.name ?? t.projectId) : "Miscellaneous",
    t.assignees.map(nameOf).join(", "), t.priority, t.startDate, t.dueDate,
    t.estimatedHours, t.loggedHours, Math.round(t.progress), t.status, t.approval,
  ]);

  function downloadTasksPdf() {
    const ok = exportReportPdf({
      title: "Projects & Assignments — Task Register",
      subtitle: scopeEmployeeId ? `Tasks assigned to ${nameOf(scopeEmployeeId)}` : "All project and miscellaneous tasks",
      filters: [
        { label: "Status", value: taskStatusFilter === "all" ? "All statuses" : taskStatusFilter },
        { label: "Project", value: taskProjectFilter === "all" ? "All projects" : taskProjectFilter === "misc" ? "Miscellaneous" : (allProjects.find((p) => p.id === taskProjectFilter)?.name ?? taskProjectFilter) },
      ],
      summary: [
        { label: "Total", value: String(taskKpi.total) },
        { label: "In progress", value: String(taskKpi.active) },
        { label: "Completed", value: String(taskKpi.done) },
        { label: "Overdue", value: String(taskKpi.overdue) },
      ],
      columns: taskColumns, rows: taskReportRows,
    });
    if (ok) toast.success("Task register PDF ready in the print dialog");
    else toast.error("Allow pop-ups to generate the PDF");
  }

  return (
    <Tabs value={tab} onValueChange={setTab} className="space-y-6">
      <ScrollTabsList>
        <TabsTrigger value="projects"><FolderKanban className="h-4 w-4" /> Projects</TabsTrigger>
        <TabsTrigger value="tasks"><ListTodo className="h-4 w-4" /> Tasks</TabsTrigger>
        <TabsTrigger value="updates"><MessageSquareText className="h-4 w-4" /> Updates {pendingUpdates.length > 0 && <Badge variant="outline" className="ml-1">{pendingUpdates.length}</Badge>}</TabsTrigger>
      </ScrollTabsList>

      <TabsContent value="projects" className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <Kpi label="Total Projects" value={String(projectKpi.total)} icon={FolderKanban} />
          <Kpi label="Active" value={String(projectKpi.active)} icon={Clock3} />
          <Kpi label="Completed" value={String(projectKpi.completed)} icon={CheckCircle2} />
        </div>

        {canManage && (
          <div className="flex justify-end">
            <Dialog open={newProjectOpen} onOpenChange={setNewProjectOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="bg-gradient-emerald text-white shadow-premium"><Plus className="h-4 w-4" /> New Project</Button>
              </DialogTrigger>
              <NewProjectDialog onDone={() => setNewProjectOpen(false)} />
            </Dialog>
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => (
            <Card key={p.id} className="shadow-card cursor-pointer hover:shadow-premium transition" onClick={() => setProjectDetail(p)}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold truncate">{p.name}</div>
                    <div className="text-xs text-muted-foreground">{p.id} · {p.code} · {p.client}</div>
                  </div>
                  <Badge variant="outline" className={projectStatusClass(p.status)}>{p.status}</Badge>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2">{p.description}</p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="outline" className={projectPriorityClass(p.priority)}>{p.priority}</Badge>
                  <Badge variant="outline"><Users className="h-3 w-3 mr-1" />{p.members.length}</Badge>
                  <span className="text-xs text-muted-foreground">{p.startDate} → {p.endDate}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Progress value={p.progress} className="h-2 flex-1" />
                  <span className="text-xs font-semibold">{p.progress}%</span>
                </div>
              </CardContent>
            </Card>
          ))}
          {projects.length === 0 && (
            <div className="col-span-full py-10 text-center text-sm text-muted-foreground">No projects to show.</div>
          )}
        </div>
      </TabsContent>

      <TabsContent value="tasks" className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Kpi label="Total Tasks" value={String(taskKpi.total)} icon={ListTodo} />
          <Kpi label="In Progress" value={String(taskKpi.active)} icon={Clock3} />
          <Kpi label="Completed" value={String(taskKpi.done)} icon={CheckCircle2} />
          <Kpi label="Overdue" value={String(taskKpi.overdue)} icon={AlarmClock} />
        </div>

        <Card className="shadow-card">
          <CardContent className="p-4 flex flex-wrap items-center gap-3">
            <Select value={taskStatusFilter} onValueChange={setTaskStatusFilter}>
              <SelectTrigger className="w-[170px]"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {["Not Started", "In Progress", "On Hold", "Completed"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={taskProjectFilter} onValueChange={setTaskProjectFilter}>
              <SelectTrigger className="w-[220px]"><SelectValue placeholder="Project" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All projects</SelectItem>
                <SelectItem value="misc">Miscellaneous</SelectItem>
                {allProjects.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <div className="ml-auto flex items-center gap-3">
              <span className="text-xs text-muted-foreground">{filteredTasks.length} of {tasks.length}</span>
              <Button size="sm" variant="outline" onClick={() => { exportCsv("project-tasks", taskColumns, taskReportRows); toast.success("CSV exported"); }}>
                <Download className="h-4 w-4" /> CSV
              </Button>
              <Button size="sm" variant="outline" onClick={downloadTasksPdf}>
                <FileText className="h-4 w-4" /> PDF
              </Button>
              {canManage && (
                <Dialog open={newTaskOpen} onOpenChange={setNewTaskOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="bg-gradient-emerald text-white shadow-premium"><Plus className="h-4 w-4" /> New Task</Button>
                  </DialogTrigger>
                  <NewTaskDialog projects={allProjects} currentUser={me.name} onDone={() => setNewTaskOpen(false)} />
                </Dialog>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="p-3 text-left">Task</th>
                  <th className="p-3 text-left">Project</th>
                  <th className="p-3 text-left">Assignees</th>
                  <th className="p-3 text-left">Priority</th>
                  <th className="p-3 text-left">Due</th>
                  <th className="p-3 text-left">Est. / Logged</th>
                  <th className="p-3 text-left">Progress</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-left">Approval</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredTasks.map((t) => {
                  const project = allProjects.find((p) => p.id === t.projectId);
                  return (
                    <tr key={t.id} onClick={() => setTaskDetail(t)} className="hover:bg-muted/30 transition cursor-pointer">
                      <td className="p-3 max-w-[280px]">
                        <div className="font-semibold">{t.name}</div>
                        <div className="text-xs text-muted-foreground truncate">{t.id} · {t.description}</div>
                      </td>
                      <td className="p-3 text-xs text-muted-foreground">{project ? project.name : "Miscellaneous"}</td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-1">
                          {t.assignees.map((a) => <Badge key={a} variant="outline" className="text-[10px]">{nameOf(a)}</Badge>)}
                        </div>
                      </td>
                      <td className="p-3"><Badge variant="outline" className={projectPriorityClass(t.priority)}>{t.priority}</Badge></td>
                      <td className="p-3 whitespace-nowrap">
                        <div className={taskDueClass(t)}>{t.dueDate}{isOverdue(t) ? " · delayed" : ""}</div>
                      </td>
                      <td className="p-3 whitespace-nowrap">{t.estimatedHours} h / <span className="text-muted-foreground">{t.loggedHours} h</span></td>
                      <td className="p-3 min-w-[140px]">
                        <div className="flex items-center gap-2">
                          <Progress value={t.progress} className="h-2 flex-1" />
                          <span className="text-xs font-semibold">{t.progress}%</span>
                        </div>
                      </td>
                      <td className="p-3"><Badge variant="outline" className={taskStatusClass(t.status)}>{t.status}</Badge></td>
                      <td className="p-3"><Badge variant="outline" className={approvalClass(t.approval)}>{t.approval}</Badge></td>
                    </tr>
                  );
                })}
                {filteredTasks.length === 0 && (
                  <tr><td colSpan={9} className="p-8 text-center text-sm text-muted-foreground">No tasks match the current filters.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </TabsContent>

      <TabsContent value="updates" className="space-y-4">
        {pendingUpdates.length === 0 && (
          <div className="py-10 text-center text-sm text-muted-foreground">No pending updates awaiting approval.</div>
        )}
        {tasks.filter((t) => t.updates.length > 0).map((t) => {
          const project = allProjects.find((p) => p.id === t.projectId);
          if (t.approval === "Pending" && canManage) {
            return <PendingUpdateRow key={t.id} task={t} project={project} onDecided={() => {}} />;
          }
          const latest = t.updates[0];
          return (
            <Card key={t.id} className="shadow-card">
              <CardContent className="p-4 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-semibold text-sm">{t.name}</div>
                    <div className="text-xs text-muted-foreground">{t.id} · {project ? project.name : "Miscellaneous"}</div>
                  </div>
                  <Badge variant="outline" className={approvalClass(t.approval)}>{t.approval}</Badge>
                </div>
                {latest && (
                  <div className="text-sm">
                    <div className="text-muted-foreground">{latest.at} · {latest.by}</div>
                    <div>{latest.note}</div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </TabsContent>

      {/* Project detail dialog */}
      <Dialog open={!!projectDetail} onOpenChange={(o) => !o && setProjectDetail(null)}>
        <DialogContent className="sm:max-w-3xl max-h-[88vh] overflow-y-auto">
          {projectDetail && (() => {
            const p = allProjects.find((x) => x.id === projectDetail.id) ?? projectDetail;
            const projTasks = allTasks.filter((t) => t.projectId === p.id);
            return (
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-lg font-semibold">{p.name}</div>
                    <div className="text-xs text-muted-foreground">{p.id} · {p.code} · {p.client}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={projectStatusClass(p.status)}>{p.status}</Badge>
                    <Badge variant="outline" className={projectPriorityClass(p.priority)}>{p.priority}</Badge>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{p.description}</p>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div><div className="text-[11px] uppercase tracking-wider text-muted-foreground">Manager</div><div className="text-sm font-medium mt-0.5">{p.manager}</div></div>
                  <div><div className="text-[11px] uppercase tracking-wider text-muted-foreground">Timeline</div><div className="text-sm font-medium mt-0.5">{p.startDate} → {p.endDate}</div></div>
                  <div><div className="text-[11px] uppercase tracking-wider text-muted-foreground">Progress</div><div className="text-sm font-medium mt-0.5">{p.progress}%</div></div>
                </div>
                {canManage && (
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" onClick={() => setMembersProject(p)}><Users className="h-4 w-4" /> Team Members</Button>
                    <Button size="sm" variant="outline" onClick={() => setEditProject(p)}>Edit Project</Button>
                    <Button size="sm" variant="outline" className="text-destructive" onClick={() => { deleteProject(p.id); toast.success("Project deleted"); setProjectDetail(null); }}>Delete</Button>
                  </div>
                )}
                <div className="space-y-2">
                  <div className="text-sm font-semibold flex items-center gap-2"><Users className="h-4 w-4" /> Team</div>
                  <div className="flex flex-wrap gap-1.5">
                    {p.members.map((m) => <Badge key={m.empId} variant="outline">{m.name} · {m.role}</Badge>)}
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-sm font-semibold">Tasks in this project</div>
                  {projTasks.length === 0 && <div className="text-sm text-muted-foreground">No tasks yet.</div>}
                  {projTasks.map((t) => (
                    <div key={t.id} className="flex items-center justify-between gap-2 rounded-lg border border-border p-3 cursor-pointer hover:bg-muted/30" onClick={() => setTaskDetail(t)}>
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{t.name}</div>
                        <div className="text-xs text-muted-foreground">{t.assignees.map(nameOf).join(", ")}</div>
                      </div>
                      <Badge variant="outline" className={taskStatusClass(t.status)}>{t.status}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>

      <Dialog open={!!membersProject} onOpenChange={(o) => !o && setMembersProject(null)}>
        {membersProject && <MembersDialog project={allProjects.find((p) => p.id === membersProject.id) ?? membersProject} onDone={() => setMembersProject(null)} />}
      </Dialog>

      <Dialog open={!!editProject} onOpenChange={(o) => !o && setEditProject(null)}>
        {editProject && <EditProjectDialog project={editProject} onDone={() => setEditProject(null)} />}
      </Dialog>

      <Dialog open={!!editTask} onOpenChange={(o) => !o && setEditTask(null)}>
        {editTask && <EditTaskDialog task={editTask} projects={allProjects} onDone={() => setEditTask(null)} />}
      </Dialog>

      <Dialog open={!!postUpdateTask} onOpenChange={(o) => !o && setPostUpdateTask(null)}>
        {postUpdateTask && <PostUpdateDialog task={postUpdateTask} empName={me.name} onDone={() => setPostUpdateTask(null)} />}
      </Dialog>

      <Dialog open={!!taskDetail} onOpenChange={(o) => !o && setTaskDetail(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[88vh] overflow-y-auto">
          {taskDetail && (() => {
            const t = allTasks.find((x) => x.id === taskDetail.id) ?? taskDetail;
            const project = allProjects.find((p) => p.id === t.projectId);
            const isAssignee = scopeEmployeeId ? t.assignees.includes(scopeEmployeeId) : true;
            return (
              <div className="space-y-4">
                <TaskDetailView task={t} project={project} selfView={!!scopeEmployeeId} currentUser={me.name} />
                <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
                  {!scopeEmployeeId && canManage && (
                    <Button size="sm" variant="outline" onClick={() => setEditTask(t)}>Edit Task</Button>
                  )}
                  {isAssignee && (
                    <Button size="sm" className="bg-gradient-emerald text-white" onClick={() => setPostUpdateTask(t)}>Post Update</Button>
                  )}
                  {canManage && t.approval === "Pending" && (
                    <span className="text-xs text-muted-foreground self-center">Approve/reject this update from the Updates tab.</span>
                  )}
                </div>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>
    </Tabs>
  );
}
