import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { AboutModal } from "@/components/about-modal";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const userCount = await prisma.user.count();
  if (userCount === 0) redirect("/setup");

  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar username={session.username} />
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 py-8">
        {children}
      </main>
      <footer className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span>© 2026 Seyyed Ali Mohammadiyeh</span>
          <span className="opacity-30">·</span>
          <a
            href="https://github.com/BaseMax/dock-my-server"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors"
          >
            GitHub
          </a>
          <span className="opacity-30">·</span>
          <AboutModal />
        </div>
      </footer>
    </div>
  );
}


