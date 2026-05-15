"use client";
import { useState } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Server, Github, ExternalLink } from "lucide-react";

const ABOUT = {
  name: "DockMyServer",
  version: "0.1.0",
  description: "A secure, web-based Docker project management dashboard. Manage containers, deploy from templates, and control your server — all from the browser.",
  author: "Seyyed Ali Mohammadiyeh",
  license: "MIT",
  repo: "https://github.com/BaseMax/dock-my-server",
  updated: "May 2026",
  year: 2026,
};

interface AboutModalProps {
  trigger?: React.ReactNode;
}

export function AboutModal({ trigger }: AboutModalProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {trigger ? (
        <span onClick={() => setOpen(true)} className="cursor-pointer">
          {trigger}
        </span>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="hover:text-foreground transition-colors underline-offset-2 hover:underline"
        >
          About
        </button>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md gap-0 p-0 overflow-hidden">
          {/* Header band */}
          <div className="bg-primary px-6 py-7 flex flex-col items-center gap-3 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 ring-2 ring-white/25 shadow-lg">
              <Server className="h-8 w-8 text-white" />
            </div>
            <div>
              <DialogHeader>
                <DialogTitle className="text-white text-xl font-bold">{ABOUT.name}</DialogTitle>
              </DialogHeader>
              <span className="inline-block mt-1.5 rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-medium text-white/90">
                v{ABOUT.version}
              </span>
            </div>
            <p className="text-sm text-white/75 leading-relaxed max-w-xs">
              {ABOUT.description}
            </p>
          </div>

          {/* Metadata grid */}
          <div className="divide-y divide-border">
            <MetaRow label="Author" value={ABOUT.author} />
            <MetaRow label="License" value={ABOUT.license} />
            <MetaRow label="Last updated" value={ABOUT.updated} />
            <MetaRow
              label="Repository"
              value={
                <a
                  href={ABOUT.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-primary hover:underline underline-offset-2"
                >
                  <Github className="h-3.5 w-3.5" />
                  BaseMax/dock-my-server
                  <ExternalLink className="h-3 w-3 opacity-60" />
                </a>
              }
            />
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-border bg-muted/40 px-6 py-3">
            <span className="text-xs text-muted-foreground">
              © {ABOUT.year} {ABOUT.author}
            </span>
            <Button size="sm" variant="outline" onClick={() => setOpen(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function MetaRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-6 py-3 text-sm">
      <span className="text-muted-foreground font-medium w-28 shrink-0">{label}</span>
      <span className="text-foreground text-right">{value}</span>
    </div>
  );
}
