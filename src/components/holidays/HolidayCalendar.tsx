import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import type { Holiday } from "@/lib/leave-data";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DOW = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const iso = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const startOfWeek = (d: Date) => addDays(d, -(((d.getDay() + 6) % 7)));

export const typeTone = (t: string) =>
  /public|national/i.test(t) ? "border-primary/30 bg-primary/10 text-primary"
    : /festival/i.test(t) ? "border-gold/40 bg-gold/15 text-[oklch(0.35_0.08_85)]"
    : /optional|restricted/i.test(t) ? "border-border bg-muted text-muted-foreground"
    : "border-primary/20 bg-primary/5 text-primary";

/** Month / Week / Year holiday calendar. */
export function HolidayCalendar({ holidays }: { holidays: Holiday[] }) {
  const [view, setView] = useState<"month" | "week" | "year">("month");
  const [cursor, setCursor] = useState(() => new Date(2026, 6, 1));

  const byDate = useMemo(() => {
    const map = new Map<string, Holiday[]>();
    for (const h of holidays) {
      const from = new Date(h.from);
      const to = new Date(h.to || h.from);
      for (let d = new Date(from); d <= to; d = addDays(d, 1)) {
        const k = iso(d);
        map.set(k, [...(map.get(k) ?? []), h]);
      }
    }
    return map;
  }, [holidays]);

  const shift = (dir: number) => {
    const d = new Date(cursor);
    if (view === "month") d.setMonth(d.getMonth() + dir);
    else if (view === "week") d.setDate(d.getDate() + dir * 7);
    else d.setFullYear(d.getFullYear() + dir);
    setCursor(d);
  };

  const label =
    view === "year" ? String(cursor.getFullYear())
      : view === "month" ? `${MONTHS[cursor.getMonth()]} ${cursor.getFullYear()}`
      : `Week of ${iso(startOfWeek(cursor))}`;

  return (
    <Card className="shadow-card">
      <CardContent className="p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1">
            <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => shift(-1)} aria-label="Previous">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="min-w-[180px] text-center font-semibold flex items-center justify-center gap-2">
              <CalendarDays className="h-4 w-4 text-primary" /> {label}
            </div>
            <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => shift(1)} aria-label="Next">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <Tabs value={view} onValueChange={(v) => setView(v as typeof view)} className="ml-auto">
            <TabsList>
              <TabsTrigger value="month">Month</TabsTrigger>
              <TabsTrigger value="week">Week</TabsTrigger>
              <TabsTrigger value="year">Year</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {view === "month" && <MonthGrid cursor={cursor} byDate={byDate} />}
        {view === "week" && <WeekStrip cursor={cursor} byDate={byDate} />}
        {view === "year" && <YearGrid year={cursor.getFullYear()} byDate={byDate} onPick={(m) => { setCursor(new Date(cursor.getFullYear(), m, 1)); setView("month"); }} />}
      </CardContent>
    </Card>
  );
}

function DayCell({ date, items, muted }: { date: Date; items: Holiday[]; muted?: boolean }) {
  return (
    <div className={cn(
      "min-h-[92px] rounded-lg border p-2 text-left",
      items.length ? "border-primary/30 bg-primary/5" : "border-border",
      muted && "opacity-40",
    )}>
      <div className="text-xs font-semibold">{date.getDate()}</div>
      <div className="space-y-1 mt-1">
        {items.map((h) => (
          <div key={h.id + iso(date)} className={cn("rounded px-1.5 py-0.5 text-[10px] leading-tight border", typeTone(h.type))}>
            {h.name}
          </div>
        ))}
      </div>
    </div>
  );
}

function MonthGrid({ cursor, byDate }: { cursor: Date; byDate: Map<string, Holiday[]> }) {
  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const start = startOfWeek(first);
  const days = Array.from({ length: 42 }, (_, i) => addDays(start, i));

  return (
    <div>
      <div className="grid grid-cols-7 gap-2 pb-2">
        {DOW.map((d) => <div key={d} className="text-[10px] uppercase tracking-wider text-muted-foreground text-center">{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-2">
        {days.map((d) => (
          <DayCell key={iso(d)} date={d} items={byDate.get(iso(d)) ?? []} muted={d.getMonth() !== cursor.getMonth()} />
        ))}
      </div>
    </div>
  );
}

function WeekStrip({ cursor, byDate }: { cursor: Date; byDate: Map<string, Holiday[]> }) {
  const start = startOfWeek(cursor);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  return (
    <div className="grid grid-cols-7 gap-2">
      {days.map((d, i) => (
        <div key={iso(d)} className="space-y-2">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground text-center">{DOW[i]}</div>
          <DayCell date={d} items={byDate.get(iso(d)) ?? []} />
        </div>
      ))}
    </div>
  );
}

function YearGrid({ year, byDate, onPick }: { year: number; byDate: Map<string, Holiday[]>; onPick: (m: number) => void }) {
  const perMonth = MONTHS.map((_, m) => {
    const items: Holiday[] = [];
    for (const [k, v] of byDate) {
      const d = new Date(k);
      if (d.getFullYear() === year && d.getMonth() === m) {
        for (const h of v) if (!items.some((x) => x.id === h.id)) items.push(h);
      }
    }
    return items;
  });

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {MONTHS.map((m, i) => (
        <button key={m} onClick={() => onPick(i)}
          className="text-left rounded-xl border border-border p-4 hover:border-primary/40 hover:shadow-card transition">
          <div className="flex items-center justify-between">
            <span className="font-semibold">{m}</span>
            <Badge variant="outline">{perMonth[i].length}</Badge>
          </div>
          <div className="mt-2 space-y-1">
            {perMonth[i].length === 0 && <div className="text-xs text-muted-foreground">No holidays</div>}
            {perMonth[i].map((h) => (
              <div key={h.id} className="text-xs text-muted-foreground truncate">
                {new Date(h.from).getDate()} · {h.name}
              </div>
            ))}
          </div>
        </button>
      ))}
    </div>
  );
}
