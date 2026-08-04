import { createFileRoute, Link } from "@tanstack/react-router";
import {
  CalendarCheck2, Plane, Wallet, ListTodo, Megaphone, CalendarDays, ArrowRight,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getEmployeeProfile, initials } from "@/lib/employee-directory";
import { useCurrentEmployee, useEmployeeAvatar } from "@/lib/emp-session";
import { useTasks, priorityClass, statusToneClass, dueDateClass, isDelayed } from "@/lib/task-data";
import { HOLIDAYS } from "@/lib/leave-data";
import { ANNOUNCEMENTS } from "@/lib/announcement-data";
import { inr } from "@/lib/finance-data";

export const Route = createFileRoute("/emp/dashboard")({
  head: () => ({ meta: [
    { title: "My Dashboard — SeerHR Employee Portal" },
    { name: "description", content: "Your attendance, leave balance, payslip summary, assigned tasks and company notices in one view." },
    { property: "og:title", content: "My Dashboard — SeerHR Employee Portal" },
    { property: "og:description", content: "Attendance, leave, payroll, tasks and notices for employees." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: EmpDashboard,
});

function Kpi({ label, value, sub, icon: Icon }: { label: string; value: string; sub?: string; icon: any }) {
  return (
    <Card className="shadow-card"><CardContent className="p-4">
      <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        <Icon className="h-3.5 w-3.5" /> {label}
      </div>
      <div className="mt-1.5 text-2xl font-bold tracking-tight">{value}</div>
      {sub && <div className="text-xs text-muted-foreground mt-0.5">{sub}</div>}
    </CardContent></Card>
  );
}

function EmpDashboard() {
  const me = useCurrentEmployee();
  const avatar = useEmployeeAvatar();
  const p = getEmployeeProfile(me.id);
  const tasks = useTasks().filter((t) => t.assignees.includes(me.id));
  const openTasks = tasks.filter((t) => t.status !== "Completed");
  const lastSlip = p.payroll.payslips[0];
  const leaveTotal = p.leave.reduce((s, l) => s + l.total, 0);
  const leaveUsed = p.leave.reduce((s, l) => s + l.used, 0);

  return (
    <div className="space-y-6">
      <Card className="shadow-card overflow-hidden">
        <div className="bg-gradient-emerald p-6 text-white flex flex-wrap items-center gap-4">
          <Avatar className="h-16 w-16 border-2 border-gold/50">
            {avatar && <AvatarImage src={avatar} alt={me.name} />}
            <AvatarFallback className="bg-white/10 text-white text-lg font-semibold">{initials(me.name)}</AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Welcome back, {me.name.split(" ")[0]}</h1>
            <p className="text-sm text-white/70 mt-0.5">
              {me.role} · {me.dept} · {me.branch} · {me.id}
            </p>
          </div>
          <div className="ml-auto flex flex-wrap gap-2">
            <Badge variant="outline" className="border-gold/40 bg-white/10 text-gold">Shift: {p.job.shift}</Badge>
            <Badge variant="outline" className="border-white/25 bg-white/10 text-white">Manager: {p.job.reportingManager}</Badge>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Present days" value={String(p.attendance.present)} sub={`${p.attendance.absent} absent · ${p.attendance.leave} leave`} icon={CalendarCheck2} />
        <Kpi label="Leave balance" value={`${leaveTotal - leaveUsed} days`} sub={`${leaveUsed} of ${leaveTotal} used`} icon={Plane} />
        <Kpi label="Last net pay" value={inr(lastSlip.net)} sub={lastSlip.period} icon={Wallet} />
        <Kpi label="Open tasks" value={String(openTasks.length)} sub={`${tasks.length} assigned in total`} icon={ListTodo} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="shadow-card lg:col-span-2">
          <CardContent className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold flex items-center gap-2"><ListTodo className="h-4 w-4 text-primary" /> My tasks</h2>
              <Link to="/emp/tasks" className="text-sm text-primary hover:underline flex items-center gap-1">View all <ArrowRight className="h-3.5 w-3.5" /></Link>
            </div>
            <div className="space-y-3">
              {openTasks.slice(0, 4).map((t) => (
                <div key={t.id} className="rounded-lg border border-border p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-sm">{t.name}</span>
                    <Badge variant="outline" className={priorityClass(t.priority)}>{t.priority}</Badge>
                    <Badge variant="outline" className={statusToneClass(t)}>{t.status}</Badge>
                    <span className={`ml-auto text-xs ${dueDateClass(t)}`}>
                      Due {t.dueDate}{isDelayed(t) ? " · delayed" : ""}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <Progress value={t.progress} className="h-2 flex-1" />
                    <span className="text-xs font-semibold">{t.progress}%</span>
                  </div>
                </div>
              ))}
              {openTasks.length === 0 && <p className="text-sm text-muted-foreground">No open tasks. Nice work.</p>}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardContent className="p-5 space-y-4">
            <h2 className="font-semibold flex items-center gap-2"><Plane className="h-4 w-4 text-primary" /> Leave balance</h2>
            {p.leave.map((l) => (
              <div key={l.type} className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span>{l.type}</span>
                  <span className="text-muted-foreground">{l.total - l.used} / {l.total} left</span>
                </div>
                <Progress value={(l.used / l.total) * 100} className="h-2" />
              </div>
            ))}
            <Link to="/emp/leave" className="text-sm text-primary hover:underline flex items-center gap-1">Apply for leave <ArrowRight className="h-3.5 w-3.5" /></Link>
          </CardContent>
        </Card>

        <Card className="shadow-card lg:col-span-2">
          <CardContent className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold flex items-center gap-2"><Megaphone className="h-4 w-4 text-primary" /> Notices & circulars</h2>
              <Link to="/emp/notices" className="text-sm text-primary hover:underline flex items-center gap-1">View all <ArrowRight className="h-3.5 w-3.5" /></Link>
            </div>
            {ANNOUNCEMENTS.slice(0, 4).map((a) => (
              <div key={a.id} className="rounded-lg border border-border p-3">
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{a.type}</Badge>
                  <span className="font-medium text-sm">{a.subject}</span>
                  <span className="ml-auto text-xs text-muted-foreground">{a.from}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{a.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardContent className="p-5 space-y-3">
            <h2 className="font-semibold flex items-center gap-2"><CalendarDays className="h-4 w-4 text-primary" /> Upcoming holidays</h2>
            {HOLIDAYS.slice(0, 4).map((h) => (
              <div key={h.id} className="flex items-center gap-3 rounded-lg border border-border p-3">
                <div className="text-center">
                  <div className="text-xs text-muted-foreground">{h.from.slice(5, 7)}/{h.from.slice(2, 4)}</div>
                  <div className="text-lg font-bold leading-none">{h.from.slice(8, 10)}</div>
                </div>
                <div>
                  <div className="text-sm font-medium">{h.name}</div>
                  <div className="text-xs text-muted-foreground">{h.type} · {h.paid ? "Paid" : "Unpaid"}</div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
