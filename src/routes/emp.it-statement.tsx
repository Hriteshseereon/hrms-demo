import { createFileRoute } from "@tanstack/react-router";
import { ScrollText } from "lucide-react";
import { useCurrentEmployee } from "@/lib/emp-session";
import { ItStatement } from "@/components/payroll/ItReports";

export const Route = createFileRoute("/emp/it-statement")({
  head: () => ({ meta: [
    { title: "IT Statement — Seereon HR" },
    { name: "description", content: "Your income tax computation statement, section A to R — gross salary, deductions, taxable income and tax paid till date." },
    { property: "og:title", content: "IT Statement — Seereon HR" },
    { property: "og:description", content: "Section-wise income tax computation statement for the selected financial year." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: EmpItStatement,
});

function EmpItStatement() {
  const me = useCurrentEmployee();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <ScrollText className="h-6 w-6 text-primary" /> IT Statement
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Section-wise tax computation for the financial year — expand any section to see its components.
        </p>
      </div>
      <ItStatement emp={me} />
    </div>
  );
}
