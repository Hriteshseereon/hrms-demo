import { Moon, Sun } from "lucide-react";
import { toggleTheme, useTheme } from "@/lib/theme";

export function ThemeToggle() {
  const theme = useTheme();
  return (
    <button
      onClick={toggleTheme}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      title={theme === "dark" ? "Light mode" : "Dark mode"}
      className="grid h-9 w-9 place-items-center rounded-lg hover:bg-muted transition"
    >
      {theme === "dark"
        ? <Sun className="h-5 w-5 text-muted-foreground" />
        : <Moon className="h-5 w-5 text-muted-foreground" />}
    </button>
  );
}
