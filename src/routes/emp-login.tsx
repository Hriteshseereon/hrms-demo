import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Sparkles, Clock, Plane, Wallet, Eye, EyeOff, UserCircle, ArrowLeft } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { SeerHRLogo } from "@/components/brand/Logo";
import { ORGANIZATION, ORG_ID, PORTAL_USERS, signIn, userByLogin } from "@/lib/auth-session";
import { signInEmployee } from "@/lib/emp-session";

export const Route = createFileRoute("/emp-login")({
  head: () => ({ meta: [
    { title: "Employee Login — Seereon HR Suite" },
    { name: "description", content: "Employee login for every Seereon role — sign in with your org ID, email or employee ID to open the screens your role allows." },
    { property: "og:title", content: "Employee Login — Seereon HR Suite" },
    { property: "og:description", content: "Role-based employee sign in for the Seereon HR Suite." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: EmpLogin,
});

const perks = [
  { icon: Clock, title: "Attendance at a glance", text: "See your daily P/A/L register, work hours and overtime." },
  { icon: Plane, title: "Leave in two clicks", text: "Apply for leave, attach documents and track approvals." },
  { icon: Wallet, title: "Payroll, YTD & IT", text: "Payslips, YTD statements, IT statement and declarations." },
];

function EmpLogin() {
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const [orgId, setOrgId] = useState(ORG_ID);
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (orgId.trim().toUpperCase() !== ORG_ID.toUpperCase()) {
      toast.error("That organisation ID does not exist");
      return;
    }
    const found = userByLogin(login);
    if (!found) {
      toast.error("No Seereon account matches that email or employee ID");
      return;
    }
    if (found.role === "Admin") {
      toast.error("Administrators sign in from the Organisation Admin login");
      return;
    }
    const signed = signIn(login, password);
    if (!signed) {
      toast.error("Incorrect password");
      return;
    }
    signInEmployee(signed.email);
    toast.success(`Welcome back, ${signed.name} · ${signed.role}`);
    navigate({ to: signed.portal === "org" ? "/org/dashboard" : "/emp/dashboard" });
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      <div className="relative hidden lg:flex flex-col justify-between p-12 bg-gradient-emerald text-white overflow-hidden">
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: "radial-gradient(circle at 25% 25%, rgba(200,169,81,0.6), transparent 50%), radial-gradient(circle at 75% 75%, rgba(200,169,81,0.35), transparent 55%)" }} />
        <div className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-gold/20 blur-3xl" />
        <div className="relative"><SeerHRLogo variant="dark" /></div>

        <div className="relative space-y-6 max-w-md">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/5 px-3 py-1 text-[11px] font-medium tracking-wider uppercase text-gold">
            <Sparkles className="h-3 w-3" /> {ORGANIZATION.name} Employee Login
          </div>
          <h1 className="text-4xl font-bold tracking-tight leading-[1.1]">
            Your work life,<br /><span className="text-gold">in one place.</span>
          </h1>
          <p className="text-white/70 text-[15px] leading-relaxed">
            Every role signs in here — CEO, COO, CFO, HR, Manager and Employee. You land on the portal and screens your
            role is allowed to open.
          </p>
          <div className="grid gap-3 pt-4">
            {perks.map((p) => (
              <div key={p.title} className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gold/15 text-gold">
                  <p.icon className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold">{p.title}</div>
                  <div className="text-xs text-white/60">{p.text}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative flex justify-between text-xs text-white/50">
          <span>© 2026 {ORGANIZATION.name} · SeerHR</span>
          <Link to="/org-login" className="hover:text-gold">Organisation Admin →</Link>
        </div>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-6">
          <div className="lg:hidden"><SeerHRLogo /></div>
          <Link to="/login" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Back to sign-in options
          </Link>
          <div>
            <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <UserCircle className="h-6 w-6 text-primary" /> Employee sign in
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Use the organisation ID, work email or employee ID and password shared by HR.
            </p>
          </div>

          <form className="rounded-2xl border border-border bg-card p-6 shadow-premium space-y-4" onSubmit={submit}>
            <div className="space-y-1.5">
              <Label htmlFor="org">Organisation ID</Label>
              <Input id="org" value={orgId} onChange={(e) => setOrgId(e.target.value)} placeholder={ORG_ID} className="h-11" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="login">Email or Employee ID</Label>
              <Input id="login" required value={login} onChange={(e) => setLogin(e.target.value)}
                placeholder="subham@seereon.com or SRN-0006" className="h-11" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input id="password" type={show ? "text" : "password"} required value={password}
                  onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="h-11 pr-10" />
                <button type="button" onClick={() => setShow((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={show ? "Hide password" : "Show password"}>
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                <Checkbox defaultChecked /> Keep me signed in
              </label>
              <Link to="/forgot-password" className="text-sm text-primary hover:underline">Forgot password?</Link>
            </div>
            <Button type="submit" className="w-full h-11 bg-gradient-emerald text-white shadow-premium">Sign in</Button>
          </form>

          <div className="rounded-xl border border-border bg-muted/30 p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Demo credentials · Org ID {ORG_ID}
            </div>
            <div className="mt-3 space-y-2">
              {PORTAL_USERS.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => { setLogin(u.email); setPassword(u.password); }}
                  className="flex w-full items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-left text-xs hover:border-primary/50 transition"
                >
                  <Badge variant="outline" className="border-gold/40 bg-gold/10 text-[10px] text-[oklch(0.35_0.08_85)]">{u.role}</Badge>
                  <span className="font-medium truncate">{u.email}</span>
                  <span className="ml-auto font-mono text-muted-foreground">{u.password}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
