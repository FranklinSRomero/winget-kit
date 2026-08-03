export interface ToastRecord { id: string; message: string; tone?: "success" | "error"; }

export function ToastRegion({ toasts }: { toasts: ToastRecord[] }) {
  return <div class="toast-region" aria-live="polite" aria-atomic="true">{toasts.slice(-3).map((toast) => <div class={`toast toast--${toast.tone ?? "success"}`} key={toast.id}><span>{toast.tone === "error" ? "!" : "✓"}</span>{toast.message}</div>)}</div>;
}
