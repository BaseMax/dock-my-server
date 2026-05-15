"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Server, Plus, LogOut, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface NavbarProps {
  username?: string;
}

export function Navbar({ username }: NavbarProps) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success("Logged out");
    router.push("/login");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary shadow-lg shadow-primary/20">
            <Server className="h-4 w-4 text-white" />
          </div>
          <span className="font-semibold text-foreground">DockMyServer</span>
        </Link>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Link href="/projects/new">
            <Button size="sm" className="gap-1.5">
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New Project</span>
            </Button>
          </Link>

          {username && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground pl-2 border-l border-border ml-1">
              <Settings className="h-3 w-3" />
              <span className="hidden sm:inline">{username}</span>
            </div>
          )}

          <Button variant="ghost" size="icon-sm" onClick={handleLogout} title="Logout">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
