import logoAsset from "@/assets/seereon-logo.jpg.asset.json";

export function SeerHRLogo({ variant = "light" }: { variant?: "light" | "dark" }) {
  const isDark = variant === "dark";
  return (
    <div className="flex items-center gap-2.5">
      <img
        src={logoAsset.url}
        alt="Seereon Consulting & IT Services logo"
        className="h-9 w-9 rounded-xl bg-white object-contain p-0.5 shadow-premium ring-1 ring-gold/40"
      />
      <div className="leading-tight">
        <div className={`text-lg font-bold tracking-tight ${isDark ? "text-white" : "text-foreground"}`}>
          Seer<span className="text-gold">HR</span>
        </div>
        <div className={`text-[10px] font-medium tracking-wider uppercase ${isDark ? "text-white/60" : "text-muted-foreground"}`}>
          Enterprise
        </div>
      </div>
    </div>
  );
}