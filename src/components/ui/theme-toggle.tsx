"use client";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Sun, Moon, Monitor, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const THEMES = [
  { value: "light",  label: "Light",  icon: Sun },
  { value: "dark",   label: "Dark",   icon: Moon },
  { value: "system", label: "System", icon: Monitor },
  { value: "time",   label: "Auto (time-based)", icon: Clock },
] as const;

type ThemeValue = (typeof THEMES)[number]["value"];

function timeBasedTheme(): "light" | "dark" {
  const h = new Date().getHours();
  return h >= 6 && h < 18 ? "light" : "dark";
}

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!mounted) return;
    const stored = localStorage.getItem("dms-theme") as ThemeValue | null;
    if (stored === "time") {
      setTheme(timeBasedTheme());
    }
  }, [mounted, setTheme]);

  useEffect(() => {
    if (!mounted) return;
    let interval: ReturnType<typeof setInterval> | null = null;
    const stored = localStorage.getItem("dms-theme") as ThemeValue | null;
    if (stored === "time") {
      interval = setInterval(() => setTheme(timeBasedTheme()), 60_000);
    }
    return () => { if (interval) clearInterval(interval); };
  }, [mounted, setTheme]);

  function handleSelect(value: ThemeValue) {
    localStorage.setItem("dms-theme", value);
    if (value === "time") {
      setTheme(timeBasedTheme());
    } else {
      setTheme(value);
    }
  }

  if (!mounted) {
    return <Button variant="ghost" size="icon-sm" className="w-8 h-8" disabled><Sun className="h-4 w-4" /></Button>;
  }

  const stored = typeof window !== "undefined" ? (localStorage.getItem("dms-theme") as ThemeValue | null) : null;
  const active = stored ?? theme ?? "light";

  const CurrentIcon = THEMES.find((t) => t.value === active)?.icon ?? (resolvedTheme === "dark" ? Moon : Sun);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" className="w-8 h-8" title="Change theme">
          <CurrentIcon className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">Appearance</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {THEMES.map(({ value, label, icon: Icon }) => (
          <DropdownMenuItem
            key={value}
            className={active === value ? "bg-accent" : ""}
            onClick={() => handleSelect(value)}
          >
            <Icon className="h-3.5 w-3.5 mr-2" />
            {label}
            {active === value && <span className="ml-auto text-primary">✓</span>}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
