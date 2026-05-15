"use client";
import { useEffect, useRef, useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { ArrowDown, Pause, Play, Trash2 } from "lucide-react";

interface ContainerLogsProps {
  projectId: string;
}

export function ContainerLogs({ projectId }: ContainerLogsProps) {
  const [lines, setLines] = useState<string[]>([]);
  const [paused, setPaused] = useState(false);
  const [connected, setConnected] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const esRef = useRef<EventSource | null>(null);
  const pendingRef = useRef<string[]>([]);

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused && pendingRef.current.length > 0) {
      setLines((prev) => [...prev, ...pendingRef.current].slice(-2000));
      pendingRef.current = [];
    }
  }, [paused]);

  useEffect(() => {
    const es = new EventSource(`/api/projects/${projectId}/logs`);
    esRef.current = es;

    es.onopen = () => setConnected(true);
    es.onmessage = (e) => {
      const line = JSON.parse(e.data) as string;
      if (pausedRef.current) {
        pendingRef.current.push(line);
      } else {
        setLines((prev) => [...prev, line].slice(-2000));
      }
    };
    es.onerror = () => setConnected(false);

    return () => {
      es.close();
      setConnected(false);
    };
  }, [projectId]);

  useEffect(() => {
    if (!paused) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [lines, paused]);

  return (
    <div className="flex flex-col gap-2">
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span
            className={`inline-block h-2 w-2 rounded-full ${connected ? "bg-green-400 animate-pulse" : "bg-red-500"}`}
          />
          {connected ? "Connected" : "Disconnected"}
          <span>· {lines.length} lines</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Button variant="ghost" size="icon-sm" onClick={() => setLines([])} title="Clear">
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={() => setPaused((p) => !p)} title={paused ? "Resume" : "Pause"}>
            {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => bottomRef.current?.scrollIntoView({ behavior: "smooth" })}
            title="Scroll to bottom"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Log output */}
      <ScrollArea className="h-[500px] rounded-[var(--radius-md)] border border-border">
        <div className="log-viewer p-4">
          {lines.length === 0 ? (
            <span className="text-muted-foreground text-xs">Waiting for logs…</span>
          ) : (
            lines.map((line, i) => (
              <div key={i} className="hover:bg-white/5 px-1 -mx-1 rounded">
                {line}
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>
      </ScrollArea>

      {paused && pendingRef.current.length > 0 && (
        <p className="text-xs text-warning text-center">
          {pendingRef.current.length} new lines buffered - click Resume to show
        </p>
      )}
    </div>
  );
}
