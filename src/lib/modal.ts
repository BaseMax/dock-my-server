import type { ModalVariant } from "@/components/confirm-dialog";

export interface ModalConfirmOpts {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: ModalVariant;
}

export interface ModalAlertOpts {
  title: string;
  description?: string;
  confirmLabel?: string;
  variant?: ModalVariant;
}

export interface ModalRequest {
  type: "confirm" | "alert";
  opts: ModalConfirmOpts;
  onConfirm: () => void;
  onCancel: () => void;
}

type ModalEmitter = (req: ModalRequest) => void;

let _emitter: ModalEmitter | null = null;

export function _registerModalEmitter(fn: ModalEmitter): void {
  _emitter = fn;
}

export function _unregisterModalEmitter(): void {
  _emitter = null;
}

function fallbackConfirm(opts: ModalConfirmOpts): boolean {
  if (typeof window === "undefined") return false;
  const msg = opts.description ? `${opts.title}\n\n${opts.description}` : opts.title;
  return window.confirm(msg);
}

function fallbackAlert(opts: ModalAlertOpts): void {
  if (typeof window === "undefined") return;
  window.alert(opts.title);
}

export const modal = {
  /**
   * Shows a styled confirm dialog. Returns `true` if the user clicked confirm.
   */
  confirm(opts: ModalConfirmOpts): Promise<boolean> {
    return new Promise((resolve) => {
      if (!_emitter) {
        resolve(fallbackConfirm(opts));
        return;
      }
      _emitter({
        type: "confirm",
        opts,
        onConfirm: () => resolve(true),
        onCancel: () => resolve(false),
      });
    });
  },

  /**
   * Shows a styled alert dialog (single OK button). Resolves when dismissed.
   */
  alert(opts: ModalAlertOpts): Promise<void> {
    return new Promise<void>((resolve) => {
      if (!_emitter) {
        fallbackAlert(opts);
        resolve();
        return;
      }
      _emitter({
        type: "alert",
        opts,
        onConfirm: () => resolve(),
        onCancel: () => resolve(),
      });
    });
  },
};
