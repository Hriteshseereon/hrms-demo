import { createFileRoute } from "@tanstack/react-router";
import { BarChart3 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCurrentEmployee } from "@/lib/emp-session";
import { YtdSummary, PfYtdStatement } from "@/components/payroll/YtdReport";

export const Route = createFileRoute("/emp/ytd")({
  head: () => ({ meta: [
    { title: "YTD Reports & PF Statement — Seereon HR" },
    { name: "description", content: "Transparent year-to-date payroll report and PF YTD statement for the financial year you select." },
    { property: "og:title", content: "YTD Reports & PF Statement — Seereon HR" },
    { property: "og:description", content: "Month-by-month income, deductions, days and net pay plus PF contributions." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: EmpYtd,
});

function EmpYtd() {
  const me = useCurrentEmployee();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <BarChart3 className="h-6 w-6 text-primary" /> YTD Reports
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Your full year-to-date payroll transparency — income, deductions, days worked, net pay and PF contributions.
        </p>
      </div>

      <Tabs defaultValue="ytd">
        <TabsList>
          <TabsTrigger value="ytd">YTD Report</TabsTrigger>
          <TabsTrigger value="pf">PF YTD Statement</TabsTrigger>
        </TabsList>
        <TabsContent value="ytd" className="mt-5"><YtdSummary emp={me} /></TabsContent>
        <TabsContent value="pf" className="mt-5"><PfYtdStatement emp={me} /></TabsContent>
      </Tabs>
    </div>
  );
}
