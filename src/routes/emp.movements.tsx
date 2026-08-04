import { createFileRoute } from "@tanstack/react-router";
import { Repeat, TrendingUp, Building2, LogOut, AlertTriangle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PROMOTIONS, TRANSFERS, RESIGNATIONS } from "@/lib/hr-data";
import { TERMINATIONS, WARNINGS } from "@/lib/employee-cases";
import { useCurrentEmployee } from "@/lib/emp-session";
import { useSharedList } from "@/lib/shared-list";

export const Route = createFileRoute("/emp/movements")({
  head: () => ({ meta: [
    { title: "Appraisals & Transfers — SeerHR Employee Portal" },
    { name: "description", content: "Your promotions, transfers, warnings, resignation and termination records in one timeline." },
    { property: "og:title", content: "Appraisals & Transfers — SeerHR Employee Portal" },
    { property: "og:description", content: "Promotions, transfers and other employment records for employees." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: EmpMovements,
});

function Group({ title, icon: Icon, empty, children }: { title: string; icon: any; empty: boolean; children: React.ReactNode }) {
  return (
    <Card className="shadow-card"><CardContent className="p-5 space-y-3">
      <h2 className="font-semibold flex items-center gap-2"><Icon className="h-4 w-4 text-primary" /> {title}</h2>
      {empty ? <p className="text-sm text-muted-foreground">No records.</p> : children}
    </CardContent></Card>
  );
}

function EmpMovements() {
  const me = useCurrentEmployee();
  // Same shared lists the Org Admin Employee module writes to, so anything the
  // admin creates shows up here immediately.
  const [allPromos] = useSharedList("promotions", PROMOTIONS);
  const [allTransfers] = useSharedList("transfers", TRANSFERS);
  const [allResignations] = useSharedList("resignations", RESIGNATIONS);
  const [allTerminations] = useSharedList("terminations", TERMINATIONS);
  const [allWarnings] = useSharedList("warnings", WARNINGS);

  const promos = allPromos.filter((r) => r.empId === me.id);
  const transfers = allTransfers.filter((r) => r.empId === me.id);
  const resignations = allResignations.filter((r) => r.empId === me.id);
  const terminations = allTerminations.filter((r) => r.empId === me.id);
  const warnings = allWarnings.filter((r) => r.empId === me.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Repeat className="h-6 w-6 text-primary" /> Appraisals & Transfers
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Promotions, transfers, warnings and exit records recorded against your employee ID.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Group title="Promotions" icon={TrendingUp} empty={promos.length === 0}>
          {promos.map((r) => (
            <div key={r.id} className="rounded-lg border border-border p-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{r.from} → {r.to}</span>
                <Badge variant="outline" className="ml-auto">{r.status}</Badge>
              </div>
              <div className="text-xs text-muted-foreground mt-1">Grade {r.grade} · valid {r.validFrom} → {r.validTo}</div>
            </div>
          ))}
        </Group>

        <Group title="Transfers" icon={Building2} empty={transfers.length === 0}>
          {transfers.map((r) => (
            <div key={r.id} className="rounded-lg border border-border p-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{r.fromOffice} → {r.toOffice}</span>
                <Badge variant="outline" className="ml-auto">{r.status}</Badge>
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                Branch {r.branch} · effective {r.effective}{r.roles.length ? ` · roles: ${r.roles.join(", ")}` : ""}
              </div>
            </div>
          ))}
        </Group>

        <Group title="Warnings" icon={AlertTriangle} empty={warnings.length === 0}>
          {warnings.map((r) => (
            <div key={r.id} className="rounded-lg border border-border p-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{r.subject}</span>
                <Badge variant="outline" className="ml-auto">{r.severity}</Badge>
              </div>
              <div className="text-xs text-muted-foreground mt-1">{r.type} · by {r.warningBy} · {r.date}</div>
              {r.description && <p className="text-xs text-muted-foreground mt-1">{r.description}</p>}
            </div>
          ))}
        </Group>

        <Group title="Resignation & termination" icon={LogOut} empty={resignations.length === 0 && terminations.length === 0}>
          {resignations.map((r) => (
            <div key={r.id} className="rounded-lg border border-border p-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Resignation · {r.reason}</span>
                <Badge variant="outline" className="ml-auto">{r.status}</Badge>
              </div>
              <div className="text-xs text-muted-foreground mt-1">Applied {r.appliedOn} · last working day {r.lastWorkingDay}</div>
              {r.decisionReason && <p className="text-xs text-muted-foreground mt-1">{r.decisionReason}</p>}
            </div>
          ))}
          {terminations.map((r) => (
            <div key={r.id} className="rounded-lg border border-border p-3">
              <div className="text-sm font-medium">Termination · {r.type}</div>
              <div className="text-xs text-muted-foreground mt-1">Notice {r.noticeDate} · effective {r.terminationDate}</div>
            </div>
          ))}
        </Group>
      </div>
    </div>
  );
}
