import { db } from "@/lib/db";
import { AlertList } from "@/components/alertas/AlertList";
import { Bell } from "lucide-react";

export default async function AlertasPage() {
  const [alerts, unreadCount] = await Promise.all([
    db.alert.findMany({
      include: { project: { select: { id: true, name: true, code: true } } },
      orderBy: [{ isRead: "asc" }, { createdAt: "desc" }],
      take: 50,
    }),
    db.alert.count({ where: { isRead: false } }),
  ]);

  const serialized = alerts.map((a) => ({
    id:        a.id,
    type:      a.type,
    severity:  a.severity,
    message:   a.message,
    isRead:    a.isRead,
    createdAt: a.createdAt.toISOString(),
    project:   a.project,
  }));

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-[#EFF6FF] rounded-xl flex items-center justify-center shrink-0">
          <Bell className="w-5 h-5 text-[#1E40AF]" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Alertas</h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            {unreadCount > 0
              ? `${unreadCount} alerta${unreadCount !== 1 ? "s" : ""} sin leer`
              : "Todas leídas"}
          </p>
        </div>
      </div>

      <AlertList initialAlerts={serialized} />
    </div>
  );
}
