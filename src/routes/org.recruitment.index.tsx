import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { ArrowRight, ArrowLeft, UserCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PIPELINE_STAGES, type PipelineStage } from "@/lib/recruitment-data";
import { moveCandidate, useCandidates, useHires } from "@/lib/recruitment-store";

export const Route = createFileRoute("/org/recruitment/")({
  head: () => ({
    meta: [
      { title: "Recruitment Pipeline — SeerHR" },
      { name: "description", content: "Track every candidate from applied to onboarding; reaching onboarding converts them into an employee." },
      { property: "og:title", content: "Recruitment Pipeline — SeerHR" },
      { property: "og:description", content: "Track candidates from applied to onboarding in a single pipeline board." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PipelinePage,
});

function PipelinePage() {
  const candidates = useCandidates();
  const hires = useHires();

  function move(id: string, dir: 1 | -1) {
    const current = candidates.find((c) => c.id === id);
    if (!current) return;
    const idx = PIPELINE_STAGES.indexOf(current.stage);
    const next = PIPELINE_STAGES[idx + dir] as PipelineStage | undefined;
    if (!next) return;
    moveCandidate(id, next);
    if (next === "Onboarding") toast.success(`${current.name} moved to onboarding and converted into an employee`);
    else toast.success(`${current.name} moved to ${next}`);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Recruitment Pipeline</h1>
        <p className="text-sm text-muted-foreground">
          Move candidates across stages. Reaching <span className="font-medium text-foreground">Onboarding</span> converts them into an employee record.
        </p>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="flex min-w-max gap-4">
          {PIPELINE_STAGES.map((stage) => {
            const items = candidates.filter((c) => c.stage === stage);
            return (
              <div key={stage} className="w-[260px] shrink-0 rounded-xl border border-border bg-muted/30 p-3">
                <div className="mb-3 flex items-center justify-between">
                  <div className="text-sm font-semibold">{stage}</div>
                  <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">{items.length}</Badge>
                </div>
                <div className="space-y-2">
                  {items.map((c) => (
                    <Card key={c.id} className="shadow-card"><CardContent className="space-y-2 p-3">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium">{c.name}</div>
                        <div className="truncate text-xs text-muted-foreground">{c.position || c.jobType}</div>
                      </div>
                      <div className="text-[11px] text-muted-foreground">{c.source} · {c.experience || "—"}</div>
                      <div className="flex gap-1">
                        <Button size="sm" variant="outline" className="h-7 px-2" disabled={stage === PIPELINE_STAGES[0]} onClick={() => move(c.id, -1)}>
                          <ArrowLeft className="h-3.5 w-3.5" />
                        </Button>
                        <Button size="sm" className="h-7 flex-1 bg-gradient-emerald px-2 text-white" disabled={stage === "Onboarding"} onClick={() => move(c.id, 1)}>
                          Advance <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </CardContent></Card>
                  ))}
                  {items.length === 0 && <div className="py-6 text-center text-xs text-muted-foreground">No candidates</div>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Card className="shadow-card"><CardContent className="p-6">
        <div className="mb-4 flex items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-emerald text-white"><UserCheck className="h-5 w-5" /></div>
          <div>
            <div className="font-semibold">Converted to Employees</div>
            <div className="text-xs text-muted-foreground">Candidates that reached the onboarding stage.</div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr><th className="p-3 text-left">Employee ID</th><th className="p-3 text-left">Name</th><th className="p-3 text-left">Position</th><th className="p-3 text-left">From Candidate</th></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {hires.map((h) => (
                <tr key={h.empId} className="hover:bg-muted/30">
                  <td className="p-3 font-mono text-xs text-muted-foreground">{h.empId}</td>
                  <td className="p-3 font-medium">{h.name}</td>
                  <td className="p-3 text-muted-foreground">{h.position || "—"}</td>
                  <td className="p-3 font-mono text-xs text-muted-foreground">{h.joinedFrom}</td>
                </tr>
              ))}
              {hires.length === 0 && (
                <tr><td colSpan={4} className="p-10 text-center text-sm text-muted-foreground">No candidates onboarded yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent></Card>
    </div>
  );
}
