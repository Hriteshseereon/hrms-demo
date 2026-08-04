import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Megaphone, Paperclip, CalendarRange, Download, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsTrigger } from "@/components/ui/tabs";
import { ScrollTabsList } from "@/components/shell/ScrollTabs";
import { ANNOUNCEMENTS, ANNOUNCEMENT_TYPES, ANNOUNCEMENT_TONE, type Announcement } from "@/lib/announcement-data";
import { useSharedList } from "@/lib/shared-list";
import { acknowledge, hasAcknowledged, useAcks } from "@/lib/ack-data";
import { useCurrentEmployee } from "@/lib/emp-session";

export const Route = createFileRoute("/emp/notices")({
  head: () => ({ meta: [
    { title: "Notices & Circulars — SeerHR Employee Portal" },
    { name: "description", content: "Company announcements, notices, events and circulars — view, download and acknowledge each one." },
    { property: "og:title", content: "Notices & Circulars — SeerHR Employee Portal" },
    { property: "og:description", content: "Stay updated with company notices, events and circulars and record your acknowledgement." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: EmpNotices,
});

function EmpNotices() {
  const me = useCurrentEmployee();
  const [filter, setFilter] = useState("all");
  // Shared with the Org Admin Announcements module.
  const [all] = useSharedList<Announcement>("announcements", ANNOUNCEMENTS);
  const acks = useAcks();
  const rows = all.filter((a) => filter === "all" || a.type === filter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Megaphone className="h-6 w-6 text-primary" /> Notices &amp; Circulars
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Announcements, notices, events and circulars published for your organization. Acknowledge the ones that need it.
        </p>
      </div>

      <Tabs value={filter} onValueChange={setFilter}>
        <ScrollTabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          {ANNOUNCEMENT_TYPES.map((t) => <TabsTrigger key={t} value={t}>{t}s</TabsTrigger>)}
        </ScrollTabsList>
      </Tabs>

      <div className="grid gap-4 md:grid-cols-2">
        {rows.map((a) => {
          const done = hasAcknowledged(a.id, me.id, acks);
          const at = acks.find((x) => x.announcementId === a.id && x.empId === me.id)?.acknowledgedAt;
          return (
            <Card key={a.id} className="shadow-card"><CardContent className="p-5 space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className={ANNOUNCEMENT_TONE[a.type]}>{a.type}</Badge>
                {done && (
                  <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">
                    <CheckCircle2 className="h-3 w-3" /> Acknowledged
                  </Badge>
                )}
                <span className="text-xs text-muted-foreground ml-auto">{a.id}</span>
              </div>
              <h2 className="font-semibold">{a.subject}</h2>
              <p className="text-sm text-muted-foreground">{a.description}</p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground pt-1">
                <span className="flex items-center gap-1"><CalendarRange className="h-3.5 w-3.5" /> {a.from} → {a.to}</span>
                {a.document && <span className="flex items-center gap-1"><Paperclip className="h-3.5 w-3.5" /> {a.document}</span>}
              </div>
              {done && <p className="text-xs text-muted-foreground">Acknowledged on {at}</p>}
              <div className="flex gap-2 pt-1">
                <Button size="sm" variant="outline" className="flex-1"
                  onClick={() => toast.success(a.document ? `${a.document} downloaded` : `“${a.subject}” downloaded`)}>
                  <Download className="h-3.5 w-3.5" /> Download
                </Button>
                <Button size="sm" className="flex-1 bg-gradient-emerald text-white" disabled={done}
                  onClick={() => {
                    acknowledge(a.id, me.id, me.name);
                    toast.success("Acknowledgement recorded and emailed to HR");
                  }}>
                  <CheckCircle2 className="h-3.5 w-3.5" /> {done ? "Acknowledged" : "Acknowledge"}
                </Button>
              </div>
            </CardContent></Card>
          );
        })}
        {rows.length === 0 && <p className="text-sm text-muted-foreground">Nothing published in this category yet.</p>}
      </div>
    </div>
  );
}
