import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Sparkles, Building2, Users2, Wallet, Eye, EyeOff, ShieldCheck, ArrowLeft } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { SeerHRLogo } from "@/components/brand/Logo";
import { ADMIN_USER, ORGANIZATION, ORG_ID, signIn, userByLogin } from "@/lib/auth-session";

export const Route = createFileRoute("/org-login")({
  head: () => ({ meta: [
    { title: "Organisation Admin Sign in — Seereon HR Suite" },
    { name: "description", content: "Administrator sign in for the Seereon workspace — configuration, users, roles, payroll and every HR module." },
    { property: "og:title", content: "Organisation Admin Sign in — Seereon HR Suite" },
    { property: "og:description", content: "Administrator access to the Seereon HR workspace." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: OrgLogin,
});

function OrgLogin() {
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
    if (!found || found.role !== "Admin") {
      toast.error("Administrator access only — other roles use the Employee Login");
      return;
    }
    const signed = signIn(login, password);
    if (!signed) {
      toast.error("Incorrect password");
      return;
    }
    toast.success(`Welcome back, ${signed.name} · Administrator`);
    navigate({ to: "/org/dashboard" });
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
            <Sparkles className="h-3 w-3" /> Administrator Workspace
          </div>
          <h1 className="text-4xl font-bold tracking-tight leading-[1.1]">
            One workspace.<br /><span className="text-gold">Every HR workflow.</span>
          </h1>
          <p className="text-white/70 text-[15px] leading-relaxed">
            Configure {ORGANIZATION.legalName} end to end — people, payroll, attendance, policies, roles and permissions.
          </p>
          <div className="grid gap-3 pt-4">
            {[
              { i: Users2, t: "Users & Roles", d: "Provision people and scope every permission" },
              { i: Wallet, t: "Payroll & Reports", d: "Payslips, YTD statements, IT statements" },
              { i: Building2, t: "Masters & Structure", d: "Branches, departments, designations" },
            ].map((f) => (
              <div key={f.t} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 backdrop-blur px-4 py-3">
                <div className="grid h-9 w-9 place-items-center rounded-lg bg-gold/20 text-gold border border-gold/30">
                  <f.i className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold">{f.t}</div>
                  <div className="text-xs text-white/60">{f.d}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative flex justify-between text-xs text-white/50">
          <span>© 2026 {ORGANIZATION.name} • v4.2.1</span>
          <Link to="/emp-login" className="hover:text-gold">Employee Login →</Link>
        </div>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8"><SeerHRLogo /></div>
          <Link to="/login" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Back to sign-in options
          </Link>
          <div className="mt-6 mb-8">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-semibold text-primary">
              <ShieldCheck className="h-3 w-3" /> Organisation Admin Login
            </div>
            <h2 className="mt-4 text-3xl font-bold tracking-tight">Sign in as administrator</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">Only the organisation administrator can sign in here.</p>
          </div>

          <form onSubmit={submit} className="rounded-2xl border border-border bg-card p-6 shadow-premium space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="oc">Organisation ID</Label>
              <Input id="oc" value={orgId} onChange={(e) => setOrgId(e.target.value)} placeholder={ORG_ID} className="h-11" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="u">Admin ID or Email</Label>
              <Input id="u" required value={login} onChange={(e) => setLogin(e.target.value)}
                placeholder={ADMIN_USER.email} className="h-11" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p">Password</Label>
              <div className="relative">
                <Input id="p" type={show ? "text" : "password"} required value={password}
                  onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="h-11 pr-10" />
                <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm">
                <Checkbox id="r" defaultChecked /> <span>Keep me signed in</span>
              </label>
              <Link to="/forgot-password" className="text-sm font-medium text-primary hover:text-primary/80">Forgot password?</Link>
            </div>

            <Button type="submit" size="lg" className="w-full bg-gradient-emerald text-white shadow-premium hover:opacity-95 h-11">
              Enter Workspace
            </Button>

            <div className="pt-1 text-center text-sm text-muted-foreground">
              Not an admin? <Link to="/emp-login" className="text-primary font-medium hover:underline">Employee Login</Link>
            </div>
          </form>

          <div className="mt-4 rounded-xl border border-dashed border-border bg-muted/30 p-3.5 text-xs text-muted-foreground">
            Demo admin · Org ID <span className="font-semibold text-foreground">{ORG_ID}</span> ·
            <span className="font-semibold text-foreground"> {ADMIN_USER.email}</span> ·
            password <span className="font-semibold text-foreground">{ADMIN_USER.password}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
