import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { FileBarChart } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EMPLOYEES } from "@/lib/employee-directory";
import { PfYtdStatement, YtdSummary } from "@/components/payroll/YtdReport";
import { ItDeclaration, ItStatement } from "@/components/payroll/ItReports";

export const Route = createFileRoute("/org/payroll-reports")({
  head: () => ({ meta: [
    { title: "Payroll Reports — YTD, PF & IT — Seereon HR" },
    { name: "description", content: "HR and finance view of every employee's YTD payroll report, PF statement, IT statement and Form 12BB declaration." },
    { property: "og:title", content: "Payroll Reports — YTD, PF & IT — Seereon HR" },
    { property: "og:description", content: "Employee-wise YTD, PF, IT statement and declaration oversight for HR and finance." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: PayrollReports,
});

const SEEREON = EMPLOYEES.filter((e) => e.id.startsWith("SRN-"));

function PayrollReports() {
  const [empId, setEmpId] = useState(SEEREON[5]?.id ?? SEEREON[0].id);
  const emp = SEEREON.find((e) => e.id === empId) ?? SEEREON[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <FileBarChart className="h-6 w-6 text-primary" /> Payroll Reports
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Pick an employee to review their YTD payroll, PF contributions, IT statement and investment declaration.
        </p>
      </div>

      <Card className="shadow-card">
        <CardContent className="flex flex-wrap items-end gap-4 p-5">
          <div className="space-y-1.5">
            <Label htmlFor="emp">Employee</Label>
            <Select value={empId} onValueChange={setEmpId}>
              <SelectTrigger id="emp" className="w-[300px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                {SEEREON.map((e) => (
                  <SelectItem key={e.id} value={e.id}>{e.name} · {e.id} · {e.role}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="text-sm text-muted-foreground">
            {emp.dept} · {emp.branch} · {emp.status}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="ytd">
        <TabsList className="flex-wrap">
          <TabsTrigger value="ytd">YTD Report</TabsTrigger>
          <TabsTrigger value="pf">PF YTD Statement</TabsTrigger>
          <TabsTrigger value="its">IT Statement</TabsTrigger>
          <TabsTrigger value="itd">IT Declaration</TabsTrigger>
        </TabsList>
        <TabsContent value="ytd" className="mt-5"><YtdSummary emp={emp} /></TabsContent>
        <TabsContent value="pf" className="mt-5"><PfYtdStatement emp={emp} /></TabsContent>
        <TabsContent value="its" className="mt-5"><ItStatement emp={emp} /></TabsContent>
        <TabsContent value="itd" className="mt-5"><ItDeclaration emp={emp} readOnly /></TabsContent>
      </Tabs>
    </div>
  );
}
