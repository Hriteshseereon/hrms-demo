import { createFileRoute } from "@tanstack/react-router";
import { Plane } from "lucide-react";
import { Tabs, TabsContent, TabsTrigger } from "@/components/ui/tabs";
import { ScrollTabsList } from "@/components/shell/ScrollTabs";
import { LeaveTypesTab } from "@/components/leave/LeaveTypesTab";
import { LeaveApplicationsTab } from "@/components/leave/LeaveApplicationsTab";
import { LeaveBalanceTab } from "@/components/leave/LeaveBalanceTab";

export const Route = createFileRoute("/org/leave")({
  head: () => ({
    meta: [
      { title: "Leave Management — SeerHR" },
      { name: "description", content: "Leave types, employee leave applications with approvals, and remaining leave balances." },
      { property: "og:title", content: "Leave Management — SeerHR" },
      { property: "og:description", content: "Leave types, employee leave applications with approvals, and remaining leave balances." },
    ],
  }),
  component: LeavePage,
});

function LeavePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Plane className="h-6 w-6 text-primary" /> Leave Management
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Configure leave types, approve employee requests and track balances.
        </p>
      </div>

      <Tabs defaultValue="applications">
        <ScrollTabsList>
          <TabsTrigger value="types">Leave Types</TabsTrigger>
          <TabsTrigger value="applications">Leave Applications</TabsTrigger>
          <TabsTrigger value="balance">Balance Leave</TabsTrigger>
        </ScrollTabsList>
        <TabsContent value="types" className="pt-4"><LeaveTypesTab /></TabsContent>
        <TabsContent value="applications" className="pt-4"><LeaveApplicationsTab /></TabsContent>
        <TabsContent value="balance" className="pt-4"><LeaveBalanceTab /></TabsContent>
      </Tabs>
    </div>
  );
}
