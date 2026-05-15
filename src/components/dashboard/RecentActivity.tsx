import Link from "next/link";

type LogEntry = {
  id: string;
  action: string;
  entity: string;
  createdAt: string;
  user: { name: string } | null;
  project: { id: string; name: string; code: string } | null;
};

type Props = {
  logs: LogEntry[];
};

const ACTION_LABELS: Record<string, string> = {
  CREATE:       "creó",
  UPDATE:       "actualizó",
  STATUS_CHANGE:"cambió estado en",
  DELETE:       "eliminó",
};

const ENTITY_LABELS: Record<string, string> = {
  Project:  "proyecto",
  Activity: "actividad",
  Task:     "tarea",
  Invoice:  "factura",
};

export function RecentActivity({ logs }: Props) {
  if (logs.length === 0) {
    return (
      <p className="text-sm text-[#64748B] py-4 text-center">Sin actividad reciente.</p>
    );
  }

  return (
    <div className="space-y-0 divide-y divide-[#E2E8F0]">
      {logs.map((log) => (
        <div key={log.id} className="py-3 flex gap-3">
          <div className="w-1.5 h-1.5 rounded-full bg-[#1E40AF] mt-2 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-xs text-[#0F172A] leading-relaxed">
              <span className="font-medium">{log.user?.name ?? "Sistema"}</span>
              {" "}
              {ACTION_LABELS[log.action] ?? log.action}
              {" "}
              {ENTITY_LABELS[log.entity] ?? log.entity}
              {log.project && (
                <>
                  {" en "}
                  <Link
                    href={`/proyectos/${log.project.id}`}
                    className="text-[#1E40AF] hover:underline font-medium"
                  >
                    {log.project.code}
                  </Link>
                </>
              )}
            </p>
            <p className="text-[10px] text-[#94A3B8] mt-0.5">
              {new Date(log.createdAt).toLocaleString("es-AR", {
                day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit",
              })}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
