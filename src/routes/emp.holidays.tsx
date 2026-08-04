import { createFileRoute } from "@tanstack/react-router";
import { CalendarDays } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { HOLIDAYS, type Holiday } from "@/lib/leave-data";
import { useSharedList } from "@/lib/shared-list";
import { HolidayCalendar, typeTone } from "@/components/holidays/HolidayCalendar";

export const Route = createFileRoute("/emp/holidays")({
  head: () => ({ meta: [
    { title: "Holiday Calendar — SeerHR Employee Portal" },
    { name: "description", content: "The company holiday calendar in month, week and year views with public, festival, company and optional holidays." },
    { property: "og:title", content: "Holiday Calendar — SeerHR Employee Portal" },
    { property: "og:description", content: "See paid and unpaid company holidays in month, week and year views." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: EmpHolidays,
});

function EmpHolidays() {
  // Shared with the Org Admin holiday calendar.
  const [holidays] = useSharedList<Holiday>("holidays", HOLIDAYS);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <CalendarDays className="h-6 w-6 text-primary" /> Holiday Calendar
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Public holidays, festivals, company holidays and optional holidays for the year.
        </p>
      </div>

      <HolidayCalendar holidays={holidays} />

      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">All holidays</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {holidays.map((h) => (
            <Card key={h.id} className="shadow-card"><CardContent className="p-5 space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className={typeTone(h.type)}>{h.type}</Badge>
                <Badge variant="outline" className={h.paid ? "border-primary/30 bg-primary/10 text-primary" : "border-border bg-muted text-muted-foreground"}>
                  {h.paid ? "Paid" : "Unpaid"}
                </Badge>
              </div>
              <h3 className="font-semibold">{h.name}</h3>
              <div className="text-sm text-muted-foreground">{h.from}{h.to !== h.from ? ` → ${h.to}` : ""}</div>
              <p className="text-xs text-muted-foreground">{h.description}</p>
            </CardContent></Card>
          ))}
        </div>
      </div>
    </div>
  );
}
