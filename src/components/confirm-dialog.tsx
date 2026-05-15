"use client";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  AlertTriangle, Info, CheckCircle2, Trash2, ShieldAlert, Loader2,
} from "lucide-react";

export type ModalVariant = "default" | "destructive" | "warning" | "info" | "success";

const variantConfig: Record<ModalVariant, {
  Icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  confirmStyle: string;
}> = {
  default: {
    Icon: Info,
    iconBg: "bg-primary/10",
    iconColor: "text-primary",
    confirmStyle: "",
  },
  destructive: {
    Icon: Trash2,
    iconBg: "bg-destructive/10",
    iconColor: "text-destructive",
    confirmStyle: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
  },
  warning: {
    Icon: AlertTriangle,
    iconBg: "bg-amber-500/10",
    iconColor: "text-amber-500",
    confirmStyle: "bg-amber-500 text-white hover:bg-amber-600",
  },
  info: {
    Icon: Info,
    iconBg: "bg-blue-500/10",
    iconColor: "text-blue-500",
    confirmStyle: "",
  },
  success: {
    Icon: CheckCircle2,
    iconBg: "bg-emerald-500/10",
    iconColor: "text-emerald-500",
    confirmStyle: "bg-emerald-600 text-white hover:bg-emerald-700",
  },
};

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: ModalVariant;
  onConfirm: () => void;
  loading?: boolean;
  hideCancel?: boolean;
}

export function ConfirmDialog({
  open, onOpenChange, title, description,
  confirmLabel = "Confirm", cancelLabel = "Cancel",
  variant = "default", onConfirm, loading, hideCancel,
}: ConfirmDialogProps) {
  const { Icon, iconBg, iconColor, confirmStyle } = variantConfig[variant];

  return (
    <Dialog open={open} onOpenChange={loading ? undefined : onOpenChange}>
      <DialogContent className="max-w-sm gap-0 p-0 overflow-hidden">
        {/* Icon header */}
        <div className="flex flex-col items-center gap-4 px-6 pt-8 pb-5 text-center">
          <div className={cn(
            "flex h-14 w-14 shrink-0 items-center justify-center rounded-full",
            iconBg
          )}>
            <Icon className={cn("h-7 w-7", iconColor)} />
          </div>
          <DialogHeader className="gap-1.5">
            <DialogTitle className="text-base font-semibold leading-snug">{title}</DialogTitle>
            {description && (
              <DialogDescription className="text-sm leading-relaxed">
                {description}
              </DialogDescription>
            )}
          </DialogHeader>
        </div>

        {/* Footer */}
        <DialogFooter className={cn(
          "flex gap-2 border-t border-border bg-muted/40 px-6 py-4",
          hideCancel ? "sm:justify-center" : "sm:flex-row"
        )}>
          {!hideCancel && (
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              {cancelLabel}
            </Button>
          )}
          <Button
            className={cn("flex-1 gap-2", confirmStyle)}
            variant={variant === "destructive" ? "destructive" : "default"}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? "Processing…" : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

