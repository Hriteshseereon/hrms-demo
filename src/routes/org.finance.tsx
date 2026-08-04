import { createFileRoute } from "@tanstack/react-router";
import { useSharedList } from "@/lib/shared-list";
import { useState } from "react";
import { DollarSign, FileText, Wallet } from "lucide-react";
import { Tabs, TabsContent, TabsTrigger } from "@/components/ui/tabs";
import { ScrollTabsList } from "@/components/shell/ScrollTabs";
import { PayrollTab } from "@/components/finance/PayrollTab";
import { PayslipsTab } from "@/components/finance/PayslipsTab";
import { LoansTab } from "@/components/finance/LoansTab";
import { PAYROLL_RUNS, type PayrollRun } from "@/lib/finance-data";

export const Route = createFileRoute("/org/finance")({
  head: () => ({
    meta: [
      { title: "Finance & Accounts — SeerHR" },
      { name: "description", content: "Run payroll, auto-generate branded payslips and manage employee loans in one place." },
      { property: "og:title", content: "Finance & Accounts — SeerHR" },
      { property: "og:description", content: "Run payroll, auto-generate branded payslips and manage employee loans in one place." },
    ],
  }),
  component: FinancePage,
});

function FinancePage() {
  const [runs, setRuns] = useSharedList<PayrollRun>("payroll-runs", PAYROLL_RUNS);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <DollarSign className="h-6 w-6 text-primary" /> Finance &amp; Accounts
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Payroll runs, generated payslips and employee loans across the organization.
        </p>
      </div>

      <Tabs defaultValue="payroll">
        <ScrollTabsList>
          <TabsTrigger value="payroll"><DollarSign className="h-4 w-4" /> Payroll</TabsTrigger>
          <TabsTrigger value="payslips"><FileText className="h-4 w-4" /> Payslips</TabsTrigger>
          <TabsTrigger value="loans"><Wallet className="h-4 w-4" /> Employee Loans</TabsTrigger>
        </ScrollTabsList>
        <TabsContent value="payroll" className="pt-4">
          <PayrollTab runs={runs} onRun={(r) => setRuns((p) => [r, ...p])} />
        </TabsContent>
        <TabsContent value="payslips" className="pt-4"><PayslipsTab runs={runs} /></TabsContent>
        <TabsContent value="loans" className="pt-4"><LoansTab /></TabsContent>
      </Tabs>
    </div>
  );
}
