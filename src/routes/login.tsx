import { createFileRoute, Link } from "@tanstack/react-router";
import { Sparkles, Brain, Users2, Wallet, ShieldCheck, ArrowRight, Building2, UserCircle } from "lucide-react";
import { SeerHRLogo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/shell/ThemeToggle";
import { ORGANIZATION } from "@/lib/auth-session";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [
    { title: "Sign in — Seereon HR Suite" },
    { name: "description", content: "Choose your Seereon sign-in: organisation admin access or the employee portal for CEO, COO, CFO, HR, managers and employees." },
    { property: "og:title", content: "Sign in — Seereon HR Suite" },
    { property: "og:description", content: "Organisation admin and employee sign-in for the Seereon HR Suite." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: Login,
});

const OPTIONS = [
  {
    to: "/org-login" as const,
    icon: Building2,
    title: "Organisation Admin",
    text: "Platform administrator access — configuration, users, roles and every module.",
    hint: "Admin ID / email + password",
  },
  {
    to: "/emp-login" as const,
    icon: UserCircle,
    title: "Employee Login",
    text: "For every Seereon role — CEO, COO, CFO, HR, Manager and Employee. Screens open by role.",
    hint: "Org ID + email or employee ID + password",
  },
];

function Login() {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      <div className="relative hidden lg:flex flex-col justify-between p-12 bg-gradient-emerald text-white overflow-hidden">
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: "radial-gradient(circle at 20% 20%, rgba(200,169,81,0.6), transparent 50%), radial-gradient(circle at 80% 70%, rgba(200,169,81,0.35), transparent 55%)" }} />
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-gold/20 blur-3xl" />
        <div className="relative"><SeerHRLogo variant="dark" /></div>

        <div className="relative space-y-6 max-w-md">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/5 px-3 py-1 text-[11px] font-medium tracking-wider uppercase text-gold">
            <Sparkles className="h-3 w-3" /> {ORGANIZATION.name} · {ORGANIZATION.code}
          </div>
          <h1 className="text-4xl font-bold tracking-tight leading-[1.1]">
            Smart Workforce.<br /><span className="text-gold">Intelligent Growth.</span>
          </h1>
          <p className="text-white/70 text-[15px] leading-relaxed">
            One HR platform for {ORGANIZATION.legalName} — hiring to exit, with role-based access for every leader,
            manager and employee.
          </p>

          <div className="grid gap-3 pt-4">
            {[
              { i: Brain, t: "Role-based access", d: "CEO, COO, CFO, HR, Manager and Employee views" },
              { i: Users2, t: "Full employee lifecycle", d: "Onboarding, performance, resignation and exit" },
              { i: Wallet, t: "Payroll, YTD & tax", d: "Payslips, YTD reports, IT statement and declarations" },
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
          <div className="flex gap-4">
            <a href="#" className="hover:text-gold">Privacy</a>
            <a href="#" className="hover:text-gold">Terms</a>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="flex items-center justify-between mb-8">
            <div className="lg:hidden"><SeerHRLogo /></div>
            <div className="ml-auto"><ThemeToggle /></div>
          </div>

          <div className="space-y-6">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-semibold text-primary">
                <ShieldCheck className="h-3 w-3" /> Secure Enterprise Access
              </div>
              <h1 className="mt-4 text-3xl font-bold tracking-tight">Sign in to {ORGANIZATION.name}</h1>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Pick how you want to sign in. Everything you see afterwards follows your role.
              </p>
            </div>

            <div className="grid gap-3">
              {OPTIONS.map((o) => (
                <Link
                  key={o.to}
                  to={o.to}
                  className="group flex items-start gap-3.5 rounded-2xl border border-border bg-card p-4 text-left shadow-card hover:border-primary/50 hover:shadow-premium transition"
                >
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-emerald text-white shadow-premium">
                    <o.icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold">{o.title}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{o.text}</div>
                    <div className="mt-1.5 text-[11px] font-medium uppercase tracking-wider text-primary">{o.hint}</div>
                  </div>
                  <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary transition" />
                </Link>
              ))}
            </div>

            <div className="rounded-xl border border-dashed border-border bg-muted/30 p-3 text-xs text-muted-foreground">
              Organisation ID for this workspace: <span className="font-semibold text-foreground">{ORGANIZATION.code}</span>.
              Only the administrator uses the admin login — every other role signs in from the employee login.
            </div>
          </div>

          <div className="mt-6 flex justify-between text-xs text-muted-foreground lg:hidden">
            <span>© 2026 {ORGANIZATION.name}</span>
            <div className="flex gap-4"><a href="#">Privacy</a><a href="#">Terms</a></div>
          </div>
        </div>
      </div>
    </div>
  );
}
