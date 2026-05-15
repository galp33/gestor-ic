const ACTION_LABELS: Record<string, string> = {
  CREATE:       "creó",
  UPDATE:       "actualizó",
  STATUS_CHANGE:"cambió estado de",
  DELETE:       "eliminó",
};

const ENTITY_LABELS: Record<string, string> = {
  Project:  "proyecto",
  Activity: "actividad",
  Task:     "tarea",
  Invoice:  "factura",
};

type Changes = Record<string, unknown>;

function toStr(v: unknown): string {
  if (v === null || v === undefined) return "—";
  return String(v);
}

function ChangePill({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-1 text-[10px] bg-[#F1F5F9] text-[#64748B] rounded px-1.5 py-0.5">
      <span className="font-medium">{label}:</span> {value}
    </span>
  );
}

function renderChanges(action: string, changes: Changes | null) {
  if (!changes) return null;

  if (action === "STATUS_CHANGE") {
    const before = (changes.before as Changes)?.status ?? changes.status;
    const after  = (changes.after  as Changes)?.status;
    if (before && after) {
      return (
        <span className="flex items-center gap-1 flex-wrap">
          <ChangePill label="antes" value={toStr(before)} />
          <span className="text-[#94A3B8]">→</span>
          <ChangePill label="después" value={String(after)} />
        </span>
      );
    }
    if (before) return <ChangePill label="estado" value={toStr(before)} />;
  }

  if (action === "UPDATE" && changes.before && changes.after) {
    const b = changes.before as Changes;
    const a = changes.after  as Changes;
    const keys = Object.keys(a).filter((k) => a[k] !== b[k]);
    if (keys.length > 0) {
      return (
        <span className="flex items-center gap-1 flex-wrap">
          {keys.slice(0, 3).map((k) => (
            <span key={k} className="flex items-center gap-1">
              <ChangePill label={k} value={toStr(b[k])} />
              <span className="text-[#94A3B8]">→</span>
              <ChangePill label="" value={toStr(a[k])} />
            </span>
          ))}
        </span>
      );
    }
  }

  if (action === "CREATE" && changes.name) {
    return <ChangePill label="nombre" value={toStr(changes.name)} />;
  }

  if (action === "CREATE" && changes.invoiceNumber) {
    return (
      <span className="flex items-center gap-1 flex-wrap">
        <ChangePill label="nro" value={toStr(changes.invoiceNumber)} />
        {!!changes.amount && <ChangePill label="monto" value={toStr(changes.amount)} />}
      </span>
    );
  }

  return null;
}

type LogEntry = {
  id:        string;
  action:    string;
  entity:    string;
  createdAt: string;
  changes:   Record<string, unknown> | null;
  user:      { name: string } | null;
};

type Props = { logs: LogEntry[] };

export function AuditLogTable({ logs }: Props) {
  if (logs.length === 0) {
    return (
      <p className="text-sm text-[#64748B] py-6 text-center">Sin registros de auditoría.</p>
    );
  }

  return (
    <div className="rounded-lg border border-[#E2E8F0] overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
            <th className="text-left px-4 py-2.5 font-medium text-[#64748B] w-36">Fecha</th>
            <th className="text-left px-4 py-2.5 font-medium text-[#64748B] w-28">Usuario</th>
            <th className="text-left px-4 py-2.5 font-medium text-[#64748B]">Acción</th>
            <th className="text-left px-4 py-2.5 font-medium text-[#64748B] hidden md:table-cell">Cambios</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log, i) => (
            <tr
              key={log.id}
              className={`hover:bg-[#F8FAFC] transition-colors ${i < logs.length - 1 ? "border-b border-[#E2E8F0]" : ""}`}
            >
              <td className="px-4 py-2.5 text-xs text-[#94A3B8] tabular-nums">
                {new Date(log.createdAt).toLocaleString("es-AR", {
                  day: "2-digit", month: "2-digit",
                  hour: "2-digit", minute: "2-digit",
                })}
              </td>
              <td className="px-4 py-2.5 font-medium text-[#0F172A] text-xs">
                {log.user?.name ?? "Sistema"}
              </td>
              <td className="px-4 py-2.5 text-xs text-[#64748B]">
                {ACTION_LABELS[log.action] ?? log.action}{" "}
                <span className="text-[#0F172A] font-medium">
                  {ENTITY_LABELS[log.entity] ?? log.entity}
                </span>
              </td>
              <td className="px-4 py-2.5 hidden md:table-cell">
                {renderChanges(log.action, log.changes) ?? null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
