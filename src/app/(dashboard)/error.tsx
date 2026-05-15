"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] text-center px-4">
      <AlertTriangle className="w-12 h-12 text-[#DC2626] mb-4" />
      <h2 className="text-lg font-semibold text-[#0F172A] mb-2">Algo salió mal</h2>
      <p className="text-sm text-[#64748B] mb-6 max-w-sm">
        Ocurrió un error inesperado. Intentá de nuevo o contactá al soporte si el problema persiste.
      </p>
      <button
        onClick={reset}
        className="px-4 py-2 bg-[#1E40AF] text-white text-sm rounded-md hover:bg-[#1e3a8a] transition-colors"
      >
        Intentar de nuevo
      </button>
    </div>
  );
}
