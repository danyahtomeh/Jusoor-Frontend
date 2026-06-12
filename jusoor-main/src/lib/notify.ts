// Visual + haptic notification system optimized for deaf users.
// - Flashes the screen edge
// - Vibrates the device when supported
// - Emits a toast event (consumed by sonner)
import { toast } from "sonner";

export type NotifyKind = "info" | "success" | "warning" | "error" | "call" | "message";

const PATTERNS: Record<NotifyKind, number[]> = {
  info:    [60],
  success: [40, 40, 40],
  warning: [120, 60, 120],
  error:   [200, 80, 200, 80, 200],
  call:    [300, 150, 300, 150, 300, 150, 300],
  message: [80, 50, 80],
};

const FLASH_COLORS: Record<NotifyKind, string> = {
  info:    "hsl(200 85% 48% / 0.5)",
  success: "hsl(140 70% 45% / 0.5)",
  warning: "hsl(38 95% 50% / 0.55)",
  error:   "hsl(0 80% 55% / 0.6)",
  call:    "hsl(200 90% 55% / 0.65)",
  message: "hsl(96 55% 50% / 0.5)",
};

function flash(kind: NotifyKind) {
  if (typeof document === "undefined") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const el = document.createElement("div");
  el.setAttribute("aria-hidden", "true");
  el.style.cssText = `
    position:fixed;inset:0;pointer-events:none;z-index:99999;
    box-shadow: inset 0 0 0 8px ${FLASH_COLORS[kind]};
    animation: jusoor-flash 700ms ease-out forwards;
  `;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 750);
}

function vibrate(kind: NotifyKind) {
  try { navigator.vibrate?.(PATTERNS[kind]); } catch { /* noop */ }
}

export function notify(message: string, kind: NotifyKind = "info") {
  flash(kind);
  vibrate(kind);
  const fn = kind === "error" ? toast.error
    : kind === "success" ? toast.success
    : kind === "warning" ? toast.warning
    : toast;
  fn(message);
}
