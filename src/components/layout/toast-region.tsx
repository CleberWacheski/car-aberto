"use client";

import { useAppActions, useAppState } from "@/components/providers/app-state";

/** Avisos curtos (ex.: arquivo gerado), anunciados por leitores de tela. */
export function ToastRegion() {
  const { toast } = useAppState();
  const { dismissToast } = useAppActions();
  return (
    <div role="status" aria-live="polite">
      {toast ? (
        <div className="toast">
          <span>{toast}</span>
          <button
            type="button"
            style={{ minHeight: 32, padding: "4px 10px" }}
            onClick={dismissToast}
          >
            Fechar
          </button>
        </div>
      ) : null}
    </div>
  );
}
