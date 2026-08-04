import { createFileRoute, Link } from "@tanstack/react-router";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { SeerHRLogo } from "@/components/brand/Logo";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Reset Password — SeerHR" }, { name: "description", content: "Set a new password for your SeerHR account." }] }),
  component: () => (
    <div className="min-h-screen grid place-items-center bg-background p-6">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center"><SeerHRLogo /></div>
        <div className="rounded-2xl border border-border bg-card p-8 shadow-premium">
          <div className="mx-auto mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-gold/15 text-gold">
            <KeyRound className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-center">Reset password</h1>
          <p className="mt-2 text-center text-sm text-muted-foreground">Enter the 6-digit OTP sent to your email and choose a new password.</p>
          <div className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label>Verification Code</Label>
              <InputOTP maxLength={6}>
                <InputOTPGroup>
                  {[0,1,2,3,4,5].map((i) => <InputOTPSlot key={i} index={i} className="h-12 w-12 text-lg" />)}
                </InputOTPGroup>
              </InputOTP>
              <div className="text-xs text-muted-foreground flex justify-between">
                <span>Expires in 04:52</span>
                <button className="text-primary font-medium">Resend</button>
              </div>
            </div>
            <div className="space-y-1.5"><Label>New Password</Label><Input type="password" className="h-11" /></div>
            <div className="space-y-1.5"><Label>Confirm Password</Label><Input type="password" className="h-11" /></div>
            <div className="flex gap-1.5">
              {[1,2,3,4].map((i) => <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= 3 ? "bg-primary" : "bg-muted"}`} />)}
            </div>
            <p className="text-[11px] text-muted-foreground">Strong password. Includes uppercase, number and symbol.</p>
            <Button asChild className="w-full h-11 bg-gradient-emerald text-white"><Link to="/login">Reset Password</Link></Button>
          </div>
        </div>
      </div>
    </div>
  ),
});