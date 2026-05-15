"use client";
import { useState, useEffect } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { _registerModalEmitter, _unregisterModalEmitter } from "@/lib/modal";
import type { ModalRequest } from "@/lib/modal";

export function ModalProvider() {
  const [current, setCurrent] = useState<ModalRequest | null>(null);

  useEffect(() => {
    _registerModalEmitter((req) => setCurrent(req));
    return () => _unregisterModalEmitter();
  }, []);

  if (!current) return null;

  function handleConfirm() {
    current?.onConfirm();
    setCurrent(null);
  }

  function handleCancel() {
    current?.onCancel();
    setCurrent(null);
  }

  return (
    <ConfirmDialog
      open
      onOpenChange={(open) => { if (!open) handleCancel(); }}
      title={current.opts.title}
      description={current.opts.description}
      confirmLabel={current.opts.confirmLabel ?? (current.type === "alert" ? "OK" : "Confirm")}
      cancelLabel={current.opts.cancelLabel ?? "Cancel"}
      variant={current.opts.variant ?? "default"}
      onConfirm={handleConfirm}
      hideCancel={current.type === "alert"}
    />
  );
}
