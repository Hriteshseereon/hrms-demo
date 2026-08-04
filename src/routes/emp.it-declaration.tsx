import { createFileRoute } from "@tanstack/react-router";
import { ClipboardSignature } from "lucide-react";
import { useCurrentEmployee } from "@/lib/emp-session";
import { ItDeclaration } from "@/components/payroll/ItReports";

export const Route = createFileRoute("/emp/it-declaration")({
  head: () => ({ meta: [
    { title: "IT Declaration (Form 12BB) — Seereon HR" },
    { name: "description", content: "Submit your investment declaration — 80C, 80D medical, house property interest, HRA and LTC — and download Form 12BB." },
    { property: "og:title", content: "IT Declaration (Form 12BB) — Seereon HR" },
    { property: "og:description", content: "Declare investments and exemptions for the financial year and download Form 12BB." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: EmpItDeclaration,
});

function EmpItDeclaration() {
  const me = useCurrentEmployee();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <ClipboardSignature className="h-6 w-6 text-primary" /> IT Declaration
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Declare your investments and exemptions for the year. Payroll locks declarations once the window closes.
        </p>
      </div>
      <ItDeclaration emp={me} />
    </div>
  );
}
