import { createFileRoute } from "@tanstack/react-router";
import { useRef } from "react";
import { Camera, UserCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { EmployeeDetail } from "@/components/employees/EmployeeDetail";
import { initials } from "@/lib/employee-directory";
import { useCurrentEmployee, useEmployeeAvatar, setEmployeeAvatar } from "@/lib/emp-session";

export const Route = createFileRoute("/emp/profile")({
  head: () => ({ meta: [
    { title: "My Profile — SeerHR Employee Portal" },
    { name: "description", content: "View your full employee profile — personal details, job info, documents, payroll, performance and training." },
    { property: "og:title", content: "My Profile — SeerHR Employee Portal" },
    { property: "og:description", content: "Your complete employee record, maintained by HR." },
    { property: "og:type", content: "profile" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: EmpProfile,
});

function EmpProfile() {
  const me = useCurrentEmployee();
  const avatar = useEmployeeAvatar();
  const fileRef = useRef<HTMLInputElement>(null);

  function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setEmployeeAvatar(String(reader.result));
      toast.success("Profile picture updated");
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <UserCircle className="h-6 w-6 text-primary" /> My Profile
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Your record as maintained by HR. You can update your profile picture; other changes go through your HR team.
        </p>
      </div>

      <Card className="shadow-card">
        <CardContent className="p-5 flex flex-wrap items-center gap-5">
          <div className="relative">
            <Avatar className="h-20 w-20 border-2 border-gold/40">
              {avatar && <AvatarImage src={avatar} alt={me.name} />}
              <AvatarFallback className="bg-gradient-emerald text-white text-xl font-semibold">{initials(me.name)}</AvatarFallback>
            </Avatar>
            <button
              onClick={() => fileRef.current?.click()}
              className="absolute -bottom-1 -right-1 grid h-8 w-8 place-items-center rounded-full bg-gradient-emerald text-white shadow-premium"
              aria-label="Change profile picture"
            >
              <Camera className="h-4 w-4" />
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPick} />
          </div>
          <div>
            <div className="text-lg font-semibold">{me.name}</div>
            <div className="text-sm text-muted-foreground">{me.role} · {me.dept} · {me.branch}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{me.email} · {me.phone}</div>
          </div>
          <div className="ml-auto">
            <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
              <Camera className="h-4 w-4" /> Change photo
            </Button>
          </div>
        </CardContent>
      </Card>

      <EmployeeDetail employee={me} selfView />
    </div>
  );
}
