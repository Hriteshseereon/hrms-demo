import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SeerHRLogo } from "@/components/brand/Logo";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: [{ title: "Forgot Password — SeerHR" }, { name: "description", content: "Reset your SeerHR account password." }] }),
  component: () => (
    <div className="min-h-screen grid place-items-center bg-background p-6">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center"><SeerHRLogo /></div>
        <div className="rounded-2xl border border-border bg-card p-8 shadow-premium">
          <div className="mx-auto mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
            <Mail className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-center">Forgot your password?</h1>
          <p className="mt-2 text-center text-sm text-muted-foreground">We'll email you a secure link to reset it.</p>
          <div className="mt-6 space-y-4">
            <div className="space-y-1.5"><Label>Company Code</Label><Input placeholder="ACME-001" className="h-11" /></div>
            <div className="space-y-1.5"><Label>Email</Label><Input placeholder="you@company.com" className="h-11" /></div>
            <div className="space-y-1.5"><Label>Employee Code</Label><Input placeholder="EMP-00123" className="h-11" /></div>
            <Button asChild className="w-full h-11 bg-gradient-emerald text-white">
              <Link to="/reset-password">Send Reset Link</Link>
            </Button>
            <Button asChild variant="ghost" className="w-full"><Link to="/login"><ArrowLeft className="h-4 w-4" /> Back to sign in</Link></Button>
          </div>
        </div>
      </div>
    </div>
  ),
});