import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Send, User, TrendingUp, Users, DollarSign, Calendar, FileText, Paperclip, Mic } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/ai-assistant")({
  head: () => ({ meta: [{ title: "AI Assistant — SeerHR" }, { name: "description", content: "Ask anything about your workforce." }] }),
  component: AIAssistant,
});

const SUGGESTIONS = [
  { icon: TrendingUp, label: "Show me attrition trends for the last 6 months" },
  { icon: Users, label: "Which organizations have the highest active users?" },
  { icon: DollarSign, label: "Draft an MRR breakdown by plan" },
  { icon: Calendar, label: "How many leaves were approved this week?" },
  { icon: FileText, label: "Summarise open critical support tickets" },
  { icon: Sparkles, label: "Detect anomalies in payroll for June" },
];

type Msg = { role: "user" | "ai"; text: string };

function AIAssistant() {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

  function send(text: string) {
    const t = text.trim(); if (!t) return;
    setMsgs(m => [...m, { role: "user", text: t }]);
    setInput("");
    setTimeout(() => {
      setMsgs(m => [...m, { role: "ai", text: `Here's what I found for **"${t}"** — I've analysed data across all 128 organizations and pulled the top signals. This is a preview response; when connected to Lovable AI I'll return live charts, tables and citations from your SeerHR data.` }]);
    }, 600);
  }

  const empty = msgs.length === 0;

  return (
    <div className="mx-auto max-w-4xl flex flex-col h-[calc(100vh-8rem)]">
      <div className="flex items-center gap-3 pb-4">
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-emerald text-white shadow-premium ring-1 ring-gold/40"><Sparkles className="h-5 w-5 text-gold" /></div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">SeerHR AI</h1>
          <p className="text-xs text-muted-foreground">Your workforce intelligence copilot</p>
        </div>
        <Badge variant="outline" className="ml-auto bg-gold/10 border-gold/30 text-[oklch(0.35_0.08_85)]">Beta</Badge>
      </div>

      <div className="flex-1 overflow-y-auto">
        {empty ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <div className="grid h-20 w-20 place-items-center rounded-3xl bg-gradient-emerald text-white shadow-premium mb-6"><Sparkles className="h-9 w-9 text-gold" /></div>
            <h2 className="text-3xl font-bold bg-gradient-emerald bg-clip-text text-transparent">Hi, how can I help?</h2>
            <p className="text-sm text-muted-foreground mt-2 max-w-md">Ask about metrics, reports, policies or draft anything for your workforce.</p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2 w-full max-w-2xl">
              {SUGGESTIONS.map(s => (
                <button key={s.label} onClick={()=>send(s.label)}
                  className="text-left flex items-start gap-3 p-4 rounded-xl border border-border bg-card hover:border-primary/40 hover:shadow-card transition group">
                  <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary shrink-0"><s.icon className="h-4 w-4" /></div>
                  <span className="text-sm">{s.label}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6 py-4">
            {msgs.map((m, i) => (
              <div key={i} className={cn("flex gap-3", m.role==="user" && "flex-row-reverse")}>
                <div className={cn("grid h-8 w-8 place-items-center rounded-full shrink-0",
                  m.role==="user" ? "bg-muted text-foreground" : "bg-gradient-emerald text-white ring-1 ring-gold/40"
                )}>
                  {m.role==="user" ? <User className="h-4 w-4"/> : <Sparkles className="h-4 w-4 text-gold" />}
                </div>
                <Card className={cn("shadow-card max-w-[75%]", m.role==="user" && "bg-primary/5 border-primary/20")}>
                  <CardContent className="p-4 text-sm leading-relaxed whitespace-pre-wrap">{m.text}</CardContent>
                </Card>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      <div className="pt-4">
        <Card className="shadow-premium border-primary/20">
          <CardContent className="p-3">
            <Textarea
              value={input}
              onChange={e=>setInput(e.target.value)}
              onKeyDown={e=>{ if(e.key==="Enter" && !e.shiftKey){ e.preventDefault(); send(input); }}}
              placeholder="Ask SeerHR AI anything about your workforce…"
              rows={2}
              className="border-0 resize-none focus-visible:ring-0 shadow-none p-2"
            />
            <div className="flex items-center justify-between pt-2 border-t border-border">
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="h-8 w-8"><Paperclip className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8"><Mic className="h-4 w-4" /></Button>
                <Badge variant="outline" className="ml-2 text-[10px] bg-muted/50">Gemini · Enterprise</Badge>
              </div>
              <Button onClick={()=>send(input)} disabled={!input.trim()} size="sm" className="bg-gradient-emerald text-white">
                <Send className="h-3.5 w-3.5 mr-1.5" /> Send
              </Button>
            </div>
          </CardContent>
        </Card>
        <p className="text-[10px] text-muted-foreground text-center mt-2">SeerHR AI can make mistakes. Verify important information.</p>
      </div>
    </div>
  );
}