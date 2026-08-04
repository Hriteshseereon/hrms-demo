import { Link } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ROLE_SUMMARY, type AppRole } from "@/lib/auth-session";

/** Shown when a signed-in role opens a screen its permissions do not cover. */
export function AccessDenied({ role, homeTo }: { role: AppRole; homeTo: "/org/dashboard" | "/emp/dashboard" }) {
  return (
    <div className="grid min-h-[60vh] place-items-center">
      <Card className="max-w-md shadow-card">
        <CardContent className="p-8 text-center space-y-4">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-destructive/10 text-destructive">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold">Access restricted</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Your <span className="font-semibold text-foreground">{role}</span> role does not include this screen.
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Access scope: {ROLE_SUMMARY[role].scope}</p>
          </div>
          <div className="flex justify-center gap-2">
            <Button asChild className="bg-gradient-emerald text-white shadow-premium">
              <Link to={homeTo}>Go to my dashboard</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
