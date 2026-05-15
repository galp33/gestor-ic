"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCard } from "./AlertCard";
import type { AlertType, Severity } from "@/types";

type Alert = {
  id: string;
  type: AlertType;
  severity: Severity;
  message: string;
  isRead: boolean;
  createdAt: string;
  project: { id: string; name: string; code: string } | null;
};

type Props = {
  initialAlerts: Alert[];
};

export function AlertList({ initialAlerts }: Props) {
  const router = useRouter();
  const [alerts, setAlerts] = useState(initialAlerts);

  const handleRead = (id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, isRead: true } : a)));
    router.refresh();
  };

  const markAllRead = async () => {
    const unread = alerts.filter((a) => !a.isRead);
    await Promise.all(
      unread.map((a) => fetch(`/api/alertas/${a.id}/leer`, { method: "PATCH" }))
    );
    setAlerts((prev) => prev.map((a) => ({ ...a, isRead: true })));
    router.refresh();
  };

  const unreadCount = alerts.filter((a) => !a.isRead).length;

  if (alerts.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-sm text-[#64748B]">No hay alertas activas.</p>
      </div>
    );
  }

  return (
    <div>
      {unreadCount > 0 && (
        <div className="flex justify-end mb-3">
          <button
            onClick={markAllRead}
            className="text-xs text-[#1E40AF] hover:underline"
          >
            Marcar todas como leídas ({unreadCount})
          </button>
        </div>
      )}
      <div className="space-y-3">
        {alerts.map((a) => (
          <AlertCard key={a.id} alert={a} onRead={handleRead} />
        ))}
      </div>
    </div>
  );
}
