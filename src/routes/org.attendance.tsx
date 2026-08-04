import { createFileRoute } from "@tanstack/react-router";
import { Clock } from "lucide-react";
import { Tabs, TabsContent, TabsTrigger } from "@/components/ui/tabs";
import { ScrollTabsList } from "@/components/shell/ScrollTabs";
import { AttendanceLogTab } from "@/components/attendance/AttendanceLogTab";
import { ShiftsTab } from "@/components/attendance/ShiftsTab";
import { WorkHoursTab } from "@/components/attendance/WorkHoursTab";
import { PenaltyConfigTab } from "@/components/attendance/PenaltyConfigTab";
import { useCurrentUser } from "@/lib/auth-session";


export const Route = createFileRoute("/org/attendance")({
  head: () => ({
    meta: [
      { title: "Attendance — SeerHR" },
      { name: "description", content: "Track employee attendance in present/absent/leave format and manage shift timings." },
      { property: "og:title", content: "Attendance — SeerHR" },
      { property: "og:description", content: "Track employee attendance in present/absent/leave format and manage shift timings." },
    ],
  }),
  component: AttendancePage,
});

function AttendancePage() {
  // Shift and penalty configuration is platform administration — Managers only
  // ever see the attendance register for their own reporting line.
  const user = useCurrentUser();
  const canConfigure = user.role !== "Manager";
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Clock className="h-6 w-6 text-primary" /> Attendance
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {canConfigure
            ? "Day, week and month-wise P/A/L register with shift configuration."
            : "Day, week and month-wise P/A/L register for your reporting line."}
        </p>
      </div>

      <Tabs defaultValue="log">
        <ScrollTabsList>
          <TabsTrigger value="log">Attendance</TabsTrigger>
          <TabsTrigger value="hours">Work Hours & Overtime</TabsTrigger>
          {canConfigure && <TabsTrigger value="shifts">Shift Management</TabsTrigger>}
          {canConfigure && <TabsTrigger value="rules">Penalty & Overtime Rules</TabsTrigger>}
        </ScrollTabsList>
        <TabsContent value="log" className="pt-4"><AttendanceLogTab /></TabsContent>
        <TabsContent value="hours" className="pt-4"><WorkHoursTab /></TabsContent>
        {canConfigure && <TabsContent value="shifts" className="pt-4"><ShiftsTab /></TabsContent>}
        {canConfigure && <TabsContent value="rules" className="pt-4"><PenaltyConfigTab /></TabsContent>}
      </Tabs>

    </div>
  );
}
