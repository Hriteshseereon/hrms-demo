import { useMemo } from "react";
import { Network, Crown, Mail, Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useManagerMap } from "@/lib/manager-data";
import { buildOrgTree, pathToNode, visibleContactIds, type OrgNode } from "@/lib/org-hierarchy";
import { initials, type Employee } from "@/lib/employee-directory";

function NodeCard({ node, highlight, onPath, showContact }: {
  node: OrgNode; highlight: boolean; onPath: boolean; showContact: boolean;
}) {
  return (
    <div
      className={cn(
        "relative inline-flex min-w-[190px] flex-col gap-0.5 rounded-xl border px-3.5 py-2.5 text-left shadow-card transition",
        highlight
          ? "border-gold bg-gradient-emerald text-white shadow-premium ring-2 ring-gold/60"
          : onPath
            ? "border-primary/40 bg-primary/5"
            : "border-border bg-card",
      )}
    >
      <div className="flex items-center gap-2">
        <span className={cn(
          "grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10px] font-bold",
          highlight ? "bg-white/20 text-white" : "bg-muted text-muted-foreground",
        )}>
          {node.isEmployee ? initials(node.name) : <Crown className="h-3.5 w-3.5" />}
        </span>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">{node.name}</div>
          <div className={cn("truncate text-[11px]", highlight ? "text-white/75" : "text-muted-foreground")}>
            {node.title}
          </div>
        </div>
      </div>
      {(node.dept || node.branch) && (
        <div className={cn("pl-9 text-[10px]", highlight ? "text-white/70" : "text-muted-foreground")}>
          {[node.dept, node.branch].filter(Boolean).join(" · ")}
        </div>
      )}
      {showContact && (node.email || node.phone) && (
        <div className={cn(
          "mt-1 space-y-0.5 border-t pl-9 pt-1 text-[10px]",
          highlight ? "border-white/25 text-white/85" : "border-border text-muted-foreground",
        )}>
          {node.email && (
            <div className="flex items-center gap-1 truncate">
              <Mail className="h-3 w-3 shrink-0" /> <span className="truncate">{node.email}</span>
            </div>
          )}
          {node.phone && (
            <div className="flex items-center gap-1 truncate">
              <Phone className="h-3 w-3 shrink-0" /> <span className="truncate">{node.phone}</span>
            </div>
          )}
        </div>
      )}
      {highlight && (
        <Badge variant="outline" className="absolute -top-2 right-2 border-gold bg-gold text-[10px] text-[oklch(0.2_0.02_85)]">
          You are here
        </Badge>
      )}
    </div>
  );
}

function Branch({ node, targetId, path, contactIds }: {
  node: OrgNode; targetId: string; path: string[]; contactIds: Set<string>;
}) {
  return (
    <li className="relative flex flex-col items-center">
      <NodeCard
        node={node}
        highlight={node.id === targetId}
        onPath={path.includes(node.id)}
        showContact={contactIds.has(node.id)}
      />
      {node.children.length > 0 && (
        <>
          <span className="h-5 w-px bg-border" />
          <ul className="relative flex gap-6 pt-5 before:absolute before:left-1/2 before:top-0 before:h-px before:w-[calc(100%-11rem)] before:-translate-x-1/2 before:bg-border">
            {node.children.map((c) => (
              <div key={c.id} className="relative flex flex-col items-center">
                <span className="absolute -top-5 h-5 w-px bg-border" />
                <ul><Branch node={c} targetId={targetId} path={path} contactIds={contactIds} /></ul>
              </div>
            ))}
          </ul>
        </>
      )}
    </li>
  );
}

/** Full organization chart with the selected employee highlighted. */
export function HierarchyTab({ employee }: { employee: Employee }) {
  const map = useManagerMap();
  const tree = useMemo(() => buildOrgTree(map), [map]);
  const path = useMemo(() => pathToNode(tree, employee.id), [tree, employee.id]);
  const contactIds = useMemo(() => visibleContactIds(tree, employee.id), [tree, employee.id]);

  return (
    <Card className="shadow-card">
      <CardContent className="p-5 space-y-4">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Network className="h-4 w-4 text-primary" /> Organization hierarchy
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Reporting line from the Board of Directors down to every team. Contact details are
            visible for {employee.name} and everyone in their reporting line.
            {path.length > 1 && ` ${employee.name} sits at level ${path.length} of the structure.`}
          </p>
        </div>

        {path.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {path.map((id, i) => {
              const label = findLabel(tree, id);
              return (
                <span key={id} className="flex items-center gap-1.5">
                  <Badge variant="outline" className={i === path.length - 1
                    ? "border-gold/50 bg-gold/15 text-[oklch(0.35_0.08_85)]"
                    : "border-primary/30 bg-primary/10 text-primary"}>{label}</Badge>
                  {i < path.length - 1 && <span className="text-muted-foreground">›</span>}
                </span>
              );
            })}
          </div>
        )}

        <div className="overflow-x-auto pb-4">
          <ul className="flex min-w-max justify-center px-4 pt-2">
            <Branch node={tree} targetId={employee.id} path={path} contactIds={contactIds} />
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

function findLabel(node: OrgNode, id: string): string {
  if (node.id === id) return node.name;
  for (const c of node.children) {
    const l = findLabel(c, id);
    if (l) return l;
  }
  return "";
}
